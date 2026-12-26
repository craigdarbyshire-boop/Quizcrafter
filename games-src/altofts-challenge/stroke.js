/* ---------- the stroke ----------
   Works out where the batter has to stand, how he leans and how he holds the bat so that its middle is exactly on the ball when it is hit,
   then a whole swing that goes through that point without stopping. No drawing in here, so it can be tested on its own.
   Everything is measured from where he takes guard, at his own size: x is towards the bowler, y is up, z is towards the off side.
   The bat is H (top of the handle), D (which way the blade points) and N (which way its face looks). */
const GX=-.72,GZ=BATZ+.4,LEAD=.05,SWING=.22,BALLR=.062/SCALE;
const own=p=>[(GZ-p[2])/SCALE,p[1]/SCALE,(p[0]-GX)/SCALE];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},mad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],square=(v,d)=>unit(mad(v,d,-dot3(v,d)));
const rot3=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),x=cross3(k,v),d=dot3(k,v)*(1-c);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]};
/* turn w, lean forward p, tilt sideways r: the same order the skeleton uses */
const spin=(v,w,p,r)=>{let x=v[0],y=v[1],z=v[2],c=Math.cos(r),s=Math.sin(r),a=x*c-y*s;y=x*s+y*c;x=a;c=Math.cos(p);s=Math.sin(p);a=y*c-z*s;z=y*s+z*c;y=a;c=Math.cos(w);s=Math.sin(w);return[x*c+z*s,y,z*c-x*s]};
/* the hips take some of each and the chest the rest */
const HIP=[.68,.45,.4];
function shoulder(i,x,z,y,w,p,r){const q=spin([i?-.19:.19,.34,0],w*(1-HIP[0]),p*(1-HIP[1]),r*(1-HIP[2]));q[1]+=.15;const h=spin(q,w*HIP[0],p*HIP[1],r*HIP[2]);return[x+h[0],.93+y+h[1],z+h[2]]}
/* how a batter likes to stand for each shot. f: how flat the bat is (0 hangs straight down, 1.57 level), w turn, p lean, r tilt, y knees, lat/fwd where the hands are in front of him */
function styleOf(C,A,k,full){const a=Math.abs(A),h=C[1],hi=clampN((h-.5)/.5,0,1.5),low=clampN((.55-h)/.35,0,1);let s;
  if(k===2)s={n:'block',f:.12+.4*hi,w:.12,p:.44,r:full?-.18:-.03,y:(full?-.15:-.04)-.08*low,lat:.16,fwd:.4,ft:full?1:0};
  else if(A<-108)s=h>.75?{n:'hook',f:1.4,w:1.1,p:.14,r:.05,y:-.05,lat:.04,fwd:.42,ft:2}:{n:'glance',f:.1+.5*hi,w:1.05,p:.4,r:-.05,y:-.12-.1*low,lat:.1,fwd:.44,ft:2};
  else if(A<=-48)s=h>.6||!full?{n:'pull',f:1.42,w:.8,p:.2,r:.03,y:-.07-.2*low,lat:.06,fwd:.42,ft:2}:{n:'sweep',f:1.1,w:.62,p:.34,r:-.06,y:-.38,lat:.12,fwd:.42,ft:3};
  else if(A>118)s={n:'late',f:.85+.3*hi,w:-.1,p:.38,r:.02,y:-.09-.12*low,lat:.06,fwd:.44,ft:4};
  else if(A>=48)s=full&&h<.62?{n:'square',f:.55,w:.02,p:.44,r:-.14,y:-.18-.1*low,lat:.16,fwd:.42,ft:1}:{n:'cut',f:1.2,w:.05,p:.36,r:-.02,y:-.08-.12*low,lat:.12,fwd:.44,ft:4};
  else s=full&&h<.9?{n:'drive',f:.26+.45*hi,w:.22-A*.006,p:.42,r:-.17,y:-.15-.1*low,lat:.18,fwd:.4,ft:1}:{n:'punch',f:.4+.6*hi,w:.24-A*.007,p:.24,r:-.02,y:-.03-.14*low,lat:.14,fwd:.4,ft:0};
  if(k===1){s.w+=.12;s.big=1;if(s.ft===1)s.y-=.03}return s}
