/* Craig's Cricket: the rules and the physics. No drawing in here, so it can be tested on its own.
   Striker's stumps are at z=0, the bowler's at z=-16. +x is the off side (right, from behind the bat). */
const PITCH=16,CX=0,CZ=-8,ROPE=34,BATZ=-1.3,STEP=1/60;
const seeded=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const clampN=(x,a,b)=>Math.min(b,Math.max(a,x)),RAD=Math.PI/180,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* name, pace, swing in the air, turn off the pitch, run-up seconds */
const BALLT=[{n:'Fast',v:15.6,sw:0,tn:0,ru:1.7,b:.66},{n:'In-swing',v:13.6,sw:1.15,tn:-.5,ru:1.7,b:.64},{n:'Out-swing',v:13.6,sw:-1.15,tn:.5,ru:1.7,b:.64},{n:'Off spin',v:9.6,sw:0,tn:-1.9,ru:1.15,b:.74},{n:'Leg spin',v:9.6,sw:0,tn:1.9,ru:1.15,b:.74},{n:'Slower ball',v:10.6,sw:0,tn:0,ru:1.7,b:.66}];
/* fielders: [degrees from straight, metres from the bat] */
const FIELDS=[{n:'Balanced',p:[[165,6.5],[96,18],[58,20],[20,22],[-20,22],[-60,20],[-98,18],[-46,34],[-148,21]]},{n:'Attacking',p:[[166,6],[157,7.4],[126,9],[94,14],[56,16],[18,18],[-18,18],[-62,15],[-104,12]]},{n:'Spread out',p:[[140,23],[96,28],[62,33],[20,38],[-20,38],[-58,33],[-98,28],[-145,22],[40,16]]},{n:'Off side',p:[[142,22],[112,17],[88,27],[72,17],[48,21],[34,35],[16,22],[-24,24],[-75,20]]},{n:'Leg side',p:[[-142,22],[-112,17],[-88,27],[-70,17],[-46,21],[-32,35],[-14,22],[26,24],[78,20]]}];
const spot=([a,d])=>[Math.sin(a*RAD)*d,BATZ-Math.cos(a*RAD)*d];
const fieldOf=(i,ty=0)=>FIELDS[i].p.map(spot).concat([[.3,BALLT[ty].ru>1.5?4.3:1.9],[.9,-12.6]]); /* last two: keeper, bowler */

/* e is how far from the middle the bowler stopped the marker, -1 to 1 */
function makeBall(ty,x,l,e,seed,k=1){const r=seeded(seed),T=BALLT[ty],a=Math.abs(e),pf=a<.13,bad=pf?0:a;return{ty,x:+clampN(x+(r()-.5)*2*bad*.95,-1.7,1.7).toFixed(3),l:+clampN(l+e*(pf?0:3)+(r()-.5)*bad*1.5,.4,11).toFixed(3),v:+(T.v*k*(pf?1.05:1-.12*a)).toFixed(3),sw:+(T.sw*(pf?1.15:1-.6*a)).toFixed(3),tn:+(T.tn*(pf?1.2:1-.6*a)).toFixed(3),pf}}
/* where the ball is t seconds after release */
const REL=[.5,2.3,-14.75];
function flight(d){const zb=-d.l,t1=(zb-REL[2])/d.v,vy=(.07-REL[1]+4.9*t1*t1)/t1,vd=vy-9.8*t1,up=Math.max(1.5,-vd*BALLT[d.ty].b),xv=(d.x-REL[0])/t1-d.sw*2/t1*.5,vz=d.v*.9;
  const at=t=>{if(t<=t1){const u=t/t1;return[REL[0]+(d.x-REL[0])*u+d.sw*2*u*(1-u)*.5,REL[1]+vy*t-4.9*t*t,REL[2]+d.v*t]}const s=t-t1;let y=.07+up*s-4.9*s*s,q=up;if(y<.07){const s2=s-q/4.9;y=Math.max(.07,.07+q*.5*s2-4.9*s2*s2)}return[d.x+(xv*.85+d.tn)*s,y,zb+vz*s]};
  const tc=d.l<-BATZ?(BATZ-REL[2])/d.v:t1+(BATZ+d.l)/vz,ts=d.l<=0?t1:t1+d.l/vz;return{at,t1,tc,ts}}
