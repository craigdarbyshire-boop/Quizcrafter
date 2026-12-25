/* ---------- Barmy Battles 2: the rules and the physics. Only + - * / and square roots, so every phone works out exactly the same battle ---------- */
const GN=161,GS=48,CELL=GS/(GN-1),HALF=GS/2,DT=1/60,GAP=1.5,PI=3.141592653589793,TAU2=PI*2,sq=Math.sqrt,Q=20;
const sn0=x=>{if(x>PI/2)x=PI-x;const q=x*x;return x*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110)))))},sn=a=>{a-=Math.floor(a/TAU2)*TAU2;return a>PI?-sn0(a-PI):sn0(a)},cs=a=>sn(a+PI/2);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hyp=(x,y,z=0)=>sq(x*x+y*y+z*z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* angles travel as eighths of a degree */
const yw=a=>a*PI/1440,A8=r=>((Math.round(r*1440/PI)%2880)+2880)%2880,E8=r=>Math.round(cl(r,-1.2,1.45)*1440/PI);

/* a: how many you start with (-1 endless). m: gun = where you point, lob = hold for power, roll, hit, self, drop, hop */
const WEP=[
 {k:'spud',n:'Spud gun',d:'Hits where you point. Good at any range.',a:-1,m:'gun',v:46,g:.18},
 {k:'pie',n:'Pork pie',d:'Lob it. Goes off on impact.',a:-1,m:'lob',v:[4,20]},
 {k:'boot',n:'Big boot',d:'Kicks anyone right in front of you.',a:-1,m:'hit'},
 {k:'rocket',n:'Rhubarb rocket',d:'Fast, straight and nasty.',a:2,m:'lob',v:[13,34],g:.5},
 {k:'peas',n:'Pea shooter',d:'A burst of nine mushy peas. Best up close.',a:3,m:'gun',v:32,g:.35},
 {k:'cheese',n:'Cheese wheel',d:'Bounces and rolls for three seconds, then a big bang.',a:2,m:'lob',v:[3,18]},
 {k:'goose',n:'Angry goose',d:'Lands, then chases the nearest enemy.',a:1,m:'lob',v:[3,17]},
 {k:'sprout',n:'Sprout bomb',d:'Splits into six on the way down.',a:2,m:'lob',v:[4,20]},
 {k:'van',n:'Runaway caravan',d:'Flattens everything in its path.',a:1,m:'roll',v:[7,15]},
 {k:'chips',n:'Bag of chips',d:'Throw it. The seagulls will do the rest.',a:1,m:'lob',v:[4,21]},
 {k:'piano',n:'Grand piano',d:'Throw the sheet music. Stand well back.',a:0,m:'lob',v:[4,21]},
 {k:'hoover',n:'Giant hoover',d:'Sucks everyone in, then pops.',a:1,m:'lob',v:[3,18]},
 {k:'hop',n:'Space hopper',d:'Bounce across the map and land with a thump.',a:2,m:'hop',v:[4,19]},
 {k:'mine',n:'Jam trap',d:'Leave it behind you. Goes off when someone steps on it.',a:2,m:'drop'},
 {k:'tea',n:'Nice cup of tea',d:'Puts 40 health back into you, or a mate in front of you.',a:2,m:'self'},
 {k:'brolly',n:'Brolly',d:'Shots bounce off you until your next go.',a:1,m:'self'},
 {k:'cannon',n:'Ice cream cannon',d:'Only from the van. Three scoops of trouble.',a:-1,m:'lob',v:[10,30],g:.6}];
const SPUD=0,PIE=1,BOOT=2,ROCKET=3,PEAS=4,CHEESE=5,GOOSE=6,SPROUT=7,VAN=8,CHIPS=9,PIANO=10,HOOVER=11,HOP=12,MINE=13,TEA=14,BROLLY=15,CANNON=16;
const ROLES=[{n:'Sergeant',d:'Good at everything',hp:110,w:1},{n:'Sharpshooter',d:'Spud gun does half as much damage again',hp:90,w:1.1},{n:'Heavy',d:'Tough, slow, throws a third further harm',hp:140,w:.75},{n:'Medic',d:'Endless tea, quick on their feet',hp:95,w:1.3}];
const MAPS=[{n:'Nettle Green',d:'Cottages, hay bales and dry stone walls',g:12,ice:1,b:.3},{n:'Trench Foot',d:'Mud, sandbags and bunkers at dusk',g:12,ice:1,b:.22},{n:'Treacle Bay',d:'Beach huts and palm trees',g:12,ice:1,b:.32},{n:'Frosty Bottom',d:'Slippery. Watch the edges',g:12,ice:.22,b:.3},{n:'Cake Island',d:'Three tiers of springy sponge',g:12,ice:1,b:.62},{n:'Cheese Moon',d:'Hardly any gravity',g:5.6,ice:1,b:.4}];
const TEAMN=[0,0,4,3,2],WALK={turn:13,all:7},VANW=26;
/* solid things: b = box (width, height, depth), c = round (radius, height). ry = how far a pitched roof rises above the walls */
const OBJ={house:{s:'b',w:4.2,h:2.3,d:3.2,ry:1.5,hp:110},bunker:{s:'b',w:3.4,h:1.35,d:2.8,hp:190},wall:{s:'b',w:2.4,h:.85,d:.45,hp:38},hut:{s:'b',w:1.7,h:1.9,d:1.7,ry:.8,hp:45},box:{s:'b',w:1,h:1,d:1,hp:16},tree:{s:'c',r:.26,h:3.4,hp:26},rock:{s:'c',r:.85,h:.95,hp:120},barrel:{s:'c',r:.36,h:.9,hp:6},bale:{s:'c',r:.62,h:.95,hp:22}};

/* ---------- the battlefields ---------- */
function noise(r){const n=24,g=new Float64Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();return(x,z)=>{x+=n*8;z+=n*8;const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>g[(j%n)*n+i%n];return lp(lp(q(a,b),q(a+1,b),u),lp(q(a,b+1),q(a+1,b+1),u),v)}}
function genMap(map,seed){const r=rng(seed^0x51ab),N=noise(r),h=new Float32Array(GN*GN),ox=r()*20,oz=r()*20,R0=18.2,pk=[...Array(5)].map(()=>{const a=r()*TAU2,d=3+r()*9;return[cs(a)*d,sn(a)*d,1.8+r()*2.4,3+r()*3]}),st=.9+r()*.3,tr=[...Array(3)].map(()=>{const a=r()*PI,b=(r()-.5)*14;return[cs(a),sn(a),b,r()*6]});
 for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=i*CELL-HALF,z=j*CELL-HALF,d=hyp(x,z)+(N(x*.16+ox,z*.16+oz)-.5)*7*(map===4?.35:1),e=R0-d,n=N(x*.2+oz,z*.2+ox),n2=N(x*.75+ox,z*.75+oz);let y;
  if(map===0||map===2){y=lp(-2.6,.75,sst(-3,1.8,e))+sst(.5,7,e)*(.45+n*(map===0?2.8:2.2))+(n2-.5)*.32*sst(0,3,e);for(const p of pk){const q=hyp(x-p[0],z-p[1])/p[3];if(q<1)y+=p[2]*.85*sst(0,1,1-q)*sst(0,4,e)}}
  else if(map===1){y=lp(-2.6,1.25,sst(-2,1.4,e))+sst(.5,5,e)*(.5+n*1.7)+(n2-.5)*.5*sst(0,3,e);for(const t of tr){const u=x*t[0]+z*t[1]-t[2]+(N(x*.35+t[3],z*.35)-.5)*3.4,v=u<0?-u:u;if(v<1.15)y-=1.05*sst(1.15,.7,v)*sst(1.5,3.5,e);else if(v<1.9)y+=.28*sst(1.9,1.4,v)*sst(1.5,3.5,e)}for(let c=0;c<5;c++){const p=pk[c],q=hyp(x-p[1],z+p[0])/(p[3]*.42);if(q<1)y-=.75*(1-q*q)*sst(0,3,e)}}
  else if(map===3){y=lp(-2.8,.95,sst(-1.2,.4,e))+sst(1,7,e)*n*2.8+(n2-.5)*.25;for(const p of pk){const q=hyp(x-p[0],z-p[1])/p[3];if(q<1)y+=p[2]*1.35*(1-q)*sst(0,4,e)}}
  else if(map===4){const w=.17;y=-2.6+3.8*sst(-w,w,e)+1.75*st*sst(-w,w,e-5.4-(n-.5)*2)+1.75*st*sst(-w,w,e-11-(n-.5)*2)+(n2-.5)*.16*sst(0,1,e);const f=x*cs(ox)+z*sn(ox),g=x*-sn(ox)+z*cs(ox);if(g<1.5&&g>-1.5&&f>0){const R=lp(4.7,1.2,sst(2,17,f)),k=sst(1.5,1.1,g<0?-g:g);if(e>.3)y=lp(y,Math.min(y+1.2,R),k)}}
  else{y=lp(-3,1.6,sst(-.9,.7,e))+sst(.5,6,e)*n*2.8+(n2-.5)*.25;for(let c=0;c<5;c++){const p=pk[c],q=hyp(x-p[0]*1.2,z-p[1]*1.2)/(p[3]*.7);if(q<1)y-=1.7*(1-q*q)*sst(0,2,e);else if(q<1.35)y+=.6*(1-(q-1)/.35)*sst(0,2,e)}}
  h[j*GN+i]=y}
 /* buildings first, with the ground levelled under them, then the smaller stuff */
 const W={h},obj=[],free=(x,z,R)=>obj.every(o=>{const t=OBJ[o.k];return hyp(o.x-x,o.z-z)>R+(t.s==='c'?t.r:hyp(t.w,t.d)/2)});
 const LIST=[[['house',4],['wall',13],['bale',8],['tree',11],['barrel',5],['box',4]],[['bunker',4],['wall',17],['box',7],['barrel',8],['tree',7],['rock',2]],[['hut',7],['tree',11],['barrel',7],['box',6],['rock',5],['wall',4]],[['house',3],['tree',15],['rock',5],['barrel',5],['wall',8],['box',4]],[['wall',9],['tree',9],['barrel',6],['box',8],['hut',3]],[['rock',9],['tree',7],['barrel',6],['wall',7],['bunker',2],['box',5]]][map];
 for(const[k,n]of LIST){const t=OBJ[k],R=t.s==='c'?t.r:hyp(t.w,t.d)/2;let c=0,ax=0,az=0,ar=0,run=0;for(let q=0;q<700&&c<n;q++){let x,z,ry;if(k==='wall'&&run>0){x=ax+cs(ar)*2.5;z=az-sn(ar)*2.5;ry=ar;run--}else{x=(r()-.5)*33;z=(r()-.5)*33;ry=Math.floor(r()*16)*PI/8;if(k==='wall')run=1+Math.floor(r()*3)}
   if(hyp(x,z)>15.2||!free(x,z,R+(k==='wall'?-.25:t.w>3?1.6:.5))){if(k==='wall')run=0;continue}const y=H(W,x,z);if(y<.75||nrm(W,x,z)[1]<(t.w>3?.88:.84)){if(k==='wall')run=0;continue}
   if(t.s==='b'&&t.w>1.5){let ok=true;for(let i=0;i<8&&ok;i++){const a=i*PI/4;if(H(W,x+cs(a)*R,z+sn(a)*R)<.5)ok=false}if(!ok){run=0;continue}if(t.w>2.6||k==='hut')flat(W,x,y,z,R+.25,R+1.5)}
   ax=x;az=z;ar=ry;obj.push({id:obj.length,k,x,y:k==='wall'?Math.min(y,H(W,x+cs(ry)*1.1,z-sn(ry)*1.1),H(W,x-cs(ry)*1.1,z+sn(ry)*1.1)):H(W,x,z),z,r:ry,hp:t.hp,v:Math.floor(r()*1000)});c++}}
 return{h,obj}}