/* where each foot goes, from under his hips: [left x, left z, right x, right z, left toe-out, right toe-out, left heel up, right heel up] */
const FEET=[[.21,.05,-.23,.02,.35,-.05,.15,0],[.42,.15,-.4,-.03,.6,0,0,.7],[.24,-.13,-.26,.1,1,.45,0,.25],[.44,.08,-.42,-.03,.9,.1,0,1],[.28,-.02,-.17,.13,.3,-.2,.35,0]];
/* C ball, N face, off/dep where on the bat it hits. Tries small changes until everything reaches comfortably */
function fit(C,N,E,s,o={}){const off=o.off||0,dep=o.dep??.022+BALLR,L0=o.L||.67,d0=square([0,-1,0],N),e=cross3(d0,N),eh=Math.hypot(E[0],E[2])||1,ex=E[0]/eh,ez=E[2]/eh,tl=E[1]/eh;const bat=(f,L)=>{const c=Math.cos(f),q=Math.sin(f),D=[d0[0]*c+e[0]*q,d0[1]*c+e[1]*q,d0[2]*c+e[2]*q],X=cross3(D,N);return[[C[0]-D[0]*L-N[0]*dep+X[0]*off,C[1]-D[1]*L-N[1]*dep+X[1]*off,C[2]-D[2]*L-N[2]*dep+X[2]*off],D]},ov=(x,m)=>x>m?(x-m)*(x-m):0;
  const cost=v=>{const[f,L,x,z,y,w,p,r]=v,[H,D]=bat(f,L);let c=0,my=0,mx=0,mz=0,sy=0;for(let i=0;i<2;i++){const k=i?.17:.05,hx=H[0]+D[0]*k-N[0]*.012,hy=H[1]+D[1]*k-N[1]*.012,hz=H[2]+D[2]*k-N[2]*.012,S=shoulder(i,x,z,y,w,p,r),d=Math.hypot(hx-S[0],hy-S[1],hz-S[2]);c+=420*ov(d,.565)+50*ov(.33,d);mx+=hx/2;my+=hy/2;mz+=hz/2;sy+=S[1]/2}
    mx-=x;mz-=z;const cw=Math.cos(w),sw=Math.sin(w),lat=mx*cw-mz*sw,fwd=mx*sw+mz*cw;c+=5*(lat-s.lat)**2+7*(fwd-s.fwd)**2+160*ov(.25,fwd)+14*ov(my,sy-.14)+20*ov(.6,my);
    c+=1.1*(x-(s.bx||0))**2+.7*z*z+9*(y-s.y)**2+400*ov(y,.02)+400*ov(-y,.47)+(o.at?300*((x-o.at[0])**2+(z-o.at[1])**2):0)+1.4*(w-s.w)**2+3*(p-s.p)**2+40*ov(p,.75)+40*ov(-p,.05)+4*(r-s.r)**2+(f-s.f)**2+30*ov(f,1.95)+30*ov(-f,.35)+26*(L-L0)**2+60*ov(-x,.42);
    /* the ball must not go through him on the way in or out, and nor must the bat */
    const q=(x-C[0])*ex+(z-C[2])*ez;if(q>0&&C[1]+q*tl<1.75)c+=70*ov(.36,Math.abs((x-C[0])*ez-(z-C[2])*ex));if(x>C[0]-.32)c+=70*ov(.34,Math.abs(z-C[2]))*Math.min(1,(x-C[0]+.32)*5);for(const k of[.4,.62,.84]){const by=H[1]+D[1]*k;if(by<1.5)c+=40*ov(.27,Math.hypot(H[0]+D[0]*k-x,H[2]+D[2]*k-z))}return c};
  const[H1]=bat(s.f,L0),tx=Math.cos(s.w)*s.lat+Math.sin(s.w)*s.fwd,tz=Math.cos(s.w)*s.fwd-Math.sin(s.w)*s.lat;let v=[s.f,L0,clampN(H1[0]-tx,-.5,1),H1[2]-tz,s.y,s.w,s.p,s.r],st=[.25,.05,.16,.16,.06,.2,.1,.08],b=cost(v);
  for(let it=0;it<46;it++){let any=false;for(let i=0;i<8;i++)for(const g of[1,-1]){const u=v.slice();u[i]+=g*st[i];const c=cost(u);if(c<b){b=c;v=u;any=true;break}}if(!any){st=st.map(x=>x*.5);if(st[2]<.003)break}}
  const[H,D]=bat(v[0],v[1]);return{H,D,N,x:v[2],z:v[3],y:v[4],w:v[5],p:v[6],r:v[7],f:v[0],L:v[1],c:b}}
