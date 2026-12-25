/* ---------- Barmy Battles: the rules and the physics. Only + - * / and square roots, so every phone works out exactly the same battle ---------- */
const GN=113,GS=34,CELL=GS/(GN-1),HALF=GS/2,DT=1/60,WALK=2.7,FIRE=1.9,GAP=1.55,PI=3.141592653589793,TAU2=PI*2,sq=Math.sqrt;
const sn0=x=>{if(x>PI/2)x=PI-x;const q=x*x;return x*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110)))))},sn=a=>{a-=Math.floor(a/TAU2)*TAU2;return a>PI?-sn0(a-PI):sn0(a)},cs=a=>sn(a+PI/2);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hyp=(x,y,z=0)=>sq(x*x+y*y+z*z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,k)=>a+(b-a)*k;

/* name, what it does, how many you start with (-1 = endless), how it is aimed: lob, roll, spot, hit, self, none */
const WEP=[
 {n:'Pork pie',d:'Lob it. Goes off on impact.',a:-1,m:'lob',v:[4,16.5]},
 {n:'Big boot',d:'Kicks anyone right in front of you. Best near an edge.',a:-1,m:'hit'},
 {n:'Cheese wheel',d:'Bounces and rolls for three seconds, then a big bang.',a:2,m:'lob',v:[3,15]},
 {n:'Angry goose',d:'Lands, then chases the nearest enemy.',a:1,m:'lob',v:[3,14]},
 {n:'Sprout bomb',d:'Splits into six on the way down.',a:2,m:'lob',v:[4,16.5]},
 {n:'Runaway caravan',d:'Flattens everything in its path.',a:1,m:'roll',v:[6,13]},
 {n:'Seagull raid',d:'Five gulls drop their load in a line.',a:1,m:'spot',v:[3,17]},
 {n:'Space hopper',d:'Bounce yourself across the island and land with a thump.',a:2,m:'lob',v:[4,15]},
 {n:'Brolly',d:'Shots bounce off you this round. No attack.',a:2,m:'self'},
 {n:'Giant hoover',d:'Sucks everyone and everything in, then pops.',a:1,m:'lob',v:[3,15]},
 {n:'Grand piano',d:'Drops from the sky. Massive.',a:0,m:'spot',v:[2,17]}];
const PIE=0,BOOT=1,CHEESE=2,GOOSE=3,SPROUT=4,VAN=5,GULL=6,HOP=7,BROLLY=8,HOOVER=9,PIANO=10,LOB=.9075; /* 52 degrees */
const MAPS=[{n:'Treacle Bay',d:'Sandy, sunny and full of palm trees',g:12,ice:1,b:.32},{n:'Frosty Bottom',d:'Slippery. Watch the edges',g:12,ice:.22,b:.3},{n:'Cake Island',d:'Three tiers of springy sponge',g:12,ice:1,b:.62},{n:'Cheese Moon',d:'Hardly any gravity',g:5.6,ice:1,b:.4}];
const TEAMN=[0,0,3,3,2]; /* how many fighters each, by number of teams */

/* ---------- the islands ---------- */
function noise(r){const n=24,g=new Float64Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();return(x,z)=>{x+=n*8;z+=n*8;const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>g[(j%n)*n+i%n];return lp(lp(q(a,b),q(a+1,b),u),lp(q(a,b+1),q(a+1,b+1),u),v)}}
const sst=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
function island(map,seed){const r=rng(seed^0x51ab),N=noise(r),h=new Float32Array(GN*GN),ox=r()*20,oz=r()*20,R0=12.6,pk=[...Array(4)].map(()=>{const a=r()*TAU2,d=2+r()*5.5;return[cs(a)*d,sn(a)*d,1.6+r()*2,2.2+r()*2]}),st=.85+r()*.3;
 for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=i*CELL-HALF,z=j*CELL-HALF,d=hyp(x,z)+(N(x*.22+ox,z*.22+oz)-.5)*5.5*(map===2?.35:1),e=R0-d,n=N(x*.3+oz,z*.3+ox),n2=N(x*.9+ox,z*.9+oz);let y;
  if(map===0){y=lp(-2.6,.7,sst(-3,1.6,e))+sst(.5,5,e)*(.5+n*1.9)+(n2-.5)*.3*sst(0,3,e);for(const p of pk){const q=hyp(x-p[0],z-p[1])/p[3];if(q<1)y+=p[2]*.8*sst(0,1,1-q)*sst(0,3,e)}}
  else if(map===1){y=lp(-2.8,.95,sst(-1.2,.4,e))+sst(1,5,e)*n*2.2+(n2-.5)*.22;for(const p of pk){const q=hyp(x-p[0],z-p[1])/(p[3]*.95);if(q<1)y+=p[2]*1.35*(1-q)*sst(0,3,e)}}
  else if(map===2){const w=.16;y=-2.6+3.7*sst(-w,w,e)+1.65*st*sst(-w,w,e-3.6-(n-.5)*1.4)+1.65*st*sst(-w,w,e-7.2-(n-.5)*1.4)+(n2-.5)*.16*sst(0,1,e)}
  else{y=lp(-3,1.5,sst(-.9,.7,e))+sst(.5,4,e)*n*2.4+(n2-.5)*.25;for(let c=0;c<4;c++){const p=pk[c],q=hyp(x-p[0]*1.25,z-p[1]*1.25)/(p[3]*.72);if(q<1)y-=1.5*(1-q*q)*sst(0,2,e);else if(q<1.35)y+=.55*(1-(q-1)/.35)*sst(0,2,e)}}
  h[j*GN+i]=y}
 return h}
