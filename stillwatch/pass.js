import * as T from './three.module.min.js'
import {V,kit,screen,group,sign} from './scenery.js'
const navy=0x182834,gray=0x42535a,amber=0xffb85c
const xAt=x=>(x-600)*.019,zAt=y=>-16+(y-455)*.035,floor=-3.6
export function crossing(rig){
 const world=group(rig,'North Pass • Platform 2'),outside=group(world,'Station'),blind=group(world,'Observation room')
 const land=kit(outside),light=kit(outside,false),b=land.b,l=light.b
 b(0x7c6961,0,floor-.21,-13,43,.4,12)
 for(let i=-45;i<=45;i++)b(0x635651,i*.56,floor,-13,.013,.009,11.9)
 for(let i=0;i<13;i++)b(0x655554,0,floor,-18.6+i*.9,43,.01,.015)
 b(amber,0,floor,-18.39,43,.024,.11)
 b(0x37404a,0,floor-.6,-23.4,54,.48,8.8)
 for(let x=-24;x<25;x+=.6)b(0x52433b,x,floor-.31,-20.8,.18,.14,2.7)
 for(let s of [-1,1])b(0x596066,0,floor-.19,-20.8+s*.78,56,.12,.11)
 b(0x475056,0,-3.4,-24,70,1.7,1)
 for(let j=-1;j<=1;j++){
  b(0x353942,j*12,0,-22,.14,9,.16)
  b(gray,j*12,3.7,-21.4,.12,.1,1.6)
 }
 for(let y of [2.9,3.65])b(navy,0,y,-20.7,59,.032,.032)
 for(let x of [-10,-6.9,7.5,11]){
  land.drum(navy,x,-1.72,-17.8,.1,3.75)
  land.drum(gray,x,-3.19,-17.8,.23,.8)
  land.drum(navy,x,.11,-17.8,.45,.09);land.tree(navy,x,.65,-17.8,.71,.38)
  light.drum(0xffdd93,x,.32,-17.8,.35,.37)
 }
 for(const x of [-8,8.5]){
  for(let j=0;j<4;j++)b(0x86503a,x,-3.16,-16.82+j*.12,2.7,.08,.103)
  for(let j=0;j<3;j++)b(0x86503a,x,-3+j*.15,-16.92,2.7,.13,.067)
  for(let s of [-1,1])b(navy,x+s,-3.21,-16.88,.105,.82,.11)
 }
 // A cabin, a signal cabinet and the platform board are actual landmarks.
 b(0x263944,-13,-1.4,-15,6.2,4.8,6.5)
 for(let x=-15;x<-10.5;x+=.81){
  l(0xffc472,x,-1.75,-11.7,.67,1.7,.04);b(navy,x,-1.8,-11.65,.78,.06,.05)
 }
 b(navy,-12.6,1.03,-15,8,.39,7.8,0,0,-.13)
 sign(outside,'NORTH   PASS',-12.32,.14,-11.62,4.6,.65)
 b(navy,-4.88,-2.62,-16.15,.72,1.95,.53)
 b(0x627076,-4.88,-2.61,-15.856,.62,1.79,.06)
 for(let k=0;k<4;k++)b(navy,-4.88,-3.2+k*.07,-15.807,.4,.029,.03)
 l(0xff652e,-4.62,-2.35,-15.786,.116,.27,.037)
 sign(outside,'RELAY 04',-4.88,-1.94,-15.79,.65,.18)
 for(let x of [4.7,7.1])b(navy,x,-1.94,-17.59,.088,3.33,.085)
 sign(outside,'2    EASTBOUND',5.9,-.67,-17.5,3.03,.72)
 land.finish();light.finish()
 const train=group(outside,'Eastbound train'),car=kit(train),windows=kit(train,false)
 for(let j=0;j<4;j++){
  let x=j*7
  car.b(0xb79782,x,-2.05,0,6.91,2.51,2.18)
  car.b(0x723833,x,-2.68,0,6.94,.42,2.23)
  car.b(navy,x,-.78,0,6.83,.14,2.12)
  for(let k=-3;k<=3;k++){
   car.b(navy,x+k*.87,-1.71,1.1,.775,1.01,.07)
   windows.b(k%3?0xffcf91:0xe0a574,x+k*.87,-1.71,1.15,.694,.913,.02)
   if(k%2)car.b(gray,x+k*.87,-2,1.18,.31,.34,.03)
  }
  for(let s of [-1,1])car.b(navy,x+s*2,-3.46,0,1.3,.5,1.92)
 }
 car.finish();windows.finish();train.position.z=-20.91
 const room=kit(blind),lamp=kit(blind,false)
 room.b(0x414546,0,-1.31,0,6,.13,6)
 room.b(navy,0,1.87,0,6,.19,6)
 room.b(0x303739,0,.2,2.5,6,3.4,.24)
 room.b(0x374349,0,1.33,-1.49,6,1.22,.29)
 room.b(0x354045,0,-1.06,-1.49,6,.66,.31)
 room.b(0x5a4d40,0,-.72,-1.4,6,.074,.46)
 for(const s of [-1,1]){
  room.b(0x323d42,2.8*s,.12,0,.21,3.4,6)
  room.b(0x253036,s*2.17,.06,-1.5,1.38,3.21,.34)
  lamp.b(0xffb75e,s*1.47,.02,-1.32,.024,1.39,.03)
  for(let j=0;j<4;j++)room.b(navy,2.62*s,.3,-1+j,.2,3.1,.12)
  room.b(0x374246,2*s,-.86,-.81,.88,.74,.95)
  for(let k=0;k<5;k++)room.b(0x1e292c,2*s,-.85+k*.08,-.317,.69,.017,.027)
 }
 room.finish();lamp.finish()
 const hud=screen(blind,2.02,.24,0,-.572,-1.11,1536,0,-.29)
 const result=screen(blind,2.15,.69,0,.035,-1.26,1152)
 result.mesh.visible=false
 const board=screen(blind,2.15,.27,0,.636,-1.255,1344,0,.19)
 let last='',old=''
 function status(name,hint,intel,count){
  if(last!==name+hint){
   last=name+hint;hud.box(0,0,hud.w,hud.h,'#101c22')
   hud.text(name+'      /      LT   Spotter      A   Scope      B   Hands      Y   Centre',768,60,39,'#ffc178','center',1480)
   hud.text(hint,768,139,51,'#fff4e0','center',1480);hud.refresh()
  }
  if(old!==intel+count){
   old=intel+count;board.box(0,0,board.w,board.h,'#0b1c23')
   board.text('NORTH PASS     /     OBSERVATIONS   '+count+' OF 2',672,55,32,'#ffb867','center')
   board.text(intel,672,125,42,'#f5ecd5','center',1295);board.refresh()
  }
 }
 function debrief(outcome){
  result.mesh.visible=!!outcome
  if(!outcome)return
  result.box(0,0,result.w,result.h,'#0c1b21')
  result.text('STILLWATCH    /    THE CROSSING',576,60,31,'#ffba6e','center')
  result.text(({win:'Venn stopped',early:'Identity unconfirmed',civilian:'Civilian hit'})[outcome],576,158,72,'#fff2dc','center')
  result.text(({win:'Ten civilians safe. Pull the orange handle to extract.',early:'Confirm both actions before you fire.',civilian:'Wait for a clear view before firing.'})[outcome],576,244,36,'#eddcbb','center')
  result.text(outcome==='win'?'LEFT GRIP     Pull towards you':'RIGHT TRIGGER    Retry          RIGHT STICK    Hold for HQ',576,323,30,'#7de9d4','center')
  result.refresh()
 }
 const people=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.9}),340)
 people.frustumCulled=false;outside.add(people)
 const m=new T.Object3D(),col=new T.Color(),bounds=new T.Box3(),pt=V(),ray=new T.Ray()
 let index=0,hit=null,nearest=Infinity,current=null
 function part(c,x,y,z,w,h,d,rx=0,rz=0,solid=true){
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);m.updateMatrix()
  people.setMatrixAt(index,m.matrix);people.setColorAt(index++,col.set(c))
  if(!solid)return
  const H=h*Math.abs(Math.cos(rx))+d*Math.abs(Math.sin(rx)),D=d*Math.abs(Math.cos(rx))+h*Math.abs(Math.sin(rx))
  bounds.min.set(x-w/2,y-H/2,z-D/2);bounds.max.set(x+w/2,y+H/2,z+D/2)
  if(ray.intersectBox(bounds,pt)){
   const dist=ray.origin.distanceTo(pt)
   if(dist<nearest){nearest=dist;hit=current}
  }
 }
 const cue=new T.Mesh(new T.RingGeometry(.043,.063,24),new T.MeshBasicMaterial({color:0xff712c,depthTest:false,toneMapped:false}))
 cue.renderOrder=10;outside.add(cue)
 const centre=new T.Mesh(new T.CircleGeometry(.012,12),new T.MeshBasicMaterial({color:0xffffff,depthTest:false}))
 centre.renderOrder=11;cue.add(centre)
 function act(actors,t,origin,direction,tracked){
  train.position.x=(t*2.4+13)%86-51
  index=0;hit=null;nearest=Infinity;ray.set(origin,direction)
  for(const a of actors){
   current=a
   let x=xAt(a.x),z=zAt(a.y),y=floor+a.bob*.016
   if(Math.abs(x)>13)continue
   const k=a.kind,s=a.dir,skin=[0xc78562,0x955638,0xd6a27e,0xc27f58][a.id%4]
   const stride=a.walk?Math.sin(t*5+a.id)*.42:.05
   part(0x453e42,x,floor+.017,z,.61,.018,.38,0,0,false)
   for(const side of [-1,1]){
    const swing=side*stride
    part(navy,x+side*.092+swing*.32,y+.38,z+side*.06,.139,.73,.164,0,swing)
    part(0x17212b,x+side*.092+swing*.67+s*.04,y+.062,z+side*.06,.21,.12,.19)
   }
   const coat=k==='coat'
   part(a.col,x,y+1.02,z,.42,coat?.83:.685,.281)
   part(a.accent,x,y+1.391,z,.435,.093,.291)
   part(skin,x,y+1.556,z,.252,.277,.248)
   part(0x2a2527,x-s*.069,y+1.623,z,.17,.186,.267)
   part(skin,x+s*.129,y+1.55,z,.062,.067,.085)
   part(k==='staff'?a.accent:a.col,x,y+1.72,z,.304,.129,.292)
   part(navy,x+s*.037,y+1.67,z,.354,.044,.301)
   if(k==='staff')part(a.accent,x,y+1.11,z,.429,.068,.291)
   if(k==='bag')part(0x57523b,x-s*.227,y+1.06,z,.2,.58,.326)
   if(k==='case')part(0x4d3531,x-s*.33,y+.31,z+.09,.31,.56,.217)
   part(a.col,x-s*.208,y+1.054,z-.08,.136,.569,.145,0,stride)
   const wave=a.clue===2,work=a.clue===1
   const hx=x+s*(wave?.39:work?.452:k==='phone'?.167:.3),hy=y+(wave?1.93:work?1.25:k==='phone'?1.558:.86)+(a.clue?Math.sin(t*5)*.043:0)
   const ax=x+s*.168,ay=y+1.331
   part(a.col,(hx+ax)*.5,(hy+ay)*.5,z+.16,.139,Math.hypot(hx-ax,hy-ay),.142,0,-Math.atan2(hx-ax,hy-ay))
   part(0x212932,hx,hy,z+.16,.112,.126,.122)
   if(wave){part(navy,hx,hy+.08,z+.16,.086,.19,.092);part(Math.sin(t*9)>0?0xff3320:0x9c0b0b,hx,hy+.206,z+.16,.155,.151,.149)}
   if(work)part(0xff752e,hx+s*.024,hy-.116,z+.16,.069,.159,.06)
   if(k==='phone')part(0xa22c29,hx,hy+.046,z+.241,.089,.218,.043)
   if(k==='map')part(0xe4d3ac,hx,hy+.15,z+.2,.44,.285,.021,.28)
  }
  people.count=index;people.instanceMatrix.needsUpdate=true;people.instanceColor.needsUpdate=true
  cue.visible=tracked&&direction.z<-.14
  let dist=hit?nearest:Math.min(25,Math.abs((-16-origin.z)/direction.z)||16)
  ray.at(dist-.07,cue.position);cue.scale.setScalar(dist/16)
  return cue.visible?hit:null
 }
 return {world,blind,outside,status,act,debrief,cue}
}