/* turning a bat into four smooth numbers and back */
function quatOf(D,N){const Y=[-D[0],-D[1],-D[2]],yl=unit(Y),Z=square(N,yl),X=cross3(yl,Z),t=X[0]+yl[1]+Z[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(yl[2]-Z[1])/s,(Z[0]-X[2])/s,(X[1]-yl[0])/s,s/4]}else if(X[0]>yl[1]&&X[0]>Z[2]){const s=Math.sqrt(1+X[0]-yl[1]-Z[2])*2;q=[s/4,(yl[0]+X[1])/s,(Z[0]+X[2])/s,(yl[2]-Z[1])/s]}else if(yl[1]>Z[2]){const s=Math.sqrt(1+yl[1]-X[0]-Z[2])*2;q=[(yl[0]+X[1])/s,s/4,(Z[1]+yl[2])/s,(Z[0]-X[2])/s]}else{const s=Math.sqrt(1+Z[2]-X[0]-yl[1])*2;q=[(Z[0]+X[2])/s,(Z[1]+yl[2])/s,s/4,(X[1]-yl[0])/s]}return q}
const batOf=(a,b,c,d)=>{const l=1/(Math.hypot(a,b,c,d)||1);a*=l;b*=l;c*=l;d*=l;return[[-2*(a*b-c*d),-(1-2*(a*a+c*c)),-2*(b*c+a*d)],[2*(a*c+b*d),2*(b*c-a*d),1-2*(a*a+b*b)]]};
/* a key: time, then hands, bat, turn, lean, tilt, knees */
const keyAt=(t,H,D,N,w,p,r,y)=>[t,...H,...quatOf(unit(D),N),w,p,r,y];
function lineUp(K){for(let i=1;i<K.length;i++){let d=0;for(let j=4;j<8;j++)d+=K[i][j]*K[i-1][j];if(d<0)for(let j=4;j<8;j++)K[i][j]*=-1}return K}
/* a smooth line through every key that never stops at one */
function along(K,t){const n=K.length;if(n===1||t<=K[0][0])return K[0];if(t>=K[n-1][0])return K[n-1];let i=1;while(t>K[i][0])i++;const a=K[i-1],b=K[i],h=b[0]-a[0],u=(t-a[0])/h,p=K[i-2],q=K[i+1],o=[t],u2=u*u,u3=u2*u,f0=2*u3-3*u2+1,f1=u3-2*u2+u,f2=3*u2-2*u3,f3=u3-u2;for(let j=1;j<a.length;j++){const s=(b[j]-a[j])/h,m0=p?((a[j]-p[j])/(a[0]-p[0])*h+s*(a[0]-p[0]))/(b[0]-p[0]):0,m1=q?((q[j]-b[j])/(q[0]-b[0])*h+s*(q[0]-b[0]))/(q[0]-a[0]):0;o.push(f0*a[j]+f1*h*m0+f2*b[j]+f3*h*m1)}return o}
const LIFT={H:[-.24,1.13,.2],D:[-.55,.83,.04],N:[-.1,-.1,1]},GUARD={H:[-.1,.84,.27],D:[-.2,-.97,.06],N:[1,0,.1]};
/* the whole swing, hands measured from his body. c is what fit() found; from is how he was holding it when he started */
function swingKeys(c,s,lead,from){const H=[c.H[0]-c.x,c.H[1],c.H[2]-c.z],{D,N}=c,chop=s.n==='cut'||s.n==='late',m=square(mad(N,[0,1,0],chop?-.75:0),D),ax=unit(cross3(D,m)),mh=unit([m[0],0,m[2]]),T=lead/SWING,K=[],W=c.w,P=c.p,Rr=c.r,Y=c.y,big=s.big;
  /* out: turned from the crease to his own left, up and in front, whichever way he is facing; back: the other way round */
  const out=(v,w)=>[v[0]*Math.cos(w)-v[2]*Math.sin(w),v[1],v[0]*Math.sin(w)+v[2]*Math.cos(w)],back=(v,w)=>[v[0]*Math.cos(w)+v[2]*Math.sin(w),v[1],v[2]*Math.cos(w)-v[0]*Math.sin(w)],Hb=out(H,W);
  const put=(t,h,d,n,w,p,r,y)=>K.push(keyAt(t,h,d,n,w,p,r,y)),own3=(t,h,d,n,w,p,r,y)=>put(t,back(h,w),back(d,w),back(n,w),w,p,r,y),
    /* carry on round in the plane of the swing, but always with room in front of him */
    go=(t,a,h,w,p,r,y,f=.36,top=1.46)=>{const q=out(h,w);q[2]=Math.max(q[2],f);q[1]=Math.min(q[1],top);put(t,back(q,w),rot3(D,ax,a),rot3(N,ax,a),w,p,r,y)},past=(k,u)=>[H[0]+mh[0]*k,H[1]+u,H[2]+mh[2]*k];
  const L=from||{H:LIFT.H,D:LIFT.D,N:LIFT.N,w:Math.min(-.12,W-.9),p:.36,r:.02,y:Y*.6};put(-SWING*T,L.H,L.D,L.N,L.w,L.p,L.r,L.y);
  {const w=lp(L.w,W,.6),a={drive:-1.4,punch:-1.35,square:-1.4,block:-.75,glance:-.95,pull:-1.25,hook:-1.3,sweep:-1.3,cut:-1.15,late:-1.1}[s.n],h=out(mix3(L.H,H,.52),w);h[2]=Math.max(h[2],.38);let d=out(rot3(D,ax,a),w),n=out(rot3(N,ax,a),w);if(chop){h[1]=Math.max(h[1],H[1])+.1;d=unit([-.72,.62,.3]);n=[-.1,-.4,.9]}else{h[1]-=.01;if(d[2]<.04){d[2]=.04;d=unit(d)}}put(-.078*T,back(h,w),back(d,w),back(n,w),w,lp(L.p,P,.6),lp(L.r,Rr,.6),lp(L.y,Y,.7))}
  put(0,H,D,N,W,P,Rr,Y);
  if(s.n==='block'){go(.1,.07,past(.03,.01),W+.03,P,Rr,Y,.3);go(.7,.05,past(.03,.02),W+.03,P,Rr,Y,.3)}
  else if(s.n==='glance'){go(.07,.5,past(.05,.03),W+.1,P,Rr,Y,.4);go(.24,.9,past(.08,.14),W+.2,P*.8,Rr,Y*.8,.42);go(.8,.9,past(.08,.14),W+.2,P*.8,Rr,Y*.8,.42)}
  else if(s.n==='late'){go(.07,.7,past(.08,-.02),W+.08,P,Rr,Y);go(.24,1.2,past(.14,.08),W+.18,P*.9,Rr,Y);go(.8,1.2,past(.14,.1),W+.18,P*.9,Rr,Y)}
  else if(s.n==='pull'||s.n==='hook'||s.n==='sweep'){const lo=s.n==='sweep',y=H[1];go(.055,.95,back([lp(Hb[0],.12,.55),y+.03,Math.max(.4,Hb[2])],W+.26),W+.26,P,Rr,Y,.4);own3(.12,[.17,lo?y+.12:Math.max(y+.07,1.1),.41],[.93,lo?.3:.14,-.18],[-.15,-.2,-.95],W+.5,P*(lo?.85:.7),Rr+.04,Y);
    if(lo){own3(.25,[.26,y+.34,.33],[.45,.66,-.6],[-.6,-.1,-.78],W+.66,P*.7,.02,Y);own3(.9,[.26,y+.34,.33],[.42,.68,-.6],[-.6,-.1,-.78],W+.66,P*.7,.02,Y)}else{own3(.2,[.25,Math.max(y+.14,1.32),.32],[.55,.42,-.72],[-.75,-.1,-.65],W+.72,P*.4,.08,Y*.8);own3(.33,[.23,1.48,.22],[.16,.24,-.96],[-.75,-.6,-.2],W+.84,.06,.08,Y*.6);own3(.9,[.23,1.47,.22],[.16,.2,-.96],[-.75,-.6,-.2],W+.82,.06,.08,Y*.6)}}
  else if(s.n==='cut'){go(.055,.9,past(.14,-.05),W+.12,P,Rr,Y,.4);own3(.14,[.2,1.14,.46],[.7,-.05,.7],[-.45,.55,.6],W+.32,P*.85,Rr,Y);own3(.28,[.2,1.36,.38],[.55,.82,.12],[-.7,.4,.5],W+.5,P*.6,Rr,Y*.8);own3(.9,[.19,1.34,.38],[.5,.86,.1],[-.7,.4,.5],W+.5,P*.6,Rr,Y*.8)}
  else if(big){go(.055,1,past(.17,.06),W+.18,P*.9,Rr,Y,.4);go(.125,2.05,past(.2,.34),W+.45,P*.6,Rr+.04,Y*.8,.4,1.5);own3(.215,[.15,1.52,.33],[.05,.98,-.05],[-.35,.05,-.93],W+.72,.12,.08,Y*.6);own3(.33,[.22,1.54,.21],[.13,.27,-.95],[-.5,-.8,-.3],W+.9,.02,.1,Y*.5);own3(.5,[.2,1.52,.17],[-.02,-.4,-.91],[-.4,-.83,.4],W+.92,0,.1,Y*.5);own3(1,[.2,1.52,.17],[-.02,-.4,-.91],[-.4,-.83,.4],W+.9,0,.1,Y*.5)}
  else{go(.06,.95,past(.16,.04),W+.12,P*.95,Rr,Y,.38);go(.15,1.8,past(.22,.22),W+.26,P*.8,Rr,Y*.85,.4,1.42);go(.3,2.2,past(.16,.34),W+.36,P*.6,Rr*.7,Y*.7,.4,1.44);go(.85,2.25,past(.15,.34),W+.36,P*.6,Rr*.7,Y*.7,.4,1.44)}
  put(K[K.length-1][0]+.55,[-.08,.92,.26],[-.2,-.96,.1],[1,0,.1],.05,.2,0,-.05);return lineUp(K)}