function flat(W,x,y,z,r0,r1){for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const d=hyp(i*CELL-HALF-x,j*CELL-HALF-z);if(d<r1){const k=j*GN+i;W.h[k]=lp(W.h[k],y,1-sst(r0,r1,d))}}}
function H(W,x,z){let u=(x+HALF)/CELL,v=(z+HALF)/CELL;if(!(u>=0&&v>=0&&u<GN-1&&v<GN-1))return-3;const i=u|0,j=v|0,k=j*GN+i,h=W.h;u-=i;v-=j;return lp(lp(h[k],h[k+1],u),lp(h[k+GN],h[k+GN+1],u),v)}
function nrm(W,x,z){const e=.3,a=H(W,x-e,z)-H(W,x+e,z),b=H(W,x,z-e)-H(W,x,z+e),l=hyp(a,2*e,b);return[a/l,2*e/l,b/l]}
function crater(W,x,y,z,r){const i0=Math.max(0,Math.floor((x-r+HALF)/CELL)),i1=Math.min(GN-1,Math.ceil((x+r+HALF)/CELL)),j0=Math.max(0,Math.floor((z-r+HALF)/CELL)),j1=Math.min(GN-1,Math.ceil((z+r+HALF)/CELL));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=i*CELL-HALF-x,dz=j*CELL-HALF-z,q=r*r-dx*dx-dz*dz;if(q<=0)continue;const k=j*GN+i,y0=y-sq(q)*.8;if(W.h[k]>y0)W.h[k]=Math.max(-2.6,y0)}}

/* ---------- solid things ---------- */
/* where a point is, seen from the object: along, up, across */
const loc=(o,x,z)=>{const c=cs(o.r),s=sn(o.r),dx=x-o.x,dz=z-o.z;return[dx*c-dz*s,dx*s+dz*c]};
const topOf=(o,t,l)=>o.y+t.h+(t.ry?t.ry*(1-Math.min(1,(l[1]<0?-l[1]:l[1])/(t.d/2))):0);
/* the first solid thing a ball of size r is touching: [object, nx, ny, nz, depth] */
function solid(W,x,y,z,r){for(const o of W.obj){if(o.dead)continue;const t=OBJ[o.k],R=t.s==='c'?t.r:t.R??=hyp(t.w,t.d)/2,dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz>(R+r)*(R+r)||y-r>o.y+t.h+(t.ry||0)||y+r<o.y-1)continue;
  if(t.s==='c'){const d=hyp(dx,dz),side=t.r+r-d,up=o.y+t.h+r-y;if(side<=0||up<=0)continue;if(up<side&&up<.6)return[o,0,1,0,up];return d>.001?[o,dx/d,0,dz/d,side]:[o,0,1,0,up]}
  const l=loc(o,x,z),ax=l[0]<0?-l[0]:l[0],az=l[1]<0?-l[1]:l[1],px=t.w/2+r-ax,pz=t.d/2+r-az,up=topOf(o,t,l)+r-y;if(px<=0||pz<=0||up<=0)continue;
  if(up<px&&up<pz&&up<.7)return[o,0,1,0,up];const c=cs(o.r),s=sn(o.r);let nx=0,nz=0;if(px<pz)nx=l[0]<0?-1:1;else nz=l[1]<0?-1:1;return[o,nx*c+nz*s,0,-nx*s+nz*c,Math.min(px,pz)]}return null}
/* the floor under your feet, which might be a roof */
function floorAt(W,x,z,y){let f=H(W,x,z);for(const o of W.obj){if(o.dead)continue;const t=OBJ[o.k],R=t.s==='c'?t.r:t.R??=hyp(t.w,t.d)/2,dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz>R*R)continue;let T;if(t.s==='c')T=o.y+t.h;else{const l=loc(o,x,z);if((l[0]<0?-l[0]:l[0])>t.w/2||(l[1]<0?-l[1]:l[1])>t.d/2)continue;T=topOf(o,t,l)}if(T>f&&y>=T-.38)f=T}return f}