function H(W,x,z){let u=(x+HALF)/CELL,v=(z+HALF)/CELL;if(u<0||v<0||u>=GN-1||v>=GN-1)return-3;const i=u|0,j=v|0,k=j*GN+i,h=W.h;u-=i;v-=j;return lp(lp(h[k],h[k+1],u),lp(h[k+GN],h[k+GN+1],u),v)}
function nrm(W,x,z){const e=.3,a=H(W,x-e,z)-H(W,x+e,z),b=H(W,x,z-e)-H(W,x,z+e),l=hyp(a,2*e,b);return[a/l,2*e/l,b/l]}
function crater(W,x,y,z,r){const i0=Math.max(0,Math.floor((x-r+HALF)/CELL)),i1=Math.min(GN-1,Math.ceil((x+r+HALF)/CELL)),j0=Math.max(0,Math.floor((z-r+HALF)/CELL)),j1=Math.min(GN-1,Math.ceil((z+r+HALF)/CELL));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=i*CELL-HALF-x,dz=j*CELL-HALF-z,q=r*r-dx*dx-dz*dz;if(q<=0)continue;const k=j*GN+i,y0=y-sq(q)*.8;if(W.h[k]>y0)W.h[k]=Math.max(-2.6,y0)}}

/* ---------- a new battle ---------- */
function newWorld(o){const r=rng(o.seed),W={map:o.map,seed:o.seed,n:0,sea:0,h:island(o.map,o.seed),men:[],ammo:{},crates:[],teams:o.teams.slice(),cid:0};const T=o.teams.length,sz=o.size||TEAMN[T],pts=[];
 const all=[];for(let q=0;q<900;q++){const x=(r()-.5)*24,z=(r()-.5)*24,y=H(W,x,z);if(hyp(x,z)<9.6&&y>.55&&nrm(W,x,z)[1]>.8&&y-Math.min(H(W,x+.8,z),H(W,x-.8,z),H(W,x,z+.8),H(W,x,z-.8))<.9)all.push([x,y,z])}
 pts.push(all[0]);while(pts.length<T*sz){let b=null,bd=-1;for(const p of all){let d=99;for(const q of pts)d=Math.min(d,hyp(p[0]-q[0],p[2]-q[2]));d+=r()*2.2;if(d>bd){bd=d;b=p}}pts.push(b)}
 for(let i=pts.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pts[i],pts[j]]=[pts[j],pts[i]]}
 let k=0;for(let i=0;i<sz;i++)for(const p of o.teams){const q=pts[k++];W.men.push({id:W.men.length,p,i,x:q[0],y:q[1],z:q[2],vx:0,vy:0,vz:0,hp:100,out:0,st:0})}
 for(const p of o.teams)W.ammo[p]=WEP.map(w=>w.a);return W}
const clone=W=>({...W,h:new Float32Array(W.h),men:W.men.map(m=>({...m})),crates:W.crates.map(c=>({...c})),ammo:Object.fromEntries(Object.entries(W.ammo).map(([k,v])=>[k,v.slice()]))});
const alive=(W,p)=>W.men.filter(m=>!m.out&&(p===undefined||m.p===p)),teamsUp=W=>W.teams.filter(p=>W.men.some(m=>m.p===p&&!m.out));

