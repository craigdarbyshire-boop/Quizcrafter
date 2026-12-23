/* ---------- Barmy Golf physics: no drawing here, so it can be tested on its own ---------- */
const LV=.5,BR=.09,HR=.17,RAIL=.2,DT=1/200;
const RAMP={'^':[0,-1],'v':[0,1],'<':[-1,0],'>':[1,0]},BOOST={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]},CORNER={a:[-1,-1],e:[1,-1],f:[-1,1],g:[1,1]};
/* turn a drawn map into something a ball can roll on. x runs left to right, z runs from the hole end to the tee */
function buildHole(def,flip){
  const m=def.m.map(r=>flip?[...r].reverse().join('').replace(/[<>LRaefg]/g,c=>({'<':'>','>':'<',L:'R',R:'L',a:'e',e:'a',f:'g',g:'f'})[c]):r),W=Math.max(...m.map(r=>r.length)),D=m.length;
  const l=(def.l||[]).map(r=>flip?[...r].reverse().join(''):r);
  const C=(x,z)=>(m[z]||'')[x]||' ',L=(x,z)=>+((l[z]||'')[x]||0)*LV;
  const H={W,D,m,name:def.n,q:flip?({'<':'>','>':'<'})[def.q]||def.q:def.q||'^',coins:[],boxes:[],bumps:[],mills:[],spins:[],slides:[],loops:[],segs:[],def};
  H.C=C;H.L=L;
  for(let z=0;z<D;z++)for(let x=0;x<W;x++){const c=C(x,z),X=x+.5,Z=z+.5,h=L(x,z);
    if(c==='S')H.tee=[X,Z,h];if(c==='H')H.cup=[X,Z,h];if(c==='c')H.coins.push([X,Z,h]);if(c==='?')H.boxes.push([X,Z,h]);if(c==='b')H.bumps.push([X,Z,h]);
    if(c==='W'||c==='V')H.mills.push([X,Z,h,c==='V',(x*1.7+z*.9)%3]);if(c==='X')H.spins.push([X,Z,h,(x+z)%2?1:-1]);if(c==='M'||c==='N')H.slides.push([X,Z,h,c==='N',(x*.8+z*1.3)%4]);
    if(c==='P')H.pin=[X,Z,h];if(c==='Q')H.pout=[X,Z,h];if(c==='O')H.loops.push([X,Z,h])}
  /* heights at the two ends of a side; null where there is nothing to roll on */
  const solidSide=(c,dx,dz)=>{const k=CORNER[c];return k&&((dx&&dx===k[0])||(dz&&dz===k[1]))};
  const hAt=(x,z,px,pz)=>{const c=C(x,z),h=L(x,z),r=RAMP[c];if(!r)return h;const t=r[0]?(r[0]>0?px-x:x+1-px):(r[1]>0?pz-z:z+1-pz);return h+LV*t};
  const side=(x,z,dx,dz)=>{const c=C(x,z);if(c===' '||c==='#'||solidSide(c,dx,dz))return null;const p=dx?[[x+(dx>0),z],[x+(dx>0),z+1]]:[[x,z+(dz>0)],[x+1,z+(dz>0)]];return p.map(q=>hAt(x,z,q[0],q[1])-(c==='w'?.3:0))};
  const wall=(x1,z1,x2,z2,a,b,kind)=>H.segs.push({x1,z1,x2,z2,a,b,kind});
  for(let z=0;z<=D;z++)for(let x=0;x<=W;x++)for(const[dx,dz]of[[1,0],[0,1]]){const A=side(x-dx,z-dz,dx,dz),B=side(x,z,-dx,-dz);if(!A&&!B)continue;
    const p=dx?[x,z,x,z+1]:[x,z,x+1,z];
    if(A&&B){if(Math.abs(A[0]-B[0])>.01||Math.abs(A[1]-B[1])>.01)wall(...p,Math.max(A[0],B[0]),Math.max(A[1],B[1]),'step')}
    else{const s=A||B,o=A?C(x,z):C(x-dx,z-dz),up=o==='#'?.55:RAIL,w=C(A?x-dx:x,A?z-dz:z)==='w'?.3:0;wall(...p,s[0]+up+w,s[1]+up+w,o==='#'?'block':'rail')}}
  for(let z=0;z<D;z++)for(let x=0;x<W;x++){const k=CORNER[C(x,z)];if(k){const h=L(x,z)+RAIL;k[0]*k[1]>0?wall(x,z+1,x+1,z,h,h,'rail'):wall(x,z,x+1,z+1,h,h,'rail')}}
  H.near=Array.from({length:D+2},(_,z)=>Array.from({length:W+2},(_,x)=>H.segs.filter(s=>Math.max(s.x1,s.x2)>x-1.5&&Math.min(s.x1,s.x2)<x+.5&&Math.max(s.z1,s.z2)>z-1.5&&Math.min(s.z1,s.z2)<z+.5)));
  /* steps from each square to the cup, for the computer players and the camera */
  const dist=H.dist=Array.from({length:D},()=>Array(W).fill(1e9)),q=[[Math.floor(H.cup[0]),Math.floor(H.cup[1])]];dist[q[0][1]][q[0][0]]=0;
  const relax=()=>{for(let i=0;i<q.length;i++){const[x,z]=q[i],d=dist[z][x];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz,A=side(X,Z,-dx,-dz),B=side(x,z,dx,dz);if(!A||!B)continue;const up=Math.max(B[0]-A[0],B[1]-A[1]),c=C(X,Z);if(up>.05&&c!=='w')continue;const w=d+1+(c==='w'?3:c==='s'?.8:0);if(w<dist[Z][X]-1e-6){dist[Z][X]=w;q.push([X,Z])}}}};relax();
  if(H.pin&&H.pout){const[px,pz]=H.pin.map(Math.floor),d=dist[Math.floor(H.pout[1])][Math.floor(H.pout[0])]+1;if(d<dist[pz][px]){dist[pz][px]=d;q.length=0;q.push([px,pz]);relax()}}
  H.geo=(x,z)=>{const X=Math.floor(x),Z=Math.floor(z),d=dist[Z]?.[X]??1e9;if(d<1.5)return Math.hypot(x-H.cup[0],z-H.cup[1]);let best=d+1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(a&&b)continue;const e=dist[Z+b]?.[X+a];if(e<1e9)best=Math.min(best,e+Math.hypot(x-(X+a+.5),z-(Z+b+.5)))}return best};
  return H}