const WIN={p:.042,g:.095,o:.165,e:.225};
/* the shot that suits the ball: along the line, squarer when it's short */
function suits(d){const[x]=flight(d).at(flight(d).tc);const sq=clampN((d.l-3.2)/4,0,1);return clampN(x*70*(1+sq),-100,100)+(x<0?-1:1)*sq*25}
/* sh: {dt seconds early(-) or late(+), a degrees, k 0 along the ground, 1 big hit, 2 block} or null for a leave */
function contact(d,sh,rnd,help=1){if(!sh)return{q:'leave'};const w=help*(d.l<2.2&&d.l>.8?.86:1)*(sh.k===2?1.35:1),a=Math.abs(sh.dt)/w;if(a>WIN.e)return{q:'miss'};
  const[x,y]=flight(d).at(flight(d).tc);if(Math.abs(x)>1.55)return{q:'miss'};
  if(a>WIN.o){if(Math.abs(x)<.34&&rnd()<.5)return{q:'miss'};if(sh.k===2)return{q:'edge',v:4,el:6*RAD,an:(rnd()-.5)*120*RAD};return sh.dt<0?{q:'edge',v:9+rnd()*4,el:(35+rnd()*25)*RAD,an:(rnd()-.5)*150*RAD}:{q:'edge',v:9+rnd()*5,el:(4+rnd()*14)*RAD,an:(rnd()<.8?1:-1)*(148+rnd()*30)*RAD}}
  const q=a<=WIN.p?1:a<=WIN.g?1-.24*(a-WIN.p)/(WIN.g-WIN.p):.76-.3*(a-WIN.g)/(WIN.o-WIN.g),nm=a<=WIN.p?'perfect':a<=WIN.g?'good':'poor';
  if(sh.k===2)return{q:'block',v:3+3*rnd(),el:0,an:(rnd()-.5)*60*RAD};
  const mis=Math.abs(wrapA((sh.a-suits(d))*RAD))/RAD,fit=mis<35?1:clampN(1-(mis-35)/210,.5,1),an=(sh.a+sh.dt*190+(rnd()-.5)*6)*RAD,yk=d.l<2.2?.86:1;
  if(sh.k===1)return{q:nm,v:(21.7*Math.pow(q,1.2)+(rnd()-.5)*2.6)*(.35+.65*fit)*yk,el:(36+(1-q)*30+(1-fit)*24+(rnd()-.5)*10)*RAD,an};
  return{q:nm,v:(25*Math.pow(q,1.25)+(rnd()-.5)*2)*(.3+.7*fit),el:(nm==='perfect'?2:nm==='good'?4+rnd()*4:6+rnd()*10+(1-fit)*8)*RAD,an}}