/* one step on foot. Returns false when something is in the way */
function stepTo(W,m,tx,tz,sp){const dx=tx-m.x,dz=tz-m.z,d=hyp(dx,dz);if(d<.04)return false;const s=Math.min(d,sp*DT),nx=m.x+dx/d*s,nz=m.z+dz/d*s,h=H(W,nx,nz);if(h-m.y>s*2.1+.01||h<W.sea+.12)return false;if(m.y-h>.7){return false}m.x=nx;m.z=nz;m.y=h;return true}
/* where a walk ends up, for the marker */
function walkEnd(W,m,tx,tz){const d=hyp(tx-m.x,tz-m.z);if(d>WALK){tx=m.x+(tx-m.x)/d*WALK;tz=m.z+(tz-m.z)/d*WALK}const g={x:m.x,y:m.y,z:m.z};for(let i=0;i<100&&stepTo(W,g,tx,tz,2.6);i++);return g}

const okOrder=o=>o===null||(o&&[o.m,o.x,o.z,o.w,o.a,o.p].every(Number.isInteger)&&o.m>=0&&o.m<3&&Math.abs(o.x)<=400&&Math.abs(o.z)<=400&&o.w>=-1&&o.w<WEP.length&&o.a>=0&&o.a<720&&o.p>=0&&o.p<=100);
const ang=a=>a*PI/360,spd=(w,p)=>lp(WEP[w].v[0],WEP[w].v[1],p/100);
/* gravity differs, so the same pull always goes the same distance on every island */
const gk=W=>sq(MAPS[W.map].g/12);
function launch(W,x,y,z,o){const a=ang(o.a),v=spd(o.w,o.p)*gk(W),c=cs(LOB),s=sn(LOB);return{x:x+cs(a)*.35,y:y+1,z:z+sn(a)*.35,vx:cs(a)*c*v,vy:s*v,vz:sn(a)*c*v}}
/* the dotted line */
function arc(W,x,y,z,o,max=200){const q=launch(W,x,y,z,o),g=MAPS[W.map].g,P=[];for(let i=0;i<max*4;i++){if(i%4===0)P.push([q.x,q.y,q.z]);q.vy-=g*DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.z+=q.vz*DT;const h=Math.max(H(W,q.x,q.z),W.sea);if(q.y<h){P.push([q.x,h,q.z]);break}}return P}

