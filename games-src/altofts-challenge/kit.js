/* kit: many coloured shapes merged into one mesh, so phones have little to draw */
const kit=()=>{const P=[],N=[],C=[],I=[],m=new T.Matrix4,nm=new T.Matrix3,q=new T.Quaternion,e=new T.Euler,v=V3(),c=new T.Color;
  const o={add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){m.compose(V3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),V3(sx,sy,sz));nm.getNormalMatrix(m);c.set(col);
    const p=g.attributes.position,n=g.attributes.normal,b=P.length/3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}
    if(g.index)for(const i of g.index.array)I.push(b+i);else for(let i=0;i<p.count;i++)I.push(b+i);return o},
   done(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}};return o};
const toy=new T.MeshStandardMaterial({vertexColors:true,roughness:.42}),matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),shiny=new T.MeshStandardMaterial({vertexColors:true,roughness:.18});
const mesh=(k,mat=toy,cast=true,rec=true)=>{const o=new T.Mesh(k.done?k.done():k,mat);o.castShadow=cast;o.receiveShadow=rec;return o};
const sph=(r,a=18,b=12)=>new T.SphereGeometry(r,a,b),cyl=(a,b,h,s=24)=>new T.CylinderGeometry(a,b,h,s),box=(x,y,z)=>new T.BoxGeometry(x,y,z),tor=(r,t,a=10,b=28,c=TAU)=>new T.TorusGeometry(r,t,a,b,c),cone=(r,h,s=20)=>new T.ConeGeometry(r,h,s),lathe=(pts,s=24)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),s);
const prof=(pts,d,bev=.03,curve=6)=>{const s=new T.Shape;pts.forEach((p,i)=>i?p.length>2?s.bezierCurveTo(...p):s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:curve});g.translate(0,0,-d/2);return g};
function rbox(w,h,d,r){const g=new T.BoxGeometry(w,h,d,8,8,8),p=g.attributes.position,n=g.attributes.normal,f=(v,s)=>{const H=s/2,j=Math.round((v+H)/s*8);return j<4?-H+r*j/3:j>4?H-r*(8-j)/3:0},v=V3(),c=V3();
  for(let i=0;i<p.count;i++){v.set(f(p.getX(i),w),f(p.getY(i),h),f(p.getZ(i),d));c.set(cl(v.x,-w/2+r,w/2-r),cl(v.y,-h/2+r,h/2-r),cl(v.z,-d/2+r,d/2-r));const e=v.clone().sub(c);if(e.lengthSq()>1e-9){e.normalize();v.copy(c).addScaledVector(e,r);n.setXYZ(i,e.x,e.y,e.z)}p.setXYZ(i,v.x,v.y,v.z)}return g}
const eyes=(k,y,z,g=.1,s=1)=>{for(const x of[-g,g]){k.add(sph(.072*s),'#ffffff',x,y,z);k.add(sph(.038*s),'#12303a',x*1.02,y+.005,z+.05*s)}return k};