/* everything that happens after the ball reaches the bat */
function simulate(d,sh,field,seed,o={}){const rnd=seeded(seed),F=flight(d),c=contact(d,sh,rnd,o.help||1),out={q:c.q,runs:0,out:null,path:[],ev:[],f:-1,tf:0,end:0,wide:false,by:0},P=out.path;const put=(x,y,z)=>P.push(x,y,z);
  if(c.v===undefined){const S=F.at(F.ts),N=F.at(F.tc),kz=field[9][1]-.3,str=Math.abs(S[0])<.2&&S[1]<.86,leg=N[0]>-.36&&N[0]<.36&&N[1]<.78&&d.l>.5;let how=str?(leg&&d.x>-.4&&rnd()<.42?'lbw':'bowled'):leg&&rnd()<.5?'pad':sh&&sh.k===1&&d.v<11.2&&d.l<4.4&&S[0]>.05&&S[0]<1&&rnd()<.3?'stumped':'';out.t0=F.tc;
    if(how==='lbw'||how==='pad'){const x0=N[0],y0=N[1];for(let i=0;i<150;i++){const t=i*STEP,u=Math.min(t,.7);put(x0+(how==='pad'?.8:.35)*u,Math.max(.07,y0+.6*t-4.9*t*t),BATZ-1.1*u)}out.ev.push([.02,'pad'],[.8,'look'],[1.3,how==='lbw'?'lbw':'notout']);out.f=-1;if(how==='lbw')out.out='lbw';out.end=1.6;return out}
    for(let t=F.tc;;t+=STEP){const q=F.at(t);if(how==='bowled'&&q[2]>=0){out.out='bowled';out.end=P.length/3*STEP;put(...q);const v=[(rnd()-.5)*3,1,2.5];for(let i=0;i<24;i++)put(q[0]+v[0]*i*STEP,Math.max(.07,q[1]+v[1]*i*STEP-4.9*(i*STEP)**2),v[2]*i*STEP);out.ev.push([out.end,'stumps']);out.f=-1;break}put(...q);if(q[2]>=kz){out.f=9;out.tf=out.end=P.length/3*STEP;out.at=[q[0],q[2]];out.ev.push([out.end,'keeper']);if(how==='stumped'){out.out='stumped';out.end+=.26;out.ev.push([out.end,'stumps'])}break}}
    if(!out.out&&Math.abs(N[0])>1.22){out.wide=true;out.runs=1}return out}
  out.t0=F.tc+clampN(sh.dt,-.05,.07);let[x,y,z]=F.at(out.t0);y=clampN(y,.25,1.9);const h=c.v*Math.cos(c.el);let vx=Math.sin(c.an)*h,vz=-Math.cos(c.an)*h,vy=c.v*Math.sin(c.el),b=0,roll=false,t=0;out.v=c.v;out.an=c.an;out.el=c.el;out.ev.push([0,'bat',c.v]);
  const B=[],fl=field;let carry=0,exit=-1;const x0=x,z0=z;
  for(let i=0;i<1100;i++){put(x,y,z);B.push(b);const sp=Math.hypot(vx,vz);if(Math.hypot(x-CX,z-CZ)>=ROPE){if(exit<0){exit=i;out.six=!b;}if(i>exit+42)break}
    if(sp<.25&&roll)break;if(roll){const k=Math.max(0,1-(2.3+.05*sp)*STEP/Math.max(sp,.01));vx*=k;vz*=k}else{const k=1-.0085*Math.hypot(sp,vy)*STEP*1.1;vx*=k;vz*=k;vy=vy*k-9.8*STEP;y+=vy*STEP;if(y<=.07&&vy<0){y=.07;if(!b)carry=Math.hypot(x-x0,z-z0);b++;vy=-vy*.42;vx*=.86;vz*=.86;if(vy<1){roll=true;vy=0}}}x+=vx*STEP;z+=vz*STEP}
  out.carry=carry||Math.hypot(P[Math.max(0,exit)*3]-x0,P[Math.max(0,exit)*3+2]-z0);
  /* who gets there first? A fielder who had to run a long way and misses never got a hand to it, so the ball carries on past */
  const n=B.length,past=[];let best=null,taken=false;
  for(let go=0;go<8;go++){best=null;fl.forEach((f,k)=>{const rt=k===9?.22:k===10?.5:.28,sp=k===9?5:5.1,rc=k===9?1.1:.85;for(let i=past[k]||4;i<n;i++){if(exit>=0&&i>=exit)break;if(best&&i>=best.i)break;const hy=P[i*3+1];if(hy>(B[i]?1.9:2.3))continue;const D=Math.hypot(P[i*3]-f[0],P[i*3+2]-f[1]),T=i*STEP;if(D<=rc+Math.max(0,T-rt)*sp){const v=Math.hypot(P[i*3]-P[i*3-3],P[i*3+1]-P[i*3-2],P[i*3+2]-P[i*3-1])/STEP;if(T<rt+.05&&v>12&&rnd()<.45)continue;best={i,k,D,v,T};break}}});
    if(!best||B[best.i]||P[best.i*3+1]<=.12)break;const need=Math.max(0,best.D-1);if(rnd()<clampN(1.1-best.v*.017-need*.035+(o.hands||0),.2,.985)){taken=true;break}if(need<=1.8)break;
    let q=best.i;while(q<n&&!B[q])q++;past[best.k]=Math.max(q,best.i+20)}
  if(best){const run=best.D-1;out.dive=best.k<9&&run>1.4&&(best.v>9||!B[best.i])&&rnd()<.42}if(best&&!B[best.i]&&P[best.i*3+1]>.12){
    if(taken){out.out='caught';out.f=best.k;out.tf=best.T;out.at=[P[best.i*3],P[best.i*3+2]];out.end=best.T;out.ev.push([best.T,'catch']);P.length=(best.i+1)*3;return out}
    out.ev.push([best.T,'drop']);out.drop=true;out.dive=false;out.f=best.k;const X=P[best.i*3],Z=P[best.i*3+2],Y=P[best.i*3+1];out.td=best.T;out.ad=[X,Z];P.length=(best.i+1)*3;const wx=(rnd()-.5)*2.4,wz=(rnd()-.5)*2.4;for(let i=1;i<72;i++){const s=i*STEP,u=Math.min(s,.75);put(X+wx*u,Math.max(.07,Y-4.9*s*s),Z+wz*u)}out.tf=best.T+1.2;out.at=[X+wx*.75,Z+wz*.75]}
  else if(best){out.f=best.k;out.tf=best.T;out.at=[P[best.i*3],P[best.i*3+2]];P.length=(best.i+1)*3}
  else if(exit>=0){out.runs=out.six?6:4;out.tf=exit*STEP;out.end=out.tf+.6;out.at=[P[exit*3],P[exit*3+2]];out.ev.push([out.tf,out.six?'six':'four']);let m=9e9;fl.forEach((f,k)=>{if(k===9||k===10)return;const D=Math.hypot(f[0]-out.at[0],f[1]-out.at[1]);if(D<m){m=D;out.chase=k}});return out}
  else{let m=9e9;const X=P[n*3-3],Z=P[n*3-1];fl.forEach((f,k)=>{const D=Math.hypot(f[0]-X,f[1]-Z);if(D<m){m=D;out.f=k}});out.tf=n*STEP+m/6;out.at=[X,Z]}
  const e0=Math.hypot(out.at[0],out.at[1]),e1=Math.hypot(out.at[0],out.at[1]+PITCH);out.endN=e1<e0;if(out.dive)out.tf+=0;const back=Math.min(e0,e1),tb=out.tf+.42+(out.dive?.3:0)+back/23;out.tb=tb;out.runs=c.q==='block'?0:clampN(Math.floor((tb-.42)/1.45),0,3);out.rs=Array.from({length:out.runs},(_,i)=>.34+i*1.45);out.end=Math.max(tb,out.runs?.42+out.runs*1.45:0);out.ev.push([out.tf,'field']);return out}