/* ---------- one round. Everyone walks, then everything goes off at once ---------- */
const KN=.5;
const BANG={pie:[2.5,42,8.5,1.45],cheese:[3.1,56,10,1.95],goose:[2.5,42,9,1.4],bit:[1.6,17,5,.85],van:[2.7,30,8,1.45],gull:[1.75,19,5.5,.95],hop:[2,18,7,0],hoover:[2.3,20,8.5,1],piano:[3.5,66,11,2.4]};
function simRound(W,orders,rec){const G=MAPS[W.map].g,ICE=MAPS[W.map].ice,BN=MAPS[W.map].b,rnd=rng(W.seed*31+W.n*7919+5),ev=[],fr=[],P=[];let t=0,pid=0;const E=(e,o={})=>ev.push({t:+t.toFixed(3),e,...o}),up=W.men.filter(m=>!m.out),sea=()=>W.sea;W.n++;
 for(const m of up){m.st=0;m.br=0;m.hop=0;m.vx=m.vy=m.vz=0;m.dx=undefined;m.by=-1;m.sl=0}
 const acts=[];for(const p of W.teams){const o=orders[p];if(!o||!okOrder(o))continue;const m=up.find(q=>q.p===p&&q.i===o.m);if(!m)continue;const d=hyp(o.x/20-m.x,o.z/20-m.z);if(d>.1){const k=Math.min(1,WALK/d);m.dx=m.x+(o.x/20-m.x)*k;m.dz=m.z+(o.z/20-m.z)*k;m.st=1}
  let w=o.w;if(w>=0&&W.ammo[p][w]===0)w=PIE;if(w>=0){if(W.ammo[p][w]>0)W.ammo[p][w]--;acts.push({m,o:{...o,w}})}}
 /* brollies go up first, then shots go off one after another in a random order, so nobody always gets the first go */
 for(let i=acts.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[acts[i],acts[j]]=[acts[j],acts[i]]}{let i=0;for(const a of acts)a.at=a.o.w===BROLLY?FIRE:FIRE+GAP*i++;}acts.sort((a,b)=>a.at-b.at);let cur=-1;
 function boom(k,x,y,z,own,ac=-1){const[R,dm,k0,cr]=BANG[k],kn=k0*KN;E('boom',{k,x,y,z,r:R,c:cr,ac});if(cr)crater(W,x,y,z,cr);
  for(const m of up){if(m.out||(k==='hop'&&m===own))continue;const dx=m.x-x,dy=m.y+.55-y,dz=m.z-z,d=hyp(dx,dy,dz);if(d>R+.35)continue;let f=cl(1-(d-.55)/R),h=Math.round(dm*(.12+.88*f)),kk=kn*(.4+.6*f);if(m.br){h=Math.round(h*.3);kk*=.25}hurt(m,h,own);const l=Math.max(.3,hyp(dx,dz)),q=Math.max(.35,d);m.vx+=dx/q*kk*(l<.31?.3:1);m.vz+=dz/q*kk*(l<.31?.3:1);m.vy+=Math.max(dy/q,0)*kk*.6+kk*.42;m.st=2;m.hop=0}
  for(const q of P){if(q.dead||q.k==='goose'&&!q.air||q.k==='gull'||q.k==='piano')continue;const dx=q.x-x,dy=q.y-y,dz=q.z-z,d=hyp(dx,dy,dz);if(d<R&&d>.05&&q.t>.05){const f=(1-d/R)*kn*.7;q.vx+=dx/d*f;q.vy+=Math.abs(dy/d)*f+f*.4;q.vz+=dz/d*f}}
  for(const c of W.crates)if(!c.gone&&hyp(c.x-x,c.y+.3-y,c.z-z)<R*.7){c.gone=1;E('crash',{c:c.id,x:c.x,y:c.y,z:c.z})}}
 function hurt(m,d,own){if(d<=0||m.out)return;m.hp-=d;E('hurt',{m:m.id,d,by:own?own.p:-1});if(own)m.by=own.p}
 function add(k,q,own,o={}){const p={id:pid++,k,t:0,own,dead:0,air:1,ac:cur,...q,...o};P.push(p);return p}
 function fire(a){const{m,o}=a;cur=acts.indexOf(a);if(m.out){if([BOOT,HOP,BROLLY].includes(o.w))return;E('last',{x:m.sx,y:m.sy,z:m.sz,p:m.p});m.x=m.sx;m.y=m.sy;m.z=m.sz}const A=ang(o.a),ca=cs(A),sa=sn(A),w=o.w;E('fire',{m:m.id,w,a:o.a,ac:cur,x:m.x,y:m.y,z:m.z});
  if(w===BROLLY)return;
  if(w===BOOT){let hit=0;for(const q of up){if(q===m||q.out)continue;const dx=q.x-m.x,dz=q.z-m.z,d=hyp(dx,dz),f=(dx*ca+dz*sa)/Math.max(.01,d);if(d<2.1&&Math.abs(q.y-m.y)<1.6&&(f>.45||d<.5)){hit++;hurt(q,q.br?7:22,m);const s=q.br?.35:1;q.vx+=ca*7.2*s;q.vz+=sa*7.2*s;q.vy+=4.6*s;q.st=2}}for(const c of W.crates)if(!c.gone&&hyp(c.x-m.x-ca,c.z-m.z-sa)<1.1)take(c,m);for(const q of P)if(!q.dead&&hyp(q.x-m.x,q.y-m.y-.6,q.z-m.z)<1.8&&q.own!==m){q.vx=ca*11;q.vz=sa*11;q.vy=5}E('boot',{m:m.id,a:o.a,hit});return}
  if(w===HOP){const v=spd(w,o.p)*gk(W);m.vx=ca*cs(LOB)*v;m.vz=sa*cs(LOB)*v;m.vy=sn(LOB)*v;m.y+=.05;m.st=2;m.hop=1;m.ha=cur;return}
  if(w===GULL||w===PIANO){const d=lp(WEP[w].v[0],WEP[w].v[1],o.p/100),x=m.x+ca*d,z=m.z+sa*d;if(w===PIANO){add('piano',{x,y:26,z,vx:0,vy:-6,vz:0},m);return}E('gulls',{x,z,a:o.a});for(let i=0;i<5;i++)add('gull',{x:x+ca*(i-2)*1.25-ca*1.2,y:13,z:z+sa*(i-2)*1.25-sa*1.2,vx:ca*1.2,vy:-1,vz:sa*1.2},m,{wait:.55+i*.16});return}
  if(w===VAN){const v=spd(w,o.p);add('van',{x:m.x+ca*1.3,y:Math.max(H(W,m.x+ca*1.3,m.z+sa*1.3),m.y)+.35,z:m.z+sa*1.3,vx:ca*v,vy:1.5,vz:sa*v},m,{sp:v,ca,sa,hit:[]});return}
  add(['pie',,'cheese','goose','sprout',,,,,'hoover'][w],launch(W,m.x,m.y,m.z,o),m)}
 function take(c,m){c.gone=1;if(c.k<0){const h=Math.min(35,150-m.hp);m.hp+=h;E('pick',{c:c.id,m:m.id,k:-1,h})}else{if(W.ammo[m.p][c.k]>=0)W.ammo[m.p][c.k]++;E('pick',{c:c.id,m:m.id,k:c.k})}}
 /* bounce something small off the ground. Returns true if it touched */
 function bounce(q,r,e,fr,slip){const h=H(W,q.x,q.z);if(q.y-r>h)return false;const n=nrm(W,q.x,q.z),v=q.vx*n[0]+q.vy*n[1]+q.vz*n[2];q.y=h+r;if(v<0){const k=(1+e)*v;q.vx-=k*n[0];q.vy-=k*n[1];q.vz-=k*n[2];const f=1-fr*slip;q.vx*=f;q.vz*=f;q.hitV=-v}else q.hitV=0;return true}
 function men(){for(const m of up){if(m.out)continue;const h=H(W,m.x,m.z);
   if(m.st===1){if(!stepTo(W,m,m.dx,m.dz,2.6))m.st=0}
   else if(m.st===0){if(m.y-h>.1){m.st=2;m.vy=0}else{m.y=h;const n=nrm(W,m.x,m.z);if(n[1]<(ICE<1?.83:.7)){m.vx+=n[0]*6*DT;m.vz+=n[2]*6*DT;m.st=2}}}
   if(m.st===2){m.vy-=G*DT;m.x+=m.vx*DT;m.y+=m.vy*DT;m.z+=m.vz*DT;if(bounce(m,0,m.hop?.05:BN*.8,.3,ICE)){const v=m.hitV;if(m.hop){m.hop=0;m.vx*=.25;m.vz*=.25;boom('hop',m.x,m.y+.1,m.z,m,m.ha)}else if(v>7.5&&!m.br){hurt(m,Math.round((v-7.5)*3.2),null);E('thud',{m:m.id,v})}else if(v>2.5)E('thud',{m:m.id,v});if(v<1.6){const f=1-(ICE<1?2:9)*DT;m.vx*=f;m.vz*=f;const s=hyp(m.vx,m.vz);m.sl+=DT;if(s<.55||m.sl>4){const n=nrm(W,m.x,m.z);if(n[1]>(ICE<1?.8:.66)||m.sl>4){m.st=0;m.vx=m.vy=m.vz=0}}}}}
   if(m.y<sea()-.25&&h<sea()-.1){m.out=1;m.hp=0;m.y=sea();E('splash',{m:m.id,x:m.x,z:m.z,by:m.by})}
   if(m.st<2||m.y-h<.4)for(const c of W.crates)if(!c.gone&&!m.out&&hyp(c.x-m.x,c.y-m.y,c.z-m.z)<.95)take(c,m)}
  for(let i=0;i<up.length;i++)for(let j=i+1;j<up.length;j++){const a=up[i],b=up[j];if(a.out||b.out)continue;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hyp(dx,dy,dz);if(d>=.8||d<.001)continue;const v=(b.vx-a.vx)*dx/d+(b.vy-a.vy)*dy/d+(b.vz-a.vz)*dz/d,o=(.8-d)/2;if(a.st===2||b.st===2){if(v<-2){a.vx+=v*.8*dx/d;a.vz+=v*.8*dz/d;b.vx-=v*.8*dx/d;b.vz-=v*.8*dz/d;if(a.st!==2){a.st=2;a.vy+=1.6}if(b.st!==2){b.st=2;b.vy+=1.6}E('bonk',{x:(a.x+b.x)/2,y:a.y+.7,z:(a.z+b.z)/2})}}
    if(hyp(dx,dz)>.01){const l=hyp(dx,dz);for(const[q,s]of[[a,-1],[b,1]]){const nx=q.x+s*dx/l*o*.5,nz=q.z+s*dz/l*o*.5,hh=H(W,nx,nz);if(q.st===2||Math.abs(hh-q.y)<.25&&hh>sea()+.05){q.x=nx;q.z=nz;if(q.st!==2)q.y=hh}}}}}
 /* did it hit somebody? Brollies send it back */
 function touch(q,r){for(const m of up){if(m.out||(m===q.own&&q.t<.35))continue;const d=hyp(m.x-q.x,m.y+.55-q.y,m.z-q.z);if(d<r+(m.br?.45:0)){if(m.br){if(q.bm===m.id)continue;q.bm=m.id;const nx=(q.x-m.x)/d,ny=(q.y-m.y-.55)/d+.35,nz=(q.z-m.z)/d,l=hyp(nx,ny,nz),v=(q.vx*nx+q.vy*ny+q.vz*nz)/l;if(v<0){q.vx-=1.75*v*nx/l;q.vy-=1.75*v*ny/l;q.vz-=1.75*v*nz/l}q.own=m;q.t=0;E('ping',{m:m.id});continue}return m}}return null}
 const wet=q=>q.y<sea()&&H(W,q.x,q.z)<sea();
 function shots(){for(const q of P){if(q.dead)continue;if(q.wait>0){q.wait-=DT;continue}q.t+=DT;const k=q.k;if(q.x*q.x+q.z*q.z>1600||q.y<-6){q.dead=1;continue}
   for(const v of P)if(v.k==='hoover'&&v.on&&!v.dead&&v!==q&&!['gull','piano'].includes(k)){const dx=v.x-q.x,dy=v.y+.4-q.y,dz=v.z-q.z,d=hyp(dx,dy,dz);if(d<5&&d>.3){const f=24*DT*(1-d/6)/d;q.vx+=dx*f;q.vy+=dy*f;q.vz+=dz*f}}
   if(k==='goose'&&!q.air){let b=null,bd=99;for(const m of up)if(!m.out&&m.p!==q.own.p){const d=hyp(m.x-q.x,(m.y-q.y)*.5,m.z-q.z);if(d<bd){bd=d;b=m}}if(q.t>5.5||!b||bd<.85){if(b&&b.br&&bd<.85&&q.t<5.4){q.own=b;q.vx=0;E('ping',{m:b.id});q.t=Math.max(q.t,4.4);continue}boom('goose',q.x,q.y+.3,q.z,q.own,q.ac);q.dead=1;continue}const dx=b.x-q.x,dz=b.z-q.z,l=Math.max(.01,hyp(dx,dz)),h0=Math.max(H(W,q.x,q.z),sea()),nx=q.x+dx/l*3.3*DT,nz=q.z+dz/l*3.3*DT,h1=Math.max(H(W,nx,nz),sea()),sl=(h1-h0)/(3.3*DT),s=sl>1?1/sl:1;q.x+=dx/l*3.3*DT*Math.max(.25,s);q.z+=dz/l*3.3*DT*Math.max(.25,s);q.y=Math.max(Math.max(H(W,q.x,q.z),sea()),q.y-6*DT);q.fx=dx/l;q.fz=dz/l;continue}
   if(k==='hoover'&&q.on){q.on-=DT;for(const m of up){if(m.out)continue;const dx=q.x-m.x,dy=q.y+.5-m.y,dz=q.z-m.z,d=hyp(dx,dy,dz);if(d<5.4&&d>.5){const f=(m.br?8:34)*(1-d/7)*DT/d;m.vx+=dx*f;m.vz+=dz*f;m.vy+=dy*f+(G+2)*DT*.8;if(m.st!==2&&!m.br){m.st=2;m.y+=.03}const c=1-2*DT;m.vx*=c;m.vz*=c;m.by=q.own.p}}if(q.on<=0){boom('hoover',q.x,q.y+.3,q.z,q.own,q.ac);q.dead=1}continue}
   q.vy-=G*DT*(k==='gull'||k==='piano'?12/G:1);q.x+=q.vx*DT;q.y+=q.vy*DT;q.z+=q.vz*DT;
   if(k==='van'){const h=H(W,q.x,q.z);if(q.y-.35<=h){q.y=h+.35;const n=nrm(W,q.x,q.z),v=q.vx*n[0]+q.vy*n[1]+q.vz*n[2];if(v<0){q.vx-=v*n[0];q.vy-=v*n[1];q.vz-=v*n[2]}q.vx+=q.ca*7*DT;q.vz+=q.sa*7*DT;q.sp=hyp(q.vx,q.vz)}
     for(const m of up){if(m.out||q.hit.includes(m.id)||(m===q.own&&q.t<.6))continue;if(hyp(m.x-q.x,m.y+.4-q.y,m.z-q.z)<1.15){q.hit.push(m.id);const b=m.br?.4:1;hurt(m,Math.round(26*b),q.own);m.vx+=q.vx*.72*b;m.vz+=q.vz*.72*b;m.vy+=5*b;m.st=2;E('bonk',{x:m.x,y:m.y+.7,z:m.z})}}
     if(wet(q)){q.dead=1;E('plop',{x:q.x,z:q.z,big:1})}else if(q.t>3.4||(q.t>.5&&q.sp<1.6)){boom('van',q.x,q.y,q.z,q.own,q.ac);q.dead=1}continue}
   if(k==='cheese'){const m=touch(q,.62);if(m&&!q.bm2){q.bm2=1;q.vx*=.3;q.vz*=.3}if(bounce(q,.28,Math.min(.62,BN+.14),.02,1)&&q.hitV>1.5)E('tock',{x:q.x,y:q.y,z:q.z});if(wet(q)){q.dead=1;E('plop',{x:q.x,z:q.z})}else if(q.t>3){boom('cheese',q.x,q.y,q.z,q.own,q.ac);q.dead=1}continue}
   const h=H(W,q.x,q.z),g=q.y<h+.12,m=k==='goose'||k==='hoover'?null:touch(q,k==='piano'?1.1:.62);
   if(k==='sprout'&&(q.vy<-2.2*gk(W)||g||m)){q.dead=1;E('split',{x:q.x,y:q.y,z:q.z});for(let i=0;i<6;i++){const a=i*TAU2/6+rnd()*.5,s=1.5+rnd()*1.3;add('bit',{x:q.x,y:Math.max(q.y,h+.4),z:q.z,vx:q.vx*.8+cs(a)*s,vy:q.vy*.3+1.5+rnd(),vz:q.vz*.8+sn(a)*s},q.own,{t:.3,ac:q.ac})}continue}
   if(wet(q)){if(k==='goose'){q.air=0;q.t=0;q.y=sea();E('honk',{x:q.x,y:q.y,z:q.z});continue}q.dead=1;E('plop',{x:q.x,z:q.z,big:k==='piano'});continue}
   if(g||m){if(k==='goose'){q.air=0;q.t=0;q.y=h;E('honk',{x:q.x,y:q.y,z:q.z});continue}if(k==='hoover'){q.on=2.1;q.y=h;q.vx=q.vy=q.vz=0;E('suck',{x:q.x,y:q.y,z:q.z});continue}boom(k,q.x,Math.max(q.y,h),q.z,q.own,q.ac);q.dead=1}}}
 const snap=()=>fr.push([W.men.map(m=>m.out&&!m.just?null:[m.x,m.y,m.z,m.st,m.br]),P.filter(q=>!q.dead&&!(q.wait>0)).map(q=>[q.id,q.k,q.x,q.y,q.z,q.vx,q.vy,q.vz,q.k==='goose'?(q.air?0:1):q.on?1:0,q.fx||0,q.fz||0,q.ac])]);
 let fired=false,stood=false,na=0,rest=0,i=0;for(;i<60*22;i++){if(!fired&&t>=FIRE-.35)for(const a of acts)if(a.o.w===BROLLY&&!a.m.br&&!a.m.out){a.m.br=1;E('brolly',{m:a.m.id})}if(t>=FIRE-.02&&!stood){stood=true;for(const m of up){m.sx=m.x;m.sy=m.y;m.sz=m.z}}while(na<acts.length&&t>=acts[na].at)fire(acts[na++]);fired=t>=FIRE&&na>=acts.length;men();shots();if(rec&&i%2===0)snap();t+=DT;const busy=P.some(q=>!q.dead)||up.some(m=>!m.out&&m.st);rest=busy||!fired?0:rest+DT;if(rest>.45)break}
 for(const m of up)if(!m.out){m.st=0;m.br=0;m.vx=m.vy=m.vz=0}
 const calm=t;for(const m of up)if(!m.out&&m.hp<=0){m.hp=0;m.out=1;E('out',{m:m.id,x:m.x,y:m.y,z:m.z,by:m.by});t+=1.5}
 W.crates=W.crates.filter(c=>!c.gone);
 const left=teamsUp(W);
 if(left.length>1){if(W.n>=(W.late||7)){W.sea=+(W.sea+.42).toFixed(2);E('sea',{y:W.sea});t+=1.1;for(const m of up)if(!m.out&&m.y<W.sea-.02){m.out=1;m.hp=0;E('splash',{m:m.id,x:m.x,z:m.z,by:-1});t+=.5}W.crates=W.crates.filter(c=>c.y>W.sea)}
  if(W.crates.length<3&&teamsUp(W).length>1)for(let q=0;q<60;q++){const x=(rnd()-.5)*20,z=(rnd()-.5)*20,y=H(W,x,z);if(y<W.sea+.5||nrm(W,x,z)[1]<.8||W.men.some(m=>!m.out&&hyp(m.x-x,m.z-z)<1.6))continue;const r=rnd(),k=r<.34?-1:r<.52?PIANO:[CHEESE,GOOSE,SPROUT,VAN,GULL,HOP,HOOVER][Math.floor(rnd()*7)],c={id:W.cid++,x,y,z,k};W.crates.push(c);E('drop',{c:c.id,x,y,z});t+=1.3;break}}
 return{ev,fr,calm,end:t+.35,fire:FIRE}}