/* the ball he expects, or the one he hit: where to stand and what to do. sh is [aim, kind, timing]; from is where he already is, during play */
function planStroke(d,F,sh,out,from,h){const hit=!!(out&&out.v!==undefined&&sh),pad=!!out&&!hit&&out.ev.some(e=>e[1]==='pad'),A0=clampN(suits(d),-80,80),a=sh?wrapA(sh[0]*RAD)/RAD:A0,k=sh?sh[1]:0,full=d.l<4.4;let C=own(hit?[out.path[0],out.path[1],out.path[2]]:F.at(F.tc)),A=hit&&out.q!=='edge'?wrapA(out.an)/RAD:a;
  if(!hit){C[2]=clampN(C[2],-.1,1.5);C[1]=clampN(C[1],.24,1.6);if(sh)A=clampN(a,-95,150);if(pad&&sh)C[2]+=.3}
  const s=styleOf(C,A,sh?k:0,full),el=hit&&out.q!=='edge'?out.el:k===1?.6:.04,vo=hit&&out.q!=='edge'?Math.max(6,out.v):18,r=A*RAD,E=[Math.cos(el)*Math.cos(r),Math.sin(el),Math.cos(el)*Math.sin(r)],flat=s.n==='cut'?.38:s.n==='late'?.3:s.n==='square'?.15:0,n=[E[0]*vo+d.v*.72+vo*flat,E[1]*vo,E[2]*vo];if(Math.hypot(n[0],n[2])<4)n[2]+=Math.sign(A)*6;const nh=Math.hypot(n[0],n[2]);n[1]=k===1?Math.min(n[1],nh*.62):Math.min(n[1]*.6,nh*.4)-nh*(s.n==='pull'||s.n==='cut'||s.n==='late'?.14:.09);const N=unit(n),o={};
  /* real exit, for keeping him out of the ball's way */
  const X=hit?[Math.cos(out.el)*Math.cos(out.an),Math.sin(out.el),Math.cos(out.el)*Math.sin(out.an)]:E;
  if(hit&&out.q==='edge'){const D=unit(mad(square([0,-1,0],N).map(v=>v*Math.cos(s.f)),cross3(square([0,-1,0],N),N),Math.sin(s.f))),x=cross3(mad([0,0,0],D,-1),N);o.off=(dot3(x,X)>=0?1:-1)*(.058+BALLR*.92);o.dep=.012;o.L=.6}else if(hit&&out.q==='poor'){o.off=(sh[2]>0?1:-1)*.03;o.L=sh[2]>0?.77:.57}
  if(pad){o.at=[C[0]-.42,C[2]-(sh?.47:.17)];s.w=Math.max(s.w,.55);s.y=Math.min(s.y,-.13)}
  const c=fit(C,N,X,s,o),f=FEET[s.ft],b=[c.x,c.z];let Lf=[c.x+f[0],c.z+f[1]],Rf=[c.x+f[2],c.z+f[3]];if(s.ft===1&&Lf[1]>C[2]-.2)Lf[1]=Math.max(c.z-.02,C[2]-.2);if(Rf[0]<-.66)Rf[0]=-.66;
  if(pad){const q=own(F.at(F.tc));Lf=[q[0]-.12,q[2]+.01];Rf=[b[0]-.34,b[1]-.02]}
  if(hit){const eh=Math.hypot(X[0],X[2])||1,ex=X[0]/eh,ez=X[2]/eh,side=Math.sign((c.x-C[0])*ez-(c.z-C[2])*ex)||1;for(const g of[Lf,Rf]){for(const k of[1,.5]){/* the foot, then the shin half way up to the hip */const x=lp(c.x,g[0],k),z=lp(c.z,g[1],k),q=(x-C[0])*ex+(z-C[2])*ez,m=((x-C[0])*ez-(z-C[2])*ex)*side,need=k===1?.23:.2;if(q>-.08&&q<1.6&&C[1]+q*X[1]/eh<(k===1?.6:.95)&&m<need){const a=(need-m)/k;g[0]+=ez*side*a;g[1]-=ex*side*a}}}}
  if(!sh&&!pad){/* waiting: only part of the way, and never chasing a wide one */const u=C[2]>=1.5?.25:1;b[0]*=.8;b[1]*=.7*u;Lf=[b[0]+f[0]*.9,b[1]+f[1]];Rf=[b[0]+f[2]*.8,b[1]+f[3]]}
  h=h??(hit?out.t0:F.tc+(sh?clampN(sh[2]||0,-.2,.15):0));const lead=from?Math.max(.03,h-from.t):SWING;
  return{h,s,c,C,E:X,hit,b,Lf,Rf,f,t0:from?from.t:h-.46,t1:from?h:h-.075,b0:from?from.b:[0,-.05],L0:from?from.L:[.2,.03],R0:from?from.R:[-.2,.01],f0:from?from.f:[.35,-.05,0,0],live:!!from,K:sh?swingKeys(c,s,lead,from):null,y:c.y}}