/* the ground under a point */
function ground(H,x,z,o){const X=Math.floor(x),Z=Math.floor(z),c=H.C(X,Z),h=H.L(X,Z);o.c=c;o.gx=o.gz=0;o.h=h;
  if(c===' '||c==='#'){o.h=-9;return o}const k=CORNER[c];if(k){const u=(x-X-.5)*k[0]+(z-Z-.5)*k[1];if(u>.02){o.h=-9;return o}}
  const r=RAMP[c];if(r){const t=r[0]?(r[0]>0?x-X:X+1-x):(r[1]>0?z-Z:Z+1-z);o.h=h+LV*t;o.gx=r[0]*LV;o.gz=r[1]*LV}
  else if(c==='o'){const dx=x-X-.5,dz=z-Z-.5,d=Math.hypot(dx,dz);if(d<.5){o.h=h+.11*(1+Math.cos(Math.PI*d/.5));const g=-.11*Math.PI/.5*Math.sin(Math.PI*d/.5)/(d||1);o.gx=dx*g;o.gz=dz*g}}
  else if(c==='w')o.h=h-.3;return o}
/* moving things: where they are at time t */
const MILL=3.2,millShut=(m,t)=>{const p=((t+m[4])%MILL+MILL)%MILL/MILL;return p>.62};
const spinA=(s,t)=>t*1.7*s[3];
const slideP=(s,t)=>Math.sin((t+s[4])*1.5)*.95;
/* play one shot. Returns where the ball went, what it did on the way and where it ended */
function shoot(H,x,z,ang,pow,T0,fx={}){
  const G={},g=fx.g||9.8,br=fx.big?.17:BR,rest=fx.bounce?1.02:.76,hr=fx.cup||HR,path=[],ev=[],got=new Set(fx.got||[]);let v=.5+pow*8*(fx.rocket?1.25:1),vx=Math.sin(ang)*v,vz=-Math.cos(ang)*v;
  ground(H,x,z,G);let y=G.h+br,vy=0,air=false;if(fx.rocket){vy=2.6*(.4+pow*.6)*(g/9.8)**.5;air=true;ev.push([0,'rocket'])}
  let still=0,loop=null,result='stop',lastHit=-1,lastSnd=-1;const max=fx.max||13,S0=1/30/DT;let n=0,pinCool=fx.pin||0;const spin=fx.spin||0;
  const hit=(nx,nz,push,e,ax=0,az=0,snd='wall')=>{x+=nx*push;z+=nz*push;const rv=(vx-ax)*nx+(vz-az)*nz;if(rv<0){vx-=(1+e)*rv*nx;vz-=(1+e)*rv*nz;const t=n*DT;if(-rv>.35&&t-lastSnd>.05){lastSnd=t;ev.push([t,snd,Math.min(1,-rv/6)])}}};
  for(;n*DT<max;n++){const t=n*DT,T=T0+t;if(n%Math.round(S0)===0)path.push(x,y,z);
    if(loop){loop.w-=(g/loop.r)*Math.sin(loop.a)*DT;loop.w*=1-.05*DT;loop.a+=loop.w*DT;const L=loop;x=L.x+L.sh*cl0(L.a/6.2832);z=L.z+L.d*L.r*Math.sin(L.a);y=L.h+br+L.r*(1-Math.cos(L.a));if(L.a>=6.2832||L.a<=0){vz=L.d*L.w*L.r;vx=0;y=L.h+br;loop=null;z+=Math.sign(vz)*.02}continue}
    ground(H,x,z,G);const gy=G.h+br;
    if(!air){if(G.h<-5||y-gy>.02+Math.hypot(vx,vz)*DT*1.2){air=true;vy=-(G.pgx||0)}else y=gy}
    if(air){vy-=g*DT;y+=vy*DT;if(G.h>-5&&y<=gy){y=gy;const slope=vx*G.gx+vz*G.gz,rel=vy-slope;if(rel<-1.1&&!(G.c==='s'||G.c==='w')){vy=slope-rel*.36;ev.push([t,'land',Math.min(1,-rel/5)])}else{air=false}}if(y<-2.2){result='out';ev.push([t,'out']);break}}
    if(!air&&G.c==='w'){result='water';ev.push([t,'splash']);path.push(x,y,z);break}
    let sp=Math.hypot(vx,vz);
    if(!air){const px=vx,pz=vz;vx-=g*G.gx/(1+G.gx*G.gx)*DT;vz-=g*G.gz/(1+G.gz*G.gz)*DT;const ice=fx.ice||G.c==='i',f=G.c==='s'?6.5:ice?.16:1.25+.16*sp;const b=BOOST[G.c];if(b){vx+=b[0]*17*DT;vz+=b[1]*17*DT;if(lastHit!==G.c){lastHit=G.c;ev.push([t,'boost'])}}else lastHit=-1;
      sp=Math.hypot(vx,vz);const dv=Math.min(sp,f*DT*(g<9?.75:1));if(sp>0){vx-=vx/sp*dv;vz-=vz/sp*dv}
      if(sp>10){vx*=10/sp;vz*=10/sp}
      /* remember the climb, so a ball leaves the top of a ramp flying */
      G.pgx=-(vx*G.gx+vz*G.gz)}else G.pgx=0;
    if(fx.wind){vx+=fx.wind[0]*DT;vz+=fx.wind[1]*DT}if(spin&&sp>.4){vx+=-vz*spin*DT;vz+=vx*spin*DT}
    const ox=z,oz=z;x+=vx*DT;z+=vz*DT;
    for(const s of(H.near[Math.floor(z)+1]?.[Math.floor(x)+1]||[])){const ex=s.x2-s.x1,ez=s.z2-s.z1,u=Math.max(0,Math.min(1,((x-s.x1)*ex+(z-s.z1)*ez)/(ex*ex+ez*ez))),dx=x-s.x1-u*ex,dz=z-s.z1-u*ez,d2=dx*dx+dz*dz,top=s.a+(s.b-s.a)*u,R=s.kind==='step'?(y-br>top-.13?.012:br):br+.045;if(d2<R*R&&y-br<top-.012){const d=Math.sqrt(d2)||1e-6;hit(dx/d,dz/d,R-d,rest)}}
    for(const b of H.bumps){const dx=x-b[0],dz=z-b[1],d=Math.hypot(dx,dz),R=br+.17;if(d<R&&y<b[2]+.5){const s0=Math.hypot(vx,vz);hit(dx/(d||1),dz/(d||1),R-d,1.15,0,0,'bump');const s1=Math.hypot(vx,vz),w=Math.min(7,Math.max(s1,2.2));if(s0>.1){vx*=w/s1;vz*=w/s1}}}
    for(const w of H.mills){const u=w[3]?z-w[1]:x-w[0],a=w[3]?x-w[0]:z-w[1];if(Math.abs(u)<.56&&Math.abs(a)<.2+br&&y<w[2]+1){const au=Math.abs(u);if(au>.27-br*.0){/* the posts either side */const pd=.2+br-Math.abs(a),pu=au-(.27-br);if(pu>0){if(pd<pu){const k=Math.sign(a)||1;w[3]?hit(k,0,pd,rest):hit(0,k,pd,rest)}else{const k=-Math.sign(u);w[3]?hit(0,k,pu,rest):hit(k,0,pu,rest)}}}else if(au>.27-br){const pu=au-(.27-br),k=-Math.sign(u);w[3]?hit(0,k,pu,rest):hit(k,0,pu,rest)}
        if(millShut(w,T)&&Math.abs(a)<.06+br){const k=Math.sign(a)||1;w[3]?hit(k,0,.06+br-Math.abs(a),.7,0,0,'mill'):hit(0,k,.06+br-Math.abs(a),.7,0,0,'mill')}}}
    for(const s of H.spins){const A=spinA(s,T),cx=Math.cos(A),cz=Math.sin(A),dx=x-s[0],dz=z-s[1];if(y<s[2]+.45){const u=Math.max(-.92,Math.min(.92,dx*cx+dz*cz)),px=dx-u*cx,pz=dz-u*cz,d=Math.hypot(px,pz),R=br+.065;if(d<R){const om=1.7*s[3];hit(px/(d||1),pz/(d||1),R-d,.6,-cz*u*om,cx*u*om,'mill')}const d0=Math.hypot(dx,dz),R0=br+.13;if(d0<R0)hit(dx/(d0||1),dz/(d0||1),R0-d0,.6)}}
    for(const s of H.slides){const p=slideP(s,T),vp=Math.cos((T+s[4])*1.5)*1.5*.95,bx=s[0]+(s[3]?0:p),bz=s[1]+(s[3]?p:0),hx=s[3]?.15:.36,hz=s[3]?.36:.15,dx=x-bx,dz=z-bz;if(y<s[2]+.5&&Math.abs(dx)<hx+br&&Math.abs(dz)<hz+br){const ax=hx+br-Math.abs(dx),az=hz+br-Math.abs(dz);ax<az?hit(Math.sign(dx)||1,0,ax,.6,s[3]?0:vp,0,'mill'):hit(0,Math.sign(dz)||1,az,.6,0,s[3]?vp:0,'mill')}}
    if(!air)for(const L of H.loops){if(Math.abs(x-L[0])<.46&&(z-L[1])*(z-vz*DT-L[1])<=0&&Math.abs(vz)>.6){const d=Math.sign(vz);loop={x:L[0]-.16,sh:.32,z:L[1],h:L[2],r:.62,a:.001,w:Math.abs(vz)/.62,d};ev.push([t,'loop']);break}}
    if(loop)continue;
    if(H.pin&&!air&&t>=pinCool&&Math.hypot(x-H.pin[0],z-H.pin[1])<.24){ev.push([t,'pipe']);const s=Math.max(2.1,Math.hypot(vx,vz)*.85),b=RAMP[H.q];x=H.pout[0]+b[0]*.1;z=H.pout[1]+b[1]*.1;vx=b[0]*s;vz=b[1]*s;ground(H,x,z,G);y=G.h+br;pinCool=t+1;path.push(NaN,0,0);for(let i=0;i<14;i++)path.push(x,y,z);n+=Math.round(S0)*15;n-=n%Math.round(S0);continue}
    H.coins.forEach((c,i)=>{if(!got.has('c'+i)&&Math.hypot(x-c[0],z-c[1])<.3&&y<c[2]+.7){got.add('c'+i);ev.push([t,'coin',i])}});H.boxes.forEach((c,i)=>{if(!got.has('b'+i)&&Math.hypot(x-c[0],z-c[1])<.34&&y<c[2]+.8){got.add('b'+i);ev.push([t,'box',i])}});
    const cx=H.cup[0]-x,cz=H.cup[1]-z,cd=Math.hypot(cx,cz);sp=Math.hypot(vx,vz);
    if(fx.magnet&&cd<2.4&&!air&&cd>.02){const k=9*(1-cd/2.4)+1.5;vx+=cx/cd*k*DT;vz+=cz/cd*k*DT;vx*=1-1.1*DT;vz*=1-1.1*DT}
    if(!air&&cd<hr&&Math.abs(y-br-H.cup[2])<.08){const lim=fx.magnet?6:3.5*(hr/HR);if(sp<lim*(1-.45*cd/hr)||cd<.05&&sp<lim*1.15){result='in';ev.push([t,'in']);path.push(x,y,z,H.cup[0],H.cup[2]+.02,H.cup[1],H.cup[0],H.cup[2]-.12,H.cup[1]);break}else{/* catches the lip */vx+=cx/(cd||1)*4*DT;vz+=cz/(cd||1)*4*DT;if(!lipd){ev.push([t,'lip'])}lipd=true}}
    if(!air&&sp<.07&&Math.hypot(G.gx,G.gz)<.05){still+=DT;if(still>.12)break}else still=0}
  if(result==='stop'){path.push(x,y,z)}
  return{path,ev,result,x,z,y,t:n*DT,got:[...got]};var lipd}
const cl0=v=>Math.max(0,Math.min(1,v));
/* the computer's brain: try lots of shots, keep the best */
function think(H,x,z,T,fx,rnd,tries=150){let best=null;const here=H.geo(x,z);const tryIt=(a,p,w=0)=>{const r=shoot(H,x,z,a,p,T,{...fx,max:9});let s=r.result==='in'?-3:r.result==='stop'?H.geo(r.x,r.z)+(H.C(Math.floor(r.x),Math.floor(r.z))==='s'?.7:0):here+4;s-=r.ev.filter(e=>e[1]==='box').length*.35+r.ev.filter(e=>e[1]==='coin').length*.12;if(!best||s<best.s)best={s,a,p,r}};
  const da=Math.atan2(H.cup[0]-x,-(H.cup[1]-z));for(const p of[.15,.3,.5,.75,1])tryIt(da,p);for(let i=0;i<tries;i++){const p=.08+.92*rnd();tryIt(rnd()*6.2832,p)}for(let k=0;k<tries*.5;k++)tryIt(best.a+(rnd()-.5)*.25,cl0(best.p+(rnd()-.5)*.2));return best}
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