/* everything that has happened so far, worked out again from the orders */
function worldAt(o,hist){const W=newWorld(o);for(const h of hist)simRound(W,h,false);return W}
const winner=W=>{const l=teamsUp(W);return l.length>1?null:l.length?l[0]:-1};

/* ---------- computer players: try lots of ideas in their head, pick the best, then wobble a bit ---------- */
function*botThink(W,p,lvl,r){const mine=alive(W,p),foes=W.men.filter(m=>!m.out&&m.p!==p);if(!mine.length||!foes.length)return null;const am=W.ammo[p],tries=[16,34,60][lvl],late=W.n+1>=(W.late||7);let best=null,bs=-1e9;
 const usable=WEP.map((w,i)=>i).filter(i=>am[i]!==0);
 for(let q=0;q<tries;q++){if(q%3===2)yield;const m=mine[Math.floor(r()*mine.length)];let wx=m.x,wz=m.z;const c=W.crates.length&&r()<.4?W.crates[Math.floor(r()*W.crates.length)]:null;if(c&&hyp(c.x-m.x,c.z-m.z)<WALK+.6){wx=c.x;wz=c.z}else if(r()<.75){const a=r()*TAU2,d=r()*WALK;wx=m.x+cs(a)*d;wz=m.z+sn(a)*d}
  const g=walkEnd(W,m,wx,wz),near=foes.slice().sort((a,b)=>hyp(a.x-g.x,a.z-g.z)-hyp(b.x-g.x,b.z-g.z)),f=r()<.5?near[0]:foes[Math.floor(r()*foes.length)];let dx=f.x-g.x,dz=f.z-g.z,d=Math.max(.2,hyp(dx,dz)),w=usable[Math.floor(r()*usable.length)];if(d<1.9&&r()<.6)w=BOOT;else if(w===BOOT&&d>2.1)w=PIE;if(w===BROLLY&&r()<.8)w=PIE;
  const o={m:m.i,x:Math.round(g.x*20),z:Math.round(g.z*20),w,a:0,p:50};let a=Math.atan2(dz,dx);
  if(WEP[w].m==='lob'){const G=12,dh=f.y-g.y,c0=cs(LOB),t0=sn(LOB)/c0,den=2*c0*c0*(d*t0-dh/(gk(W)**2)*(gk(W)**2)),v=den>.1?sq(G*d*d/den):spd(w,100);let vv=v;if(w===HOP)vv*=.75+r()*.2;if(w===CHEESE)vv*=.78+r()*.2;if(w===GOOSE)vv*=.8;const[a0,b0]=WEP[w].v;o.p=Math.round(cl((vv-a0)/(b0-a0))*100)}
  else if(WEP[w].m==='spot')o.p=Math.round(cl((d-WEP[w].v[0])/(WEP[w].v[1]-WEP[w].v[0]))*100);else if(w===VAN)o.p=60+Math.floor(r()*40);
  o.a=((Math.round(a*360/PI)%720)+720)%720;
  const V=clone(W);V.crates=V.crates.map(c=>({...c}));const h0=V.men.map(m=>m.hp);simRound(V,{[p]:o},false);let s=r()*4;for(const m of V.men){const b=W.men[m.id];if(b.out)continue;const l=Math.min(b.hp,h0[m.id])-Math.max(0,m.hp),e=m.p===p?-1.35:1;s+=e*l+(m.out?e*45:0);if(m.p===p&&m.hp>b.hp)s+=12}
  for(const c of W.crates)if(!V.crates.some(q=>q.id===c.id))s+=9;if(w>1)s-=[0,0,4,9,5,8,9,6,14,8,14][w];const e=V.men[m.id];if(!e.out){const y=H(V,e.x,e.z);s+=late?y*4:Math.min(1.2,y)*3}
  if(s>bs){bs=s;best=o}}
 const k=[1,.45,.12][lvl];if(best&&WEP[best.w].m!=='self'){best.a=((best.a+Math.round((r()+r()-1)*34*k))%720+720)%720;best.p=Math.round(cl(best.p+(r()+r()-1)*22*k,0,100))}
 return best}
const botOrder=(W,p,l,r)=>{const g=botThink(W,p,l,r);for(;;){const q=g.next();if(q.done)return q.value}};
/* the end-of-battle awards */
function stats(o,hist){const W=newWorld(o),D={},B={},S={},F={};for(const p of o.teams)D[p]=B[p]=S[p]=F[p]=0;for(const h of hist){const r=simRound(W,h,false),one={};for(const e of r.ev){if(e.e==='hurt'&&e.by>=0){const t=W.men[e.m].p;if(t===e.by)F[e.by]+=e.d;else{D[e.by]+=e.d;one[e.by]=(one[e.by]||0)+e.d}}if(e.e==='splash')S[W.men[e.m].p]++}for(const p in one)B[p]=Math.max(B[p],one[p])}return{D,B,S,F}}
