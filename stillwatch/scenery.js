import * as T from './three.module.min.js'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function group(parent,name){
 const g=new T.Group();g.name=name;parent.add(g);return g
}
// Bake the fixed meshes by material. One draw for the architecture, one for the lamps.
export function kit(parent,lit=true){
 const P=[],N=[],C=[],U=[],m=new T.Matrix4(),q=new T.Quaternion(),v=V(),n=V(),color=new T.Color()
 const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(.5,1,7),cyl=new T.CylinderGeometry(.5,.5,1,12)
 function place(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,g=cube){
  q.setFromEuler(new T.Euler(rx,ry,rz));m.compose(v.set(x,y,z),q,n.set(w,h,d));color.set(c)
  const norm=new T.Matrix3().getNormalMatrix(m)
  for(const i of g.index.array){
   v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m)
   n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(norm).normalize()
   const a=Math.abs(n.x),b=Math.abs(n.y),d=Math.abs(n.z)
   const u=a>d?v.z:v.x, r=b>Math.max(a,d)?(a>d?v.x:v.z):v.y
   U.push(u*.43,r*.43)
   P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(color.r,color.g,color.b)
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [name,buf] of [['position',P],['normal',N],['color',C],['uv',U]])geo.setAttribute(name,new T.Float32BufferAttribute(buf,3))
  const mesh=new T.Mesh(geo,lit?new T.MeshStandardMaterial({vertexColors:true,roughness:.87}):new T.MeshBasicMaterial({vertexColors:true}))
  mesh.userData.surface=lit?'stone':'light'
  parent.add(mesh);cube.dispose();cone.dispose();cyl.dispose();return mesh
 }
 return {b:place,tree:(c,x,y,z,w,h)=>place(c,x,y,z,w,h,w,0,0,0,cone),
 drum:(c,x,y,z,w,h)=>place(c,x,y,z,w,h,w,0,0,0,cyl),finish}
}
export function screen(parent,w,h,x,y,z,pixels=1024,yaw=0,tilt=0){
 const canvas=document.createElement('canvas');canvas.width=pixels;canvas.height=Math.round(pixels*h/w)
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.generateMipmaps=false
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
 mesh.position.set(x,y,z);mesh.rotation.set(tilt,yaw,0,'YXZ');parent.add(mesh)
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function text(s,x,y,px,col='#ffefd6',align='left',max=pixels-40,weight=700){
  ctx.fillStyle=col;ctx.textAlign=align;ctx.font=weight+' '+px+'px Arial, sans-serif';ctx.fillText(s,x,y,max)
 }
 return {mesh,ctx,box,text,refresh(){map.needsUpdate=true},w:pixels,h:canvas.height}
}
export function sign(parent,str,x,y,z,w,h,angle=0){
 const s=screen(parent,w,h,x,y,z,768,angle);s.mesh.name=str
 s.box(0,0,s.w,s.h,'#142328');s.box(0,0,14,s.h,'#ffb361')
 s.text(str,384,s.h*.72,s.h*.62,'#ffdfa9','center',705);s.refresh()
}
export function alps(parent){
 const g=group(parent,'The North Pass'),land=kit(g,false),sun=kit(g,false)
 let seed=78
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const sky=new T.SphereGeometry(111,48,24),rgb=[],c=new T.Color()
 for(let j=0;j<sky.attributes.position.count;j++){
  let y=sky.attributes.position.getY(j)/111
  c.set(0xffcf94).lerp(new T.Color(0xbc7d83),Math.min(1,Math.abs(y)*4.2)).lerp(new T.Color(0x38567a),Math.min(1,Math.max(0,y-.12)*2.2))
  rgb.push(c.r,c.g,c.b)
 }
 sky.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.add(new T.Mesh(sky,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})))
 const disk=new T.Mesh(new T.CircleGeometry(4.4,40),new T.MeshBasicMaterial({color:0xfff6cb,fog:false}))
 disk.position.set(17,19,-87);g.add(disk)
 // Broken snowy ridgelines with a lit face and a shaded face.
 for(let layer=0;layer<3;layer++){
  const dist=72-layer*15;let p=[],cols=[]
  function tri(a,b,d,tint){
   p.push(...a,...b,...d);c.set(tint)
   for(let i=0;i<3;i++)cols.push(c.r,c.g,c.b)
  }
  for(let j=-8;j<=8;j++){
   const x=j*12,y=4+rand()*14+4*Math.sin(j*1.63)-layer*5,z=-dist+rand()*4
   const peak=[x,y,z],root=[x+rand()*5,-14,z+6]
   for(const dir of [-1,1]){
    const f=[x+dir*(10+rand()*13),-14,z-1]
    const light=dir*(x-17)<0
    tri(peak,root,f,(light?[0xbf8580,0x956d71,0x555767]:[0x786683,0x635b74,0x414c60])[layer])
    if(layer<2&&y>4){
     const edge=v=>v.map((u,i)=>peak[i]+(u-peak[i])*(i===2?.43:.32))
     const a=edge(root),b=edge(f)
     a[2]+=1;b[2]+=1;tri([x,y,z+.07],a,b,light?0xffdfba:0xb1a7bc)
     tri(a,b,[a[0]+dir*2,a[1]-2,z+3.2],light?0xffc99f:0x8c849a)
    }
   }
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 }
 for(let i=0;i<155;i++){
  const x=rand()*92-46,z=-31-rand()*10,h=4+rand()*6+Math.sin(x*.32)*1.7
  land.tree(i%2?0x364355:0x414e5b,x,h*.5-6,z,1.4+rand(),h)
 }
 for(let i=-12;i<=12;i++){
  const x=i*3.2,z=-28-rand()*2,h=2+rand()*3
  land.b(i%2?0x785d5e:0x836861,x,h*.5-4.5,z,3,h,3)
  for(const s of [-1,1])land.b(0x3b3b4b,x+.85*s,h-4.15,z,2.13,.17,3.4,0,0,-s*.47)
  for(const dx of [-.9,0,.9])sun.b(rand()>.44?0xffc880:0x394052,x+dx,h-5.3,z+1.51,.4,.62,.04)
 }
 land.b(0x494b59,-8,1,-30,1.5,6,1.5);land.tree(0x34394b,-8,6,-30,2.65,4.3)
 land.finish();sun.finish();return g
}
