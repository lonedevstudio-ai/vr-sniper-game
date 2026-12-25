import * as T from './three.module.min.js'
import {group,kit,V} from './scenery.js?v=2'
import {pass} from './profile.js'

// The fixed perch lets us concentrate the most detailed buildings and trees in the window.
export function alpine(parent){
 const world=group(parent,'Vesper valley'),stone=kit(world),glow=kit(world,false),fir=kit(world),b=stone.b
 const lake=pass.water, depot=pass.platform,windows=glow.b
 let state=719
 const rand=()=> (state=state*16807%2147483647)/2147483647
 // Layered evergreen boughs. Use less geometry on the far side of the lake.
 const bough=new T.ConeGeometry(.5,1,15,1,true)
 const pos=bough.attributes.position
 for(let j=0;j<pos.count;j++){
  const a=(j%16)%15,r=.69+.29*Math.sin(a*4.26)
  if(pos.getY(j)<0)pos.setXYZ(j,pos.getX(j)*r,-.4+.1*Math.cos(a*4.26),pos.getZ(j)*r)
 }
 bough.computeVertexNormals()
 function pine(x,y,z,h){
  const c=[0x234648,0x183942,0x35524c,0x284049][Math.floor(rand()*4)]
  if(h>9||z>-70)stone.b(0x4d4341,x,y+h*.28,z,h*.055,h*.56,h*.055)
  if(z>-70){
   for(let k=0;k<8;k++){
    const ratio=1-k/9,rad=h*(.55*ratio+.09)
    fir.b(k%2?c:0x214144,x,y+h*(.31+k*.09),z,rad,h*(.5-.029*k),rad,0,k*3.71,0,bough)
   }
   return
  }
  fir.tree(c,x,y+h*.45,z,h*.48,h*.61)
  fir.tree(c,x,y+h*.7,z,h*.365,h*.69)
  if(h>11)fir.tree(0x45605b,x,y+h*.87,z,h*.238,h*.49)
 }
 // Fractal ridges, cut with narrow ravines. Separate geometry for each depth layer.
 for(const [dist,base,lift,step,tint,ice] of [
  [1550,145,455,23,0x76849e,0xf4e7db],[960,57,255,17,0x526984,0xe1e2dd],
  [670,24,118,12,0x374e62,0xc6cdc9],[467,-9,67,10,0x294652,0x627677]]){
  const pts=[],cols=[],uv=[],grid=[]
  function tri(a,b,c){
   const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
   let snow=(a.y+b.y+c.y)/3>base+lift*(.455+rand()*.2)&&Math.abs(normal.y)>.22
   const col=new T.Color(snow?ice:tint).multiplyScalar(.79+rand()*.37)
   for(const p of [a,b,c]){pts.push(p.x,p.y,p.z);cols.push(col.r,col.g,col.b);uv.push(p.x*.015,p.y*.017)}
  }
  for(let j=-86;j<=86;j++){
   const x=j*step, offset=dist*.017, ridge=base+lift*(.52+.27*Math.sin(.197*j+offset)+.13*Math.cos(.47*j)+.18*rand()-.49*Math.exp(-(((j-16)/10)**2)))
   const row=[]
   for(let k=0;k<=8;k++){
    const f=k/8,depth=-dist+(Math.sin(j*.12+offset)+Math.cos(j*.31)*.56+rand()*.3)*step*2
    row.push(V(x+step*((rand()-.5)*.33+k*.085*Math.sin(offset+j*.2)),ridge*(1-f)-f*68+rand()*step*1.6,depth+f*dist*.244))
   }
   if(grid.length){
    const prev=grid.at(-1)
    for(let k=0;k<8;k++){tri(prev[k],prev[k+1],row[k]);tri(row[k],prev[k+1],row[k+1])}
   }
   grid.push(row)
  }
  const g=new T.BufferGeometry()
  for(let [field,arr,n] of [['position',pts,3],['color',cols,3],['uv',uv,2]])g.setAttribute(field,new T.Float32BufferAttribute(arr,n))
  g.computeVertexNormals()
  const ridge=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
  ridge.name='Ridge '+dist;ridge.userData.surface='rock';world.add(ridge)
 }
 function house(x,y,z,w,floors,i){
  const col=[0xcfaa87,0x9b6452,0xdbc6a4,0xbd895d,0x677777][i%5],h=floors*3.3
  b(col,x,y+h*.5,z,w,h,8.6)
  for(let s of [-1,1])b(i%4===1?0x8d4132:0x354451,x+w*.25*s,y+h+.78,z,.59*w,.53,9.7,0,0,-s*.38)
  b(0x573b37,x,y+.95,z+4.51,w*.99,.43,.28)
  b(0x3c3432,x,y+h-.18,z+4.51,w*1.03,.37,.41)
  for(let j=-1;j<=1;j++)b(0x775241,x+j*w*.48,y+h/2,z+4.45,.2,h,.15)
  b(0x6b5144,x+w*.29,y+h+1.5,z-.96,.91,3,1.05)
  for(let j=0;j<floors;j++)for(let k=-1;k<=1;k++){
   const lit=rand()>.62
   ;(lit?windows:b)(lit?0xffb963:0x284452,x+w*k*.29,y+1.74+3.3*j,z+4.35,w*.142,1.79,.17)
  }
  for(let k=0;k<floors;k++)b(0x724d3c,x,y+.72+3.3*k,z+4.55,w,.14,.34)
  if(i%3===0)b(0x563f39,x,y+h-2.66,z+4.8,w*.9,.54,1.09)
 }
 // Far bank, hill town and clock tower.
 b(0x415449,0,-31,-depot-75,920,28,123)
 for(let i=-22;i<=22;i++){
  let x=i*14.2,z=-depot-54-rand()*24,y=-16+6*Math.sin(i*.49)+rand()*3
  b(0x626759,x,y-12,z,15,24,26)
  house(x,y,z,9+rand()*4,2+i*i%3,i+23)
  if(Math.abs(i)!==6)house(x+1,-17,-depot-25-rand()*6,10.1,2+Math.abs(i%3),35-i)
 }
 for(let i=0;i<238;i++){
  let x=(rand()-.5)*830
  pine(x,-17,-depot-87-rand()*30,12+19*rand())
 }
 const tx=-88,tz=-depot-45
 b(0xb7835e,tx,2,tz,10,39,11);b(0x473f3c,tx,21,tz,11,1.9,12)
 for(let i=-1;i<=1;i++)b(0x1d3541,tx+i*2.6,17.5,tz+5.56,1.4,4,.1)
 stone.tree(0x314755,tx,34,tz,17.4,25)
 stone.drum(0xfab653,tx,47,tz,.41,5)
 for(const [r,color,d] of [[3.8,0x27363d,5.7],[3.29,0xffda8a,5.87]]){
  stone.b(color,tx,10,tz+d,r,.26,r,Math.PI/2,0,0,new T.CylinderGeometry(.5,.5,1,24))
 }
 for(const a of [.4,2.23])b(0x192a34,tx-.55*Math.sin(a),10+.55*Math.cos(a),tz+6.08,.16,1.22,.14,0,0,a)
 // Rail viaduct, seven stone arches across the inlet plus the platform quay.
 for(let s of [-1,1])for(let i=0;i<10;i++){
  const x=s*(44+i*26),z=-depot-6
  b(0x675f57,x,-20.7,z,26,4.3,9)
  b(0x59545a,x+s*12.9,-30,z,4.7,19,8)
  for(let j=-5;j<=5;j++){
   let angle=j*.282
   b(j%2?0x826f60:0x9b8975,x+10.6*Math.sin(angle),-32.9+10.6*Math.cos(angle),z,3.23,2.1,8.35,0,0,-angle)
  }
 }
 b(0x70655c,0,-28,-depot+1,68,19,15)
 for(let j=-5;j<=5;j++)b(0x98816e,j*6.58,-28.1,-depot+8.7,.91,19.2,.74)
 // Two asymmetric wooded headlands, with boathouses and timber jetties.
 for(const s of [-1,1]){
  for(let i=0;i<24;i++){
   let z=-206+i*7.5, edge=(s===1?78:55)+21*Math.sin(i*.26+s*1.72),y=-27+rand()*6
   let x=(edge+34)*s
   b(0x3e5051,x,y-10,z,69,20,10,0,s*.075,0)
   b(0x57524d,x-s*34,y-12,z,8+rand()*9,19,11,0,rand(),s*.22)
   for(let k=0;k<6;k++)pine(x-s*(31-rand()*42),y-.83,z+rand()*7,6+rand()*13)
   if(i===1||i===8)house(x-37*s,y-2,z,8,2,3+i)
  }
  for(let i=0;i<5;i++){
   let x=s*(21+i*4),z=-46+i*5
   b(0x455153,x,-29,z,10,30,11,0,.29,.14*s)
   pine(x,-14,z,9+rand()*9)
  }
 }
 for(let j=0;j<12;j++){
  const z=-173+j*1.38
  b(0x917057,-39,-35.3,z,39,.42,1.24)
  if(!(j%3))b(0x5c4f3d,-20,-35,z,.54,3,.59)
 }
 // A foreground lookout ledge frames the distant settlement.
 for(let s of [-1,1]){
  b(0x3a4a42,s*8,-7.3,-9,7,6.4,10,0,.31,-.13*s)
  for(let j=0;j<17;j++)b(j%2?0x38454b:0x4d5956,s*(4.5+rand()*5),-5.3-rand()*2,-6-rand()*10,2+rand()*2,3.8,2+rand()*2,.24,rand(),s*.29)
  for(let i=0;i<7;i++)pine(s*(6.5+rand()*5),-4.4,-8-rand()*6,2.7+rand()*3.7)
 }
 // Weathered masonry below the opening, with a metal drip edge.
 b(0x282f34,0,-1.68,-2.17,11,1.1,.64)
 b(0x5e4c3d,0,-1.118,-2.16,11,.062,.69)
 b(0x292926,0,-1.07,-2.49,11,.054,.036)
 for(let j=-8;j<=8;j++)b(0x392d23,j*.48,-1.083,-2.16,.008,.012,.69)
 for(let s of [-1,1]){
  b(0x2b353a,1.95*s,-.53,-2.22,.19,2.16,.39)
  b(0x101c21,1.95*s,-.4,-2.18,.209,.51,.49)
  windows(0xf4a454,1.95*s,-.55,-1.926,.167,.035,.013)
 }
 for(let i=-18;i<=18;i++)b(0x574e44,i*1.8,-19.72,-depot+8.65,1.74,1.07,.25)
 for(let i=0;i<7;i++){
  b(0x514a45,0,-21.29-i*2,-depot+8.518,66,.07,.09)
  b(0x49403c,i*1.68-4,-20.25,-depot+9,.1,1.81,.13)
 }
 b(0x343a3e,0,-19.1,-depot+8.86,68,.29,.58)
 b(0xb99263,0,-18.73,-depot+8.9,68,.25,.36)

 const rocks=stone.finish(),leaves=fir.finish(),lights=glow.finish()
 leaves.userData.surface='leaf';lights.userData.surface='light'
 rocks.name='Viaduct and village';leaves.name='Pines';lights.name='Evening lights'
 const beacon=group(world,'Beacon flare')
 return {world,beacon}
}