/* ---------- a new battle ---------- */
function newWorld(o){const r=rng(o.seed),g=genMap(o.map,o.seed),W={map:o.map,seed:o.seed,mode:o.mode||'turn',n:0,sea:0,h:g.h,obj:g.obj,men:[],ammo:{},crates:[],mines:[],teams:o.teams.slice(),cid:0,cyc:0,cur:o.teams[0],rot:{},late:o.late||(o.mode==='all'?8:9),van:null};const T=o.teams.length,all=[];
 for(let q=0;q<2600;q++){const x=(r()-.5)*34,z=(r()-.5)*34,y=H(W,x,z);if(hyp(x,z)<14.5&&y>.6&&nrm(W,x,z)[1]>.84&&!solid(W,x,y+.5,z,.55))all.push([x,y,z])}
 const a0=r()*TAU2,use=[];o.teams.forEach((p,k)=>{const a=a0+k*TAU2/T,cx=cs(a)*9.5,cz=sn(a)*9.5,n=o.size?.[p]||TEAMN[T];W.rot[p]=0;for(let i=0;i<n;i++){let b=null,bd=1e9;for(const q of all){let d=hyp(q[0]-cx,q[2]-cz)*(1+r()*.5);for(const u of use)if(hyp(q[0]-u[0],q[2]-u[2])<1.7)d+=40;if(d<bd){bd=d;b=q}}use.push(b);const rl=ROLES[i%4],hp=Math.round(rl.hp*(o.hp?.[p]||1));W.men.push({id:W.men.length,p,i,rl:i%4,x:b[0],y:b[1],z:b[2],vx:0,vy:0,vz:0,hp,mx:hp,out:0,st:0,br:0,v:0,a:A8(Math.atan2(-b[2],-b[0]))})}
  W.ammo[p]=WEP.map(w=>w.a);if(o.kit?.[p])for(const w in o.kit[p])W.ammo[p][w]=o.kit[p][w]});
 let v=null,bd=1e9;for(const q of all){const d=hyp(q[0],q[2])+(solid(W,q[0],q[1]+.6,q[2],1.5)?50:0);if(d<bd&&use.every(u=>hyp(u[0]-q[0],u[2]-q[2])>2)){bd=d;v=q}}if(v)W.van={x:v[0],y:v[1],z:v[2],a:A8(a0+1.2),hp:110,rider:-1,dead:0};
 for(let i=0;i<2;i++)drop(W,r);return W}
function drop(W,r){for(let q=0;q<80;q++){const x=(r()-.5)*29,z=(r()-.5)*29,y=H(W,x,z);if(y<W.sea+.5||nrm(W,x,z)[1]<.8||solid(W,x,y+.4,z,.6)||W.men.some(m=>!m.out&&hyp(m.x-x,m.z-z)<1.6)||W.crates.some(c=>hyp(c.x-x,c.z-z)<2))continue;const u=r(),k=u<.32?-1:u<.46?PIANO:[ROCKET,PEAS,CHEESE,GOOSE,SPROUT,VAN,CHIPS,HOOVER,HOP,MINE,BROLLY][Math.floor(r()*11)],c={id:W.cid++,x,y,z,k};W.crates.push(c);return c}return null}
const clone=W=>({...W,h:new Float32Array(W.h),obj:W.obj.map(o=>({...o})),men:W.men.map(m=>({...m})),crates:W.crates.map(c=>({...c})),mines:W.mines.map(c=>({...c})),van:W.van&&{...W.van},rot:{...W.rot},ammo:Object.fromEntries(Object.entries(W.ammo).map(([k,v])=>[k,v.slice()]))});
const alive=(W,p)=>W.men.filter(m=>!m.out&&(p===undefined||m.p===p)),teamsUp=W=>W.teams.filter(p=>W.men.some(m=>m.p===p&&!m.out));
/* whose go is it, and which of their squad */
const turnOf=W=>W.cur,nextMan=(W,p)=>{const l=alive(W,p);return l.find(m=>m.i>=W.rot[p])||l[0]};
const canUse=(W,m,w)=>w===CANNON?!!m.v:m.v?false:w===TEA&&m.rl===3?true:W.ammo[m.p][w]!==0;
const reach=(W,m)=>m.v?VANW:WALK[W.mode]*ROLES[m.rl].w;

/* one small step on foot, sliding along walls. Returns how far you got */
function stride(W,m,dx,dz,rad=.34){let nx=m.x+dx,nz=m.z+dz;const s=solid(W,nx,m.y+.55,nz,rad);if(s&&s[2]===0){nx+=s[1]*s[4];nz+=s[3]*s[4];const s2=solid(W,nx,m.y+.55,nz,rad-.03);if(s2&&s2[2]===0)return 0}
 const f=floorAt(W,nx,nz,m.y),L=hyp(nx-m.x,nz-m.z);if(L<1e-5)return 0;const up=f-m.y;if(up>L*2.1+.015){const e=.12,gx=floorAt(W,m.x+e,m.z,m.y)-floorAt(W,m.x-e,m.z,m.y),gz=floorAt(W,m.x,m.z+e,m.y)-floorAt(W,m.x,m.z-e,m.y),g=hyp(gx,gz);if(g<.01)return 0;const k=(dx*-gz+dz*gx)/(g*g),sx=-gz*k*.7,sz=gx*k*.7,ff=floorAt(W,m.x+sx,m.z+sz,m.y),l2=hyp(sx,sz);if(l2<1e-5||ff-m.y>l2*2.1+.015||ff<W.sea+.1||solid(W,m.x+sx,m.y+.55,m.z+sz,rad-.03)?.[2]===0)return 0;m.x+=sx;m.z+=sz;m.y=Math.max(ff,m.y-(m.air?0:.12));return l2}
 if(H(W,nx,nz)<W.sea+.1&&f<W.sea+.1)return 0;m.x=nx;m.z=nz;if(!m.air)m.y=up<-.35?m.y:f;return L}
/* walking for the computer players: head for a spot, give up at walls and drops */
function hike(W,m,tx,tz,max){const g={x:m.x,y:m.y,z:m.z},P=[];let L=0,st=0;for(let i=0;i<900&&L<max;i++){const dx=tx-g.x,dz=tz-g.z,d=hyp(dx,dz);if(d<.12)break;const s=Math.min(d,.09),y0=g.y,q={...g},l=stride(W,q,dx/d*s,dz/d*s);if(l<.02){if(++st>4)break;continue}const f=floorAt(W,q.x,q.z,q.y);if(y0-f>.6)break;q.y=f;Object.assign(g,q);L+=l;if(i%6===0)P.push(Math.round(g.x*Q),Math.round(g.y*Q),Math.round(g.z*Q))}P.push(Math.round(g.x*Q),Math.round(g.y*Q),Math.round(g.z*Q));return{x:g.x,y:g.y,z:g.z,t:P,L}}

/* an order: who, where they ended up (and how they got there), which weapon, which way, how high, how hard, in the van or not */
const isI=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const okOrder=o=>o===null||(!!o&&isI(o.m,0,3)&&isI(o.x,-600,600)&&isI(o.y,-100,900)&&isI(o.z,-600,600)&&isI(o.w,-1,WEP.length-1)&&isI(o.a,0,2879)&&isI(o.e,-700,700)&&isI(o.p,0,100)&&isI(o.v,0,1)&&(o.t===undefined||Array.isArray(o.t)&&o.t.length%3===0&&o.t.length<=480&&o.t.every(v=>isI(v,-900,900)))&&(o.c===undefined||Array.isArray(o.c)&&o.c.length<9&&o.c.every(v=>isI(v,0,9999)))&&(o.q===undefined||Array.isArray(o.q)&&o.q.length===4&&o.q.every(v=>isI(v,-900,2879))));
const gk=W=>sq(MAPS[W.map].g/12),spd=(w,p)=>Array.isArray(WEP[w].v)?lp(WEP[w].v[0],WEP[w].v[1],p/100):WEP[w].v;
const grav=(W,w)=>MAPS[W.map].g*(WEP[w].g||1);
function launch(W,m,o){const a=yw(o.a),e=yw(o.e),v=spd(o.w,o.p)*gk(W),c=cs(e),s=sn(e),R=m.v?.95:.5,y0=m.v?1.55:o.w===SPUD||o.w===PEAS?.95:.78;return{x:m.x+cs(a)*c*R,y:m.y+y0+s*R*.6,z:m.z+sn(a)*c*R,vx:cs(a)*c*v,vy:s*v,vz:sn(a)*c*v}}
/* the dotted line */
function arc(W,m,o,secs=6){const q=launch(W,m,o),g=grav(W,o.w),P=[[q.x,q.y,q.z]];for(let i=1;i<secs*60;i++){q.vy-=g*DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.z+=q.vz*DT;const h=Math.max(H(W,q.x,q.z),W.sea);if(q.y<h){P.push([q.x,h,q.z]);P.hit=1;break}if(i%3===0){P.push([q.x,q.y,q.z]);if(solid(W,q.x,q.y,q.z,.08)){P.hit=1;break}}}return P}