/* one more run than is safe. t is seconds since the bat hit it */
function chance(o,t){if(!o||o.out||o.wide||o.v===undefined||o.tb===undefined||o.runs>=3||o.ro||o.q==='block'&&o.f===10)return null;const go=Math.max(t+.08,.34+o.runs*1.45),fin=go+1.45,m=o.tb-fin;if(t>o.tb-.3)return null;return{go,fin,p:m>=0?0:clampN(.1-m*.95,0,.97)}}
function runOn(o,t,rnd){const c=chance(o,t);if(!c)return null;o.rs=[...(o.rs||[]),c.go];if(rnd()<c.p){o.ro=true;o.out='run out';o.end=o.tb+.12;o.ev.push([o.tb+.05,'stumps']);if(c.fin<o.end+.2)o.rs[o.rs.length-1]=o.end+.25-1.45}else{o.runs++;o.end=Math.max(o.end,c.fin)}return o}
/* computer players: level 1 easy, 2 good, 3 brilliant */
const gauss=r=>(r()+r()+r()+r()-2)*1.73;
function botBat(d,field,lv,rnd,o={}){const sd=[0,.13,.115,.075][lv],F=flight(d),x=Math.abs(F.at(F.tc)[0]);if(x>1.3&&rnd()<[0,.55,.8,.95][lv])return null;let best=null;const n=[0,1,2,3][lv],want=o.need||0,big=rnd()<(want>1.7?.8:[0,.25,.22,.4][lv]);for(let a=-150;a<=150;a+=15)for(const k of big?[0,1]:[0]){let s=0;for(let i=0;i<n;i++){const r=simulate(d,{dt:gauss(rnd)*sd,a,k},field,rnd()*1e9|0,o);s+=r.runs-(r.out?(want>1.6?3:6):0)}s=s/n+rnd()*[0,3,2,.6][lv];if(!best||s>best.s)best={s,a,k}}return{dt:gauss(rnd)*sd,a:best.a+gauss(rnd)*[0,32,20,8][lv],k:best.k}}
function botBowl(lv,rnd,o={}){const ty=lv===1?[0,0,5,3,4][rnd()*5|0]:rnd()*6|0,slow=ty===3||ty===4;let l=slow?2.5+rnd()*2.6:[1.7,3.6,5,6.6][rnd()*4|0]+rnd()*.7,x=[0,.45,.7,-.3][rnd()*4|0]-(BALLT[ty].tn*.22)*(lv>1?1:.3);const e=gauss(rnd)*[0,.5,.3,.14][lv];return{ty,x,l,e:clampN(e,-1,1),f:lv===1?(rnd()<.6?0:2):o.need>1.8?2:[0,1,2,3,4,0][rnd()*6|0]}}