/* what he looks like at time t */
function strokeAt(pl,t,tap=0){const u=ease(clampN((t-pl.t0)/(pl.t1-pl.t0),0,1)),after=ease(clampN((t-pl.h)/.3,0,1)),ln=(a,b)=>[lp(a[0],b[0],u),lp(a[1],b[1],u)],b=ln(pl.b0,pl.b),L=ln(pl.L0,pl.Lf),R=ln(pl.R0,pl.Rf);if(pl.hit){b[0]+=pl.E[0]*.05*after;b[1]+=pl.E[2]*.04*after}
  const hop=(a,b)=>pl.live?0:Math.min(.11,Math.hypot(a[0]-b[0],a[1]-b[1])*.4),v=clampN((t-pl.t0)/(pl.t1-pl.t0),0,1),lf=clampN(v/.86,0,1),rf=clampN((v-.12)/.88,0,1),up=ease(clampN((t+.3)*3.2,0,1))*(pl.K?1:1-ease(clampN((t-pl.h-.5)/.5,0,1)));let q;
  const G=keyAt(0,[GUARD.H[0],GUARD.H[1]+tap,GUARD.H[2]],GUARD.D,GUARD.N,0,.46,0,-.1);if(pl.K&&t>=pl.K[0][0]+pl.h)q=along(pl.K,t-pl.h);else{const l=pl.K?pl.K[0]:keyAt(1,LIFT.H,LIFT.D,LIFT.N,-.1,.38,.02,pl.y*.55);q=up>=1?l:along(lineUp([G.slice(),keyAt(.5,[-.22,.94,.2],[-.9,-.42,.05],[.1,-.35,.93],-.05,.42,0,-.1),[1,...l.slice(1)]]),up)}
  const k=pl.live?1:u,w=lp(0,q[8],k),p=lp(.46,q[9],k),r=lp(0,q[10],k),y=lp(-.1,q[11],k),[D,N]=batOf(q[4],q[5],q[6],q[7]),fu=(i)=>lp(pl.f0[i],pl.f[4+i],u);
  return{b,L,R,Ly:Math.sin(lf*Math.PI)*hop(pl.L0,pl.Lf),Ry:Math.sin(rf*Math.PI)*hop(pl.R0,pl.Rf)*.6,yaw:[fu(0),fu(1)],heel:[fu(2),fu(3)],H:[q[1],q[2],q[3]],D,N,w,p,r,y}}