/* would this gun shot really reach them? */
function clearShot(W,m,o,t){const q=launch(W,m,o),g=grav(W,o.w);for(let i=0;i<150;i++){for(let s=0;s<3;s++){q.vy-=g*DT/3;q.x+=q.vx*DT/3;q.y+=q.vy*DT/3;q.z+=q.vz*DT/3;const dx=t.x-q.x,dz=t.z-q.z,dy=cl(q.y-t.y,.35,t.v?1.2:.85)+t.y-q.y;if(hyp(dx,dy,dz)<.5+(t.v?1:0))return true;if(q.y<H(W,q.x,q.z)||solid(W,q.x,q.y,q.z,.05))return false}}return false}

/* ---------- playing out one go (or one round, when everyone goes at once) ---------- */
/* reach, damage, shove, size of hole */
const KN=.5,BANG={pie:[2.6,42,9,1.5],rocket:[2.9,50,10,1.7],cheese:[3.3,56,10.5,2],goose:[2.7,44,9,1.5],bit:[1.7,17,5,.9],van:[2.8,32,9,1.5],gull:[1.8,19,5.5,1],hop:[2,18,7,0],hoover:[2.4,20,8.5,1.1],piano:[3.8,66,11.5,2.6],barrel:[3,38,10,1.6],mine:[2.2,40,9.5,1.2],cannon:[2.8,46,10,1.6],ride:[3,30,9,1.5]};
function simRound(W,orders,rec){const G=MAPS[W.map].g,ICE=MAPS[W.map].ice,BN=MAPS[W.map].b,rnd=rng(W.seed*31+W.n*7919+5),ev=[],fr=[],P=[],TM=W.mode==='turn';let t=0,pid=0;const E=(e,o={})=>ev.push({t:+t.toFixed(3),e,...o}),up=W.men.filter(m=>!m.out);W.n++;
 for(const m of up){m.st=0;m.hop=0;m.vx=m.vy=m.vz=0;m.by=-1;m.sl=0;m.path=null;m.last=0;if(!TM||orders[m.p]!==undefined)m.br=0}
 const acts=[];let T0=0;for(const p of W.teams){const o=orders[p];if(!o||!okOrder(o))continue;const m=up.find(q=>q.p===p&&q.i===o.m);if(!m)continue;
  if(o.t){m.path=o.t;m.pl=cl(o.t.length/3*.115,.3,5.5);m.st=1;m.sx=m.x;m.sy=m.y;m.sz=m.z;T0=Math.max(T0,m.pl+.55)}else land(m,o);
  if(W.rot[p]!==undefined)W.rot[p]=m.i+1>=W.men.filter(q=>q.p===p).length?0:m.i+1;
  acts.push({m,o})}
 /* arriving: exact spot, crates on the way, in or out of the van */
 function land(m,o){m.x=o.x/Q;m.z=o.z/Q;m.y=Math.max(o.y/Q,floorAt(W,m.x,m.z,o.y/Q));m.a=o.a;m.st=0;for(const id of o.c||[]){const c=W.crates.find(c=>c.id===id&&!c.gone);if(c)take(c,m)}const V=W.van;if(V&&!V.dead){if(o.q&&(V.rider===m.id||V.rider<0)){V.x=o.q[0]/Q;V.y=o.q[1]/Q;V.z=o.q[2]/Q;V.a=o.q[3]}if(o.v&&V.rider<0&&!m.v&&hyp(V.x-m.x,V.z-m.z)<3){V.rider=m.id;m.v=1;E('ride',{m:m.id,on:1})}else if(!o.v&&m.v){V.rider=-1;m.v=0;E('ride',{m:m.id,on:0})}if(m.v){V.x=m.x;V.y=m.y;V.z=m.z;V.a=o.q?V.a:o.a}}if(H(W,m.x,m.z)<W.sea-.2&&m.y<W.sea){m.st=2}if(o.w<0&&o.f){m.st=2}for(const q of W.mines)if(!q.gone&&hyp(q.x-m.x,q.y-m.y,q.z-m.z)<.95){q.gone=1;boom('mine',q.x,q.y+.15,q.z,W.men[q.o])}}
 let cur=-1;
 function smash(o,d){if(o.dead)return;o.hp-=d;if(o.hp>0)return;o.dead=1;E('break',{o:o.id,k:o.k,x:o.x,y:o.y,z:o.z});if(o.k==='barrel')P.push({id:pid++,k:'fuse',t:0,wait:.12,x:o.x,y:o.y+.4,z:o.z,vx:0,vy:0,vz:0,own:null,dead:0,ac:cur})}
 function boom(k,x,y,z,own,ac=-1,mul=1){const[R,d0,k0,cr]=BANG[k],kn=k0*KN,dm=d0*mul;E('boom',{k,x,y,z,r:R,c:cr,ac});if(cr&&y-H(W,x,z)<cr)crater(W,x,y,z,cr);
  for(const o of W.obj)if(!o.dead){const O=OBJ[o.k],d=hyp(o.x-x,Math.max(0,Math.max(o.y-y,y-o.y-O.h)),o.z-z)-(O.s==='c'?O.r:Math.min(O.w,O.d)/2);if(d<R){smash(o,dm*1.15*(1-Math.max(0,d)/R*.75))}}
  settle();
  const V=W.van;if(V&&!V.dead&&V.rider<0){const d=hyp(V.x-x,V.y+.6-y,V.z-z)-.7;if(d<R){V.hp-=dm*(1-Math.max(0,d)/R);if(V.hp<=0)blow(own)}}
  for(const m of up){if(m.out||(k==='hop'&&m===own))continue;const dx=m.x-x,dy=m.y+.55-y,dz=m.z-z,d=hyp(dx,dy,dz);if(d>R+.35)continue;
   /* walls and hills give you some cover */
   let f=cl(1-(d-.55)/R),cov=1;if(d>.9)for(const q of[.35,.6]){const u=x+dx*q,v=y+dy*q+.15,w=z+dz*q;if(solid(W,u,v,w,.02)||H(W,u,w)>v+.35){cov=.45;break}}let h=Math.round(dm*(.12+.88*f)*cov),kk=kn*(.4+.6*f)*cov;if(m.br){h=Math.round(h*.3);kk*=.25}hurt(m,h,own);if(m.v){m.vy=0;continue}const l=Math.max(.3,hyp(dx,dz)),q=Math.max(.35,d);m.vx+=dx/q*kk*(l<.31?.3:1);m.vz+=dz/q*kk*(l<.31?.3:1);m.vy+=Math.max(dy/q,0)*kk*.6+kk*.42;m.st=2;m.hop=0;m.path=null}
  for(const q of P){if(q.dead||q.k==='goose'&&!q.air||['gull','piano','fuse','spud','pea'].includes(q.k))continue;const dx=q.x-x,dy=q.y-y,dz=q.z-z,d=hyp(dx,dy,dz);if(d<R&&d>.05&&q.t>.05){const f=(1-d/R)*kn*.7;q.vx+=dx/d*f;q.vy+=(dy<0?-dy:dy)/d*f+f*.4;q.vz+=dz/d*f}}
  for(const c of W.mines)if(!c.gone&&hyp(c.x-x,c.y-y,c.z-z)<R*.8){c.gone=1;P.push({id:pid++,k:'fuse',mine:1,t:0,wait:.1,x:c.x,y:c.y+.1,z:c.z,vx:0,vy:0,vz:0,own:W.men[c.o],dead:0,ac:cur})}
  for(const c of W.crates)if(!c.gone&&hyp(c.x-x,c.y+.3-y,c.z-z)<R*.7){c.gone=1;E('crash',{c:c.id,x:c.x,y:c.y,z:c.z})}}
 function blow(own){const V=W.van;V.dead=1;if(V.rider>=0){const m=W.men[V.rider];m.v=0;V.rider=-1;if(!m.out){m.st=2;m.vy=5;m.vx=(rnd()-.5)*4;m.vz=(rnd()-.5)*4}}E('wreck',{x:V.x,y:V.y,z:V.z});boom('ride',V.x,V.y+.5,V.z,own)}
 /* things drop into holes dug underneath them */
 function settle(){for(const o of W.obj){if(o.dead)continue;const y=H(W,o.x,o.z);if(y<o.y-.05){const d=o.y-y;if(d>1.15||y<W.sea-.3)smash(o,999);else if(o.k!=='wall'||d>.3)o.y=y}}for(const c of W.crates)c.y=Math.min(c.y,H(W,c.x,c.z));for(const c of W.mines)c.y=Math.min(c.y,H(W,c.x,c.z));const V=W.van;if(V&&!V.dead&&V.rider<0){V.y=H(W,V.x,V.z);if(V.y<W.sea-.3){V.dead=1;E('plop',{x:V.x,z:V.z,big:1})}}}
 function hurt(m,d,own){if(d<=0||m.out)return;if(m.v){W.van.hp-=d;E('clang',{m:m.id,d});if(W.van.hp<=0)blow(own);return}m.hp-=d;E('hurt',{m:m.id,d,by:own?own.p:-1});if(own)m.by=own.p}
 function add(k,q,own,o={}){const p={id:pid++,k,t:0,own,dead:0,air:1,ac:cur,mul:own?.rl===2?1.2:1,...q,...o};P.push(p);return p}
 function fire(a){const{m,o}=a;cur=acts.indexOf(a);let w=o.w;if(w>=0&&!canUse(W,m,w))w=m.v?CANNON:PIE;if(w<0)return;const inf=w===TEA&&m.rl===3;if(m.out){if([BOOT,HOP,BROLLY,TEA,MINE].includes(w))return;E('last',{x:m.sx,y:m.sy,z:m.sz,p:m.p});m.x=m.sx;m.y=m.sy;m.z=m.sz}if(W.ammo[m.p][w]>0&&!inf)W.ammo[m.p][w]--;m.a=o.a;
  const A=yw(o.a),ca=cs(A),sa=sn(A),oo={...o,w};E('fire',{m:m.id,w,a:o.a,el:o.e,ac:cur,x:m.x,y:m.y,z:m.z});
  if(w===BROLLY){m.br=1;E('brolly',{m:m.id});return}
  if(w===TEA){let b=null,bd=2.2;for(const q of up)if(q!==m&&!q.out&&q.p===m.p){const dx=q.x-m.x,dz=q.z-m.z,d=hyp(dx,dz);if(d<bd&&(dx*ca+dz*sa)/Math.max(.01,d)>.5){bd=d;b=q}}b=b||m;const h=Math.min(40,b.mx+20-b.hp);b.hp+=Math.max(0,h);E('tea',{m:b.id,by:m.id,h:Math.max(0,h)});return}
  if(w===MINE){const x=m.x-ca*.75,z=m.z-sa*.75,q={id:W.cid++,x,y:H(W,x,z),z,o:m.id,p:m.p};W.mines.push(q);E('mine',{c:q.id,...q,id:undefined});return}
  if(w===BOOT){let hit=0;for(const q of up){if(q===m||q.out)continue;const dx=q.x-m.x,dz=q.z-m.z,d=hyp(dx,dz),f=(dx*ca+dz*sa)/Math.max(.01,d);if(d<2.1&&q.y-m.y<1.6&&m.y-q.y<1.6&&(f>.45||d<.5)){hit++;hurt(q,q.br?7:Math.round(24*(m.rl===2?1.2:1)),m);if(q.v)continue;const s=q.br?.35:1;q.vx+=ca*7.4*s;q.vz+=sa*7.4*s;q.vy+=4.8*s;q.st=2}}for(const b of W.obj)if(!b.dead&&hyp(b.x-m.x-ca,b.z-m.z-sa)<1.2)smash(b,22);for(const q of P)if(!q.dead&&hyp(q.x-m.x,q.y-m.y-.6,q.z-m.z)<1.8&&q.own!==m){q.vx=ca*11;q.vz=sa*11;q.vy=5}E('boot',{m:m.id,a:o.a,hit});return}
  if(w===HOP){const q=launch(W,m,oo);m.vx=q.vx;m.vz=q.vz;m.vy=Math.max(3,q.vy);m.y+=.05;m.st=2;m.hop=1;m.ha=cur;return}
  if(w===VAN){const v=spd(w,o.p);add('van',{x:m.x+ca*1.5,y:Math.max(H(W,m.x+ca*1.5,m.z+sa*1.5),m.y)+.35,z:m.z+sa*1.5,vx:ca*v,vy:1.5,vz:sa*v},m,{sp:v,ca,sa,hit:[]});return}
  if(w===PEAS){for(let i=0;i<9;i++){const q=launch(W,m,{...oo,a:o.a,e:o.e}),j=1.5;add('pea',{...q,vx:q.vx+(rnd()-.5)*j*2,vy:q.vy+(rnd()-.5)*j*1.6,vz:q.vz+(rnd()-.5)*j*2},m,{wait:i*.075,g:.35})}return}
  add(WEP[w].k,launch(W,m,oo),m,{g:WEP[w].g||1})}
 function take(c,m){c.gone=1;if(c.k<0){const h=Math.min(40,m.mx+50-m.hp);m.hp+=h;E('pick',{c:c.id,m:m.id,k:-1,h})}else{if(W.ammo[m.p][c.k]>=0)W.ammo[m.p][c.k]++;E('pick',{c:c.id,m:m.id,k:c.k})}}
 /* bounce off the ground or anything solid. Returns true if it touched something */
 function bounce(q,r,e,f0,slip){let hit=false;q.hitV=0;const refl=(nx,ny,nz)=>{const v=q.vx*nx+q.vy*ny+q.vz*nz;if(v<0){const k=(1+e)*v;q.vx-=k*nx;q.vy-=k*ny;q.vz-=k*nz;const f=1-f0*slip;q.vx*=f;q.vz*=f;q.hitV=Math.max(q.hitV,-v)}};
  const s=solid(W,q.x,q.y+(q===q.body?0:0),q.z,r);if(s){q.x+=s[1]*s[4];q.y+=s[2]*s[4];q.z+=s[3]*s[4];refl(s[1],s[2],s[3]);hit=true;if(q.hitV>4)smash(s[0],q.hitV*(s[0].k==='barrel'?1.2:1.6))}
  const h=H(W,q.x,q.z);if(q.y-r<=h){const n=nrm(W,q.x,q.z);q.y=h+r;refl(n[0],n[1],n[2]);hit=true}return hit}
 function men(){for(const m of up){if(m.out)continue;
   if(m.path){const k=cl(t/m.pl)*(m.path.length/3),i=Math.min(m.path.length/3-1,Math.floor(k)),f=Math.min(1,k-i),A=i?m.path.slice(i*3-3,i*3).map(v=>v/Q):[m.sx,m.sy,m.sz],B=m.path.slice(i*3,i*3+3).map(v=>v/Q);m.x=lp(A[0],B[0],f);m.y=Math.max(H(W,lp(A[0],B[0],f),lp(A[2],B[2],f)),lp(A[1],B[1],f));m.z=lp(A[2],B[2],f);for(const q of W.mines)if(!q.gone&&hyp(q.x-m.x,q.y-m.y,q.z-m.z)<.75){q.gone=1;m.path=null;boom('mine',q.x,q.y+.15,q.z,W.men[q.o]);break}if(m.path&&t>=m.pl){const a=acts.find(a=>a.m===m);m.path=null;land(m,a.o)}for(const c of W.crates)if(!c.gone&&hyp(c.x-m.x,c.y-m.y,c.z-m.z)<.95)take(c,m);if(m.path)continue}
   const h=floorAt(W,m.x,m.z,m.y);
   if(m.st<2){if(m.y-h>.1){m.st=2;m.vy=0}else{m.y=h;if(!m.v&&h===H(W,m.x,m.z)){const n=nrm(W,m.x,m.z);if(n[1]<(ICE<1?.8:.62)){m.vx+=n[0]*6*DT;m.vz+=n[2]*6*DT;m.st=2}}}}
   if(m.v){if(m.st===2){m.y=Math.max(h,m.y-7*DT);if(m.y<=h+.02)m.st=0}W.van.x=m.x;W.van.y=m.y;W.van.z=m.z}
   else if(m.st===2){m.vy-=G*DT;m.x+=m.vx*DT;m.y+=m.vy*DT;m.z+=m.vz*DT;m.y+=.3;const hit=bounce(m,.3,m.hop?.05:BN*.8,.3,ICE);m.y-=.3;if(hit){const v=m.hitV;if(m.hop&&v>0){m.hop=0;m.vx*=.25;m.vz*=.25;boom('hop',m.x,m.y+.1,m.z,m,m.ha)}else if(v>8&&!m.br){hurt(m,Math.round((v-8)*3.2),null);E('thud',{m:m.id,v})}else if(v>2.5)E('thud',{m:m.id,v});if(v<1.6){const f=1-(ICE<1?2:9)*DT;m.vx*=f;m.vz*=f;const s=hyp(m.vx,m.vz);m.sl+=DT;if((s<.55||m.sl>4)&&m.vy<.6){const n=nrm(W,m.x,m.z);if(n[1]>(ICE<1?.78:.6)||m.sl>4||m.y>H(W,m.x,m.z)+.2){m.st=0;m.vx=m.vy=m.vz=0}}}}}
   if(m.y<W.sea-.25&&H(W,m.x,m.z)<W.sea-.1){m.out=1;m.hp=0;m.y=W.sea;if(m.v){m.v=0;W.van.dead=1;W.van.rider=-1}E('splash',{m:m.id,x:m.x,z:m.z,by:m.by})}
   if(m.st===2){for(const c of W.crates)if(!c.gone&&!m.out&&hyp(c.x-m.x,c.y-m.y,c.z-m.z)<.95)take(c,m);for(const q of W.mines)if(!q.gone&&!m.out&&hyp(q.x-m.x,q.y-m.y,q.z-m.z)<.8){q.gone=1;boom('mine',q.x,q.y+.15,q.z,W.men[q.o])}}}
  for(let i=0;i<up.length;i++)for(let j=i+1;j<up.length;j++){const a=up[i],b=up[j];if(a.out||b.out||a.path||b.path)continue;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;if(dx>.8||dx<-.8||dz>.8||dz<-.8)continue;const d=hyp(dx,dy,dz);if(d>=.8||d<.001)continue;const v=(b.vx-a.vx)*dx/d+(b.vy-a.vy)*dy/d+(b.vz-a.vz)*dz/d,o=(.8-d)/2;if((a.st===2||b.st===2)&&v<-2){for(const[q,s]of[[a,1],[b,-1]])if(!q.v){q.vx+=s*v*.8*dx/d;q.vz+=s*v*.8*dz/d;if(q.st!==2){q.st=2;q.vy+=1.6}}E('bonk',{x:(a.x+b.x)/2,y:a.y+.7,z:(a.z+b.z)/2})}
    const l=hyp(dx,dz);if(l>.01)for(const[q,s]of[[a,-1],[b,1]]){if(q.v)continue;const nx=q.x+s*dx/l*o*.5,nz=q.z+s*dz/l*o*.5,hh=floorAt(W,nx,nz,q.y);if(solid(W,nx,q.y+.55,nz,.3)?.[2]===0)continue;if(q.st===2||(hh-q.y<.25&&q.y-hh<.25&&hh>W.sea+.05)){q.x=nx;q.z=nz;if(q.st!==2)q.y=hh}}}}
 /* did it hit somebody? Brollies send it back */
 function touch(q,r){for(const m of up){if(m.out||(m===q.own&&q.t<.35))continue;const dx=m.x-q.x,dz=m.z-q.z,c=m.v?1.05:0;let dy=cl(q.y-m.y,.35,m.v?1.2:.85)+m.y-q.y;const d=hyp(dx,dy,dz);if(d<r+c+(m.br?.45:0)){if(m.br){if(q.bm===m.id)continue;q.bm=m.id;const D=Math.max(.05,d),nx=-dx/D,ny=-dy/D+.35,nz=-dz/D,l=hyp(nx,ny,nz),v=(q.vx*nx+q.vy*ny+q.vz*nz)/l;if(v<0){q.vx-=1.75*v*nx/l;q.vy-=1.75*v*ny/l;q.vz-=1.75*v*nz/l}q.own=m;q.t=0;E('ping',{m:m.id});continue}return m}}return null}
 const wet=q=>q.y<W.sea&&H(W,q.x,q.z)<W.sea;
 function shots(){for(const q of P){if(q.dead)continue;if(q.wait>0){q.wait-=DT;continue}q.t+=DT;const k=q.k;if(q.x*q.x+q.z*q.z>4900||q.y<-6){q.dead=1;continue}
   if(k==='fuse'){q.dead=1;boom(q.mine?'mine':'barrel',q.x,q.y,q.z,q.own,q.ac);continue}
   for(const v of P)if(v.k==='hoover'&&v.on&&!v.dead&&v!==q&&!['gull','piano','spud','pea'].includes(k)){const dx=v.x-q.x,dy=v.y+.4-q.y,dz=v.z-q.z,d=hyp(dx,dy,dz);if(d<5&&d>.3){const f=24*DT*(1-d/6)/d;q.vx+=dx*f;q.vy+=dy*f;q.vz+=dz*f}}
   if(k==='spud'||k==='pea'){for(let s=0;s<3&&!q.dead;s++){q.vy-=G*q.g*DT/3;q.x+=q.vx*DT/3;q.y+=q.vy*DT/3;q.z+=q.vz*DT/3;const m=touch(q,.5);if(m){const d=k==='pea'?8:Math.round(30*(q.own.rl===1?1.5:1)*q.mul),l=hyp(q.vx,q.vz)||1;E('zap',{k,x:q.x,y:q.y,z:q.z,ac:q.ac,m:m.id});hurt(m,d,q.own);if(!m.v){const j=k==='pea'?.7:3;m.vx+=q.vx/l*j;m.vz+=q.vz/l*j;m.vy+=k==='pea'?.5:2.2;m.st=2}q.dead=1;break}
      const c=solid(W,q.x,q.y,q.z,.05);if(c){E('zap',{k,x:q.x,y:q.y,z:q.z,ac:q.ac});smash(c[0],k==='pea'?4:14);q.dead=1;break}const vv=W.van;if(vv&&!vv.dead&&vv.rider<0&&hyp(q.x-vv.x,q.y-vv.y-.7,q.z-vv.z)<1){E('zap',{k,x:q.x,y:q.y,z:q.z,ac:q.ac});vv.hp-=k==='pea'?6:20;if(vv.hp<=0)blow(q.own);q.dead=1;break}
      if(q.y<Math.max(H(W,q.x,q.z),W.sea)){E(wet(q)?'plop':'zap',{k,x:q.x,y:q.y,z:q.z,ac:q.ac});q.dead=1}}if(q.t>2.5)q.dead=1;continue}
   if(k==='goose'&&!q.air){let b=null,bd=99;for(const m of up)if(!m.out&&m.p!==q.own.p){const d=hyp(m.x-q.x,(m.y-q.y)*.5,m.z-q.z);if(d<bd){bd=d;b=m}}if(q.t>6.5||!b||bd<.9){if(b&&b.br&&bd<.9&&q.t<6.4){q.own=b;E('ping',{m:b.id});q.t=Math.max(q.t,5.4);continue}boom('goose',q.x,q.y+.3,q.z,q.own,q.ac,q.mul);q.dead=1;continue}let dx=b.x-q.x,dz=b.z-q.z,l=Math.max(.01,hyp(dx,dz));dx/=l;dz/=l;const v=3.7*DT,fl=(x,z)=>Math.max(floorAt(W,x,z,q.y+.3),W.sea);let nx=q.x+dx*v,nz=q.z+dz*v;const s=solid(W,nx,q.y+.45,nz,.25);if(s&&s[2]===0){const sd=(q.id%2?1:-1);nx=q.x+(s[3]*sd*.9+s[1]*.3)*v;nz=q.z+(-s[1]*sd*.9+s[3]*.3)*v}const sl=(fl(nx,nz)-fl(q.x,q.z))/v,u=Math.max(.25,sl>1?1/sl:1);nx=q.x+(nx-q.x)*u;nz=q.z+(nz-q.z)*u;q.fx=nx-q.x;q.fz=nz-q.z;q.x=nx;q.z=nz;q.y=Math.max(fl(q.x,q.z),q.y-6*DT);continue}
   if(k==='hoover'&&q.on){q.on-=DT;for(const m of up){if(m.out||m.v)continue;const dx=q.x-m.x,dy=q.y+.5-m.y,dz=q.z-m.z,d=hyp(dx,dy,dz);if(d<5.8&&d>.5){const f=(m.br?8:34)*(1-d/7.4)*DT/d;m.vx+=dx*f;m.vz+=dz*f;m.vy+=dy*f+(G+2)*DT*.8;if(m.st!==2&&!m.br){m.st=2;m.y+=.03}const c=1-2*DT;m.vx*=c;m.vz*=c;m.by=q.own.p}}if(q.on<=0){boom('hoover',q.x,q.y+.3,q.z,q.own,q.ac,q.mul);q.dead=1}continue}
   q.vy-=(k==='gull'||k==='piano'&&q.fall?12:G*(q.g||1))*DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.z+=q.vz*DT;
   if(k==='van'){const h=H(W,q.x,q.z);if(q.y-.35<=h){q.y=h+.35;const n=nrm(W,q.x,q.z),v=q.vx*n[0]+q.vy*n[1]+q.vz*n[2];if(v<0){q.vx-=v*n[0];q.vy-=v*n[1];q.vz-=v*n[2]}q.vx+=q.ca*7*DT;q.vz+=q.sa*7*DT;q.sp=hyp(q.vx,q.vz)}
     const s=solid(W,q.x,q.y+.4,q.z,.75);if(s&&s[2]===0){const big=OBJ[s[0].k].hp>60&&s[0].hp>35;E('bonk',{x:q.x,y:q.y+.8,z:q.z});smash(s[0],big?34:99);if(big){q.sp=0;q.vx*=.1;q.vz*=.1;q.t=9}else{q.vx*=.86;q.vz*=.86}}
     for(const m of up){if(m.out||q.hit.includes(m.id)||(m===q.own&&q.t<.6))continue;if(hyp(m.x-q.x,m.y+.4-q.y,m.z-q.z)<1.2){q.hit.push(m.id);const b=m.br?.4:1;hurt(m,Math.round(28*b*q.mul),q.own);if(m.v){q.t=9;continue}m.vx+=q.vx*.72*b;m.vz+=q.vz*.72*b;m.vy+=5*b;m.st=2;E('bonk',{x:m.x,y:m.y+.7,z:m.z})}}
     if(wet(q)){q.dead=1;E('plop',{x:q.x,z:q.z,big:1})}else if(q.t>4||(q.t>.5&&q.sp<1.6)){boom('van',q.x,q.y,q.z,q.own,q.ac,q.mul);q.dead=1}continue}
   if(k==='cheese'){const m=touch(q,.62);if(m&&!q.bm2){q.bm2=1;q.vx*=.3;q.vz*=.3}if(bounce(q,.28,Math.min(.62,BN+.14),.02,1)&&q.hitV>1.5)E('tock',{x:q.x,y:q.y,z:q.z});if(wet(q)){q.dead=1;E('plop',{x:q.x,z:q.z})}else if(q.t>3){boom('cheese',q.x,q.y,q.z,q.own,q.ac,q.mul);q.dead=1}continue}
   const h=H(W,q.x,q.z),sd=q.fall||k==='gull'?null:solid(W,q.x,q.y,q.z,.12),g=q.y<h+.12||!!sd||(q.fall||k==='gull')&&!!solid(W,q.x,q.y,q.z,.3),m=['goose','hoover','chips'].includes(k)||k==='piano'&&!q.fall?null:touch(q,k==='piano'?1.15:.6);
   if(k==='sprout'&&(q.vy<-2.2*gk(W)||g||m)){q.dead=1;E('split',{x:q.x,y:q.y,z:q.z,ac:q.ac});for(let i=0;i<6;i++){const a=i*TAU2/6+rnd()*.5,s=1.5+rnd()*1.3;add('bit',{x:q.x,y:Math.max(q.y,h+.4),z:q.z,vx:q.vx*.8+cs(a)*s,vy:q.vy*.3+1.5+rnd(),vz:q.vz*.8+sn(a)*s},q.own,{t:.3,ac:q.ac})}continue}
   if(wet(q)&&!q.fall){if(k==='goose'){q.air=0;q.t=0;q.y=W.sea;E('honk',{x:q.x,y:q.y,z:q.z});continue}q.dead=1;E('plop',{x:q.x,z:q.z,big:k==='piano'});continue}
   if(wet(q)){q.dead=1;E('plop',{x:q.x,z:q.z,big:1});continue}
   if(g||m){if(sd&&sd[2]===0&&['goose','hoover'].includes(k)){q.x+=sd[1]*sd[4];q.z+=sd[3]*sd[4];q.vx*=.2;q.vz*=.2;continue}
     if(k==='goose'){q.air=0;q.t=0;q.y=h;E('honk',{x:q.x,y:q.y,z:q.z});continue}if(k==='hoover'){q.on=2.1;q.vx=q.vy=q.vz=0;E('suck',{x:q.x,y:q.y,z:q.z,ac:q.ac});continue}
     if(k==='chips'){q.dead=1;const l=Math.max(.01,hyp(q.vx,q.vz)),ca=q.vx/l,sa=q.vz/l;E('gulls',{x:q.x,y:q.y,z:q.z,a:A8(Math.atan2(sa,ca)),ac:q.ac});for(let i=0;i<5;i++)add('gull',{x:q.x+ca*(i-2)*1.25-ca*1.2,y:Math.max(13,q.y+9),z:q.z+sa*(i-2)*1.25-sa*1.2,vx:ca*1.2,vy:-1,vz:sa*1.2},q.own,{wait:.95+i*.16,ac:q.ac});continue}
     if(k==='piano'&&!q.fall){q.dead=1;E('note',{x:q.x,y:q.y,z:q.z,ac:q.ac});add('piano',{x:q.x,y:q.y+27,z:q.z,vx:0,vy:-6,vz:0},q.own,{fall:1,wait:.6,ac:q.ac});continue}
     boom(k,q.x,Math.max(q.y,h),q.z,q.own,q.ac,q.mul);q.dead=1}}}
 const snap=()=>fr.push([W.men.map(m=>m.out?null:[m.x,m.y,m.z,m.path?1:m.st,m.br,m.v]),P.filter(q=>!q.dead&&!(q.wait>0)&&q.k!=='fuse').map(q=>[q.id,q.k==='piano'&&!q.fall?'sheet':q.k,q.x,q.y,q.z,q.vx,q.vy,q.vz,q.k==='goose'?(q.air?0:1):q.on?1:0,q.fx||0,q.fz||0,q.ac])]);
 /* brollies first, then a random order, so nobody always goes first */
 for(let i=acts.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[acts[i],acts[j]]=[acts[j],acts[i]]}{let i=0;for(const a of acts)a.at=a.o.w===BROLLY?T0:T0+GAP*i++}acts.sort((a,b)=>a.at-b.at);
 let stood=false,na=0,rest=0;for(let i=0;i<60*26;i++){if(t>=T0-.02&&!stood){stood=true;for(const m of up){m.sx=m.x;m.sy=m.y;m.sz=m.z}}while(na<acts.length&&t>=acts[na].at)fire(acts[na++]);men();shots();if(rec&&i%2===0)snap();t+=DT;const busy=na<acts.length||P.some(q=>!q.dead)||up.some(m=>!m.out&&(m.st||m.path));rest=busy?0:rest+DT;if(rest>.4&&t>T0)break}
 for(const m of up)if(!m.out){m.st=0;m.vx=m.vy=m.vz=0;m.path=null}
 const calm=t;for(const m of up)if(!m.out&&m.hp<=0){m.hp=0;m.out=1;if(m.v){m.v=0;W.van.rider=-1}E('out',{m:m.id,x:m.x,y:m.y,z:m.z,by:m.by});t+=1.5}
 W.crates=W.crates.filter(c=>!c.gone);W.mines=W.mines.filter(c=>!c.gone);
 let wrap=true;if(TM){const L=teamsUp(W);if(L.length){let i=W.teams.indexOf(W.cur),c=0;do{i=(i+1)%W.teams.length;c++;if(i===0)W.lap=1}while(!L.includes(W.teams[i])&&c<9);W.cur=W.teams[i];wrap=!!W.lap;W.lap=0}}if(wrap)W.cyc++;
 if(teamsUp(W).length>1){if(wrap&&W.cyc>=W.late){W.sea=+(W.sea+.45).toFixed(2);E('sea',{y:W.sea});t+=1.1;for(const m of up)if(!m.out&&m.y<W.sea-.02){m.out=1;m.hp=0;if(m.v){m.v=0;W.van.rider=-1;W.van.dead=1}E('splash',{m:m.id,x:m.x,z:m.z,by:-1});t+=.5}W.crates=W.crates.filter(c=>c.y>W.sea);W.mines=W.mines.filter(c=>c.y>W.sea);if(W.van&&!W.van.dead&&W.van.y<W.sea-.3)W.van.dead=1;if(TM&&!teamsUp(W).includes(W.cur))W.cur=teamsUp(W)[0]??W.cur}
  if(W.crates.length<4&&teamsUp(W).length>1&&(!TM||rnd()<.45)){const c=drop(W,rnd);if(c){E('drop',{c:c.id,x:c.x,y:c.y,z:c.z});t+=1.3}}}
 for(const m of W.men){delete m.path;delete m.hitV}
 return{ev,fr,calm,end:t+.3,fire:T0}}

