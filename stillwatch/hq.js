import * as T from './three.module.min.js'
import {V,kit,screen,group,sign} from './scenery.js'
import {makeRifle} from './rifle.js'
const teal=0x4cebd5,gold=0xffb24f,ink=0x121e24,edge=0x525c59
const colours=[teal,gold,0xb990ff]
const axes=x=>Math.abs(x||0)<.2?0:(x-Math.sign(x)*.2)/.8
export function headquarters(rig){
 const world=group(rig,'Headquarters'),building=group(world,'Operations hangar')
 const deck=kit(building),lamps=kit(building,false),b=deck.b,l=lamps.b
 // Eye-level station. The shell can be lowered independently in seated mode.
 b(ink,0,-1.68,0,9,.1,9);b(0x1c2d33,0,2,0,9,.18,9)
 for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)b((x+z)%2?0x344044:0x303b3d,x,-1.629,z,.989,.015,.989)
 for(let i=-4;i<=4;i++){
  b(ink,i,1.89,0,.093,.18,9)
  b(0x344043,i,.15,4.45,.989,3.6,.12)
  for(const s of [-1,1])b(0x273740,4.45*s,.15,i,.12,3.6,.99)
 }
 for(const s of [-1,1]){
  for(let z=-4;z<=4;z+=2){
   b(ink,4.3*s,.09,z,.29,3.7,.19)
   b(0x3c4746,4.1*s,1.59,z,.24,1.6,.21,0,0,s*1.1)
   l(0xffdeaf,2.3*s,1.765,z,1.42,.06,.12)
   b(ink,2.3*s,1.82,z,1.58,.07,.26)
   l(0xffb55a,4.12*s,-1.49,z,.04,.026,1.75)
  }
  b(0x34454d,3.86*s,.1,-4.22,1.3,3.7,.26)
  b(ink,3.19*s,.1,-4.15,.15,3.68,.42)
  for(const z of [-3.7,-.5,3])b(0xb67135,1.51*s,-1.618,z,.046,.006,1.6)
  for(let j=0;j<3;j++){
   let z=1.1+j*.74
   b(ink,3.99*s,-.39,z,.65,2.48,.73)
   b(0x435252,3.65*s,-.39,z,.04,2.33,.69)
   for(let k=0;k<5;k++)b(ink,3.62*s,.5-k*.06,z,.04,.025,.36)
   b(ink,3.61*s,-.26,z+.2,.048,.29,.086)
   l(teal,3.58*s,-.14,z+.2,.02,.018,.04)
  }
 }
 b(0x344045,0,-1.14,-4.17,6.6,1,.34);b(ink,0,1.5,-4.17,6.5,1,.34)
 b(0x59544a,0,-.63,-4,6.5,.12,.57)
 for(const x of [-2.2,2.2])b(ink,x,.2,-4.13,.11,2,.15)
 for(const x of [-.69,.69]){b(ink,x,-.2,4.3,1.37,2.87,.2);b(edge,x,-.24,4.16,1.26,2.57,.07);l(gold,x*.16,-.26,4.11,.04,1.96,.02)}
 for(let i=0;i<5;i++){
  const x=-3.25+(i%3)*.9,y=-1.33+Math.floor(i/3)*.55
  b(0x4b5441,x,y,3.36,.82,.5,.64);b(ink,x,y+.19,3.36,.85,.05,.66)
  for(let s of [-1,1])b(ink,x+s*.25,y,3.36,.05,.54,.66)
 }
 b(0x101b21,3.79,-.35,-1.57,.6,2.5,2.9)
 b(edge,3.45,-.81,-1.57,.72,.11,2.88)
 for(let j=0;j<3;j++){
  const gun=makeRifle(building);gun.setType(j);gun.setPreview(true)
  gun.root.position.set(3.41,.18-j*.33,-1.38)
  for(let s of [-1,1])b(0x70797a,3.45,.14-j*.33,-1.55+s*.25,.22,.042,.065)
 }
 for(let z of [-2.75,-1.75,-.75]){
  b(ink,-3.86,-1.03,z,.92,1.2,.99);b(edge,-3.86,-.43,z,.95,.07,.99)
  b(ink,-3.9,-.06,z,.1,.51,.87,0,0,.11);l(0x274b55,-3.837,-.06,z,.035,.43,.78,0,0,.11)
  for(let j=0;j<7;j++)l(j===2?gold:teal,-3.806-j*.006,-.21+.043*j,z,.01,.019,.09+.32*Math.abs(Math.sin(j+z)))
 }
 sign(building,'NORTH PASS    /    01',0,1.4,-3.98,3.1,.35)
 sign(building,'ARMOURY',3.46,.64,-1.57,1.45,.28,-Math.PI/2)
 sign(building,'OPERATIONS',-4.1,.72,-1.7,2.1,.32,Math.PI/2)
 deck.finish();lamps.finish()
 const booth=kit(world),lights=kit(world,false)
 booth.b(ink,0,-1.11,-.59,1.3,1.28,.53)
 booth.b(0x475252,0,-.49,-.61,1.54,.085,.75)
 booth.b(ink,0,-.445,-.61,1.51,.015,.72)
 lights.b(teal,0,-.49,-.229,1.27,.009,.008)
 for(const s of [-1,1])booth.b(edge,.69*s,-.45,-.58,.06,.075,.68)
 // Near row carries the cells. Matching target rings sit on the far row.
 const cells=colours.map((color,i)=>{
  const x=(i-1)*.325,home=V(x,-.366,-.335),dock=V(x,-.357,-.613)
  booth.drum(0x505c5f,x,-.434,-.613,.177,.028)
  booth.drum(ink,x,-.425,-.335,.139,.018)
  lights.drum(color,x,-.412,-.613,.154,.009)
  booth.drum(ink,x,-.405,-.613,.116,.009)
  const mesh=group(world,'Cell '+i),shell=kit(mesh),glow=kit(mesh,false)
  shell.drum(0x27333a,0,0,0,.08,.106);glow.drum(color,0,0,0,.082,.056)
  for(let s of [-1,1]){shell.drum(edge,0,s*.049,0,.092,.018);glow.drum(color,0,s*.06,0,.051,.005)}
  for(let j=0;j<=i;j++){
   shell.b(ink,(j-i/2)*.012,.064,0,.005,.003,.026)
   lights.b(color,x+(j-i/2)*.018,-.398,-.61,.008,.005,.03)
  }
  shell.finish();glow.finish();mesh.position.copy(home)
  return {mesh,home,dock,hand:null,docked:false}
 })
 booth.finish();lights.finish()
 const panel=screen(world,1.52,.65,0,.073,-1.305,1280)
 const {text,box}=panel
 let prev='',smooth=false,seated=false,latch=false,chosen=0,stage='',powered=0
 function redraw(){
  const key=[chosen,smooth,seated,stage,powered].join('/')
  if(key===prev)return
  prev=key
  const amber='#ffb862',ice='#b8cdce',mint='#76efd6'
  box(0,0,1280,550,'#0d1b22');box(0,0,1280,7,mint)
  text('STILLWATCH     /     HEADQUARTERS',48,61,31,mint)
  text('NORTH PASS     17:42',1232,61,28,ice,'right')
  text('The Crossing',46,151,79);text('MISSION   01',1232,142,35,amber,'right')
  text('X    '+['KESTREL    /    BOLT','OSPREY    /    SEMI','SHRIKE    /    SINGLE'][chosen],50,218,33)
  box(704,173,530,66,amber);text('RIGHT TRIGGER     Start briefing',969,218,30,'#0c191f','center',487)
  box(46,272,1188,2,'#456168')
  text(powered===3?'CONSOLE ONLINE':stage||'Use either grip to dock the matching cells.',48,330,35,mint)
  text(powered+' / 3',1234,330,34,mint,'right')
  text('Left stick    Move        Right stick    Turn        Y    Recenter',48,406,31)
  text('A    '+(smooth?'Smooth turning':'Snap turning')+'        Left stick click    '+(seated?'Seated':'Standing')+'        B    Hands',48,459,30,ice)
  text('Right stick click resets cells. Hold it on mission to return here.',48,512,27,ice)
  panel.refresh()
 }
 function drop(c,success){
  c.hand=null;c.docked=success;c.mesh.position.copy(success?c.dock:c.home);c.mesh.quaternion.identity()
 }
 function reset(full=false){
  for(const c of cells)if(full||c.hand)drop(c,false)
  powered=cells.filter(c=>c.docked).length;stage='';latch=false;redraw()
 }
 const pos=V(),d=V(),axis=V(0,1,0),local=V(),inv=new T.Quaternion()
 function update(head,L,R,lb,rb,la,ra,ev,dt,index){
  chosen=index
  if(ev.mode){seated=!seated;building.position.y=seated?.4:0}
  if(ev.a)smooth=!smooth
  if(ev.click)reset(true)
  rig.updateMatrixWorld(true)
  local.copy(head.position);rig.worldToLocal(local)
  let theta=0
  if(smooth)theta=axes(ra[2])*dt*1.85
  else if(!latch&&Math.abs(ra[2])>.69){theta=Math.sign(ra[2])*Math.PI/6;latch=true}
  if(Math.abs(ra[2]||0)<.32)latch=false
  if(theta){
   rig.position.sub(head.position).applyAxisAngle(axis,theta).add(head.position)
   rig.rotation.y+=theta
  }
  inv.copy(rig.quaternion).invert()
  d.set(0,0,-1).applyQuaternion(head.quaternion).applyQuaternion(inv);d.y=0;d.normalize()
  const dx=axes(la[2]),dz=axes(la[3]),k=dt*1.35/Math.max(1,Math.hypot(dx,dz))
  const bound=(val,max)=>T.MathUtils.clamp(val,-max,max)
  if(dx||dz){
   const a=bound(local.x+(-d.z*dx-d.x*dz)*k,2.85)
   const z=bound(local.z+(d.x*dx-d.z*dz)*k,2.84)
   const blocked=(x,z)=>Math.abs(x)<.93&&z<-.048&&z>-1.38
   const nx=blocked(a,local.z)?local.x:a,nz=blocked(nx,z)?local.z:z
   rig.position.add(pos.set(local.x-nx,0,local.z-nz).applyQuaternion(rig.quaternion))
  }
  rig.updateMatrixWorld(true)
  for(const [hand,buttons,pressed] of [[L,lb,ev.lGrip],[R,rb,ev.rGrip]]){
   if(!hand)continue
   pos.copy(hand.position);rig.worldToLocal(pos)
   let c=cells.find(c=>c.hand===hand)
   if(pressed&&!c){
    let best=.17
    for(const item of cells)if(!item.docked&&!item.hand){
     const distance=item.home.distanceTo(pos)
     if(distance<best){c=item;best=distance}
    }
    if(c)c.hand=hand
   }
   if(c){
    c.mesh.position.copy(pos)
    c.mesh.quaternion.copy(inv).multiply(hand.quaternion)
    if(!buttons[1]?.pressed)drop(c,c.dock.distanceTo(pos)<.146)
   }
  }
  powered=cells.filter(c=>c.docked).length
  const held=cells.find(c=>c.hand)
  stage=!held?'':held.mesh.position.distanceTo(held.dock)<.146?'Release to dock.':'Move the cell to its matching ring.'
  redraw()
 }
 reset()
 return {world,update,reset,cells,get count(){return powered}}
}