const worldOf=(o,hist)=>{const W=newWorld(o);for(const h of hist)simRound(W,h,false);return W};
const winner=W=>{const l=teamsUp(W);return l.length>1?null:l.length?l[0]:-1};

/* ---------- computer players: try lots of ideas in their head, pick the best, then wobble a bit ---------- */
function*botThink(W,p,lvl,r){const TM=W.mode==='turn',mine=TM?[nextMan(W,p)]:alive(W,p),foes=W.men.filter(m=>!m.out&&m.p!==p);if(!mine[0]||!foes.length)return null;const tries=[18,40,72][lvl],late=W.cyc+1>=W.late;let best=null,bs=-1e9;
 for(let q=0;q<tries;q++){if(q%2===1)yield;const m=mine[Math.floor(r()*mine.length)],max=reach(W,m);let g={x:m.x,y:m.y,z:m.z,t:null},v=m.v;const c=W.crates.length&&r()<.35?W.crates[Math.floor(r()*W.crates.length)]:null,V=W.van;
  if(!m.v&&V&&!V.dead&&V.rider<0&&r()<.3&&hyp(V.x-m.x,V.z-m.z)<max){const k=hike(W,m,V.x,V.z,max);if(hyp(k.x-V.x,k.z-V.z)<1.4){g=k;v=1}}
  else if(c&&hyp(c.x-m.x,c.z-m.z)<max)g=hike(W,m,c.x,c.z,max);else if(r()<.8){const a=r()<.5?r()*TAU2:Math.atan2(foes[0].z-m.z,foes[0].x-m.x)+(r()-.5)*2.4,d=(.2+r()*.8)*max;g=hike(W,m,m.x+cs(a)*d,m.z+sn(a)*d,d)}
  const M={...m,...g,v},near=foes.slice().sort((a,b)=>hyp(a.x-g.x,a.z-g.z)-hyp(b.x-g.x,b.z-g.z)),f=r()<.55?near[0]:foes[Math.floor(r()*foes.length)],dx=f.x-g.x,dz=f.z-g.z,d=Math.max(.2,hyp(dx,dz)),us=WEP.map((w,i)=>i).filter(i=>canUse(W,M,i));let w=us[Math.floor(r()*us.length)];const x=r();
  if(!v){if(d<1.9&&x<.6)w=BOOT;else if(w===BOOT&&d>2.1)w=SPUD;if(x>.85)w=SPUD;if((w===BROLLY||w===MINE)&&x<.8)w=PIE;if(w===TEA&&m.hp>m.mx*.55)w=SPUD}else w=CANNON;
  const o={m:m.i,x:Math.round(g.x*Q),y:Math.round(g.y*Q),z:Math.round(g.z*Q),w,a:A8(Math.atan2(dz,dx)),e:0,p:50,v:v?1:0};if(g.t&&g.L>.3)o.t=g.t.length>420?g.t.slice(0,420):g.t;if(v&&!m.v)o.q=[Math.round(g.x*Q),Math.round(g.y*Q),Math.round(g.z*Q),A8(Math.atan2(dz,dx))];
  const dh=f.y+.5-(g.y+(v?1.55:w===SPUD||w===PEAS?.95:.78)),md=WEP[w].m;if(md==='gun')o.e=E8(Math.atan2(dh,d)+d*(WEP[w].g*12)/(2*WEP[w].v**2));
  else if(md==='lob'||md==='hop'){const e=w===ROCKET||w===CANNON?[.12,.3,.5][Math.floor(r()*3)]+Math.max(0,Math.atan2(dh,d)):[.55,.8,1.05][Math.floor(r()*3)],G=12*(WEP[w].g||1),c0=cs(e),t0=sn(e)/c0,den=2*c0*c0*(d*t0-dh);let vv=den>.1?sq(G*d*d/den):spd(w,100);if(w===HOP)vv*=.75+r()*.2;if(w===CHEESE)vv*=.78+r()*.2;if(w===GOOSE)vv*=.8;const[a0,b0]=WEP[w].v;o.e=E8(e);o.p=Math.round(cl((vv-a0)/(b0-a0))*100)}else if(w===VAN)o.p=60+Math.floor(r()*40);
  const X=clone(W),h0=X.men.map(m=>m.hp);simRound(X,{[p]:o},false);let s=r()*4;for(const n of X.men){const b=W.men[n.id];if(b.out)continue;const l=Math.min(b.hp,h0[n.id])-Math.max(0,n.hp),e=n.p===p?-1.35:1;s+=e*l+(n.out?e*42:0);if(n.p===p&&n.hp>b.hp)s+=(n.hp-b.hp)*.5}
  for(const c of W.crates)if(!X.crates.some(q=>q.id===c.id))s+=9;s-=[0,0,0,7,4,5,9,5,8,9,14,6,5,3,4,8,0][w];if(v&&!m.v)s+=12;const e=X.men[m.id];if(!e.out){s+=late?H(X,e.x,e.z)*4:Math.min(1.2,H(X,e.x,e.z))*3;for(const n of foes)if(hyp(n.x-e.x,n.z-e.z)<2.5)s-=4}
  if(s>bs){bs=s;best=o}}
 const k=[1,.42,.1][lvl];if(best&&!['self','drop'].includes(WEP[best.w].m)){const gun=WEP[best.w].m==='gun'?.55:1;best.a=((best.a+Math.round((r()+r()-1)*110*k*gun))%2880+2880)%2880;best.e=Math.round(best.e+(r()+r()-1)*40*k*gun);if(gun===1)best.p=Math.round(cl(best.p+(r()+r()-1)*20*k,0,100))}
 return best}
const botOrder=(W,p,l,r)=>{const g=botThink(W,p,l,r);for(;;){const q=g.next();if(q.done)return q.value}};
/* the end-of-battle awards */
function stats(o,hist){const W=newWorld(o),D={},B={},S={},F={},K={};for(const p of o.teams)D[p]=B[p]=S[p]=F[p]=K[p]=0;for(const h of hist){const r=simRound(W,h,false),one={};for(const e of r.ev){if(e.e==='hurt'&&e.by>=0){const t=W.men[e.m].p;if(t===e.by)F[e.by]+=e.d;else{D[e.by]+=e.d;one[e.by]=(one[e.by]||0)+e.d}}if(e.e==='splash')S[W.men[e.m].p]++;if((e.e==='splash'||e.e==='out')&&e.by>=0&&e.by!==W.men[e.m].p)K[e.by]++}for(const p in one)B[p]=Math.max(B[p],one[p])}return{D,B,S,F,K}}
