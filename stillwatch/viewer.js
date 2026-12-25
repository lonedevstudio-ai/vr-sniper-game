import * as T from './three.module.min.js'
import {crossing} from './pass.js?v=2'
import {daylight} from './light.js'
import {fieldOfView,pass,optics} from './profile.js'

const focal=m=>330/Math.tan(fieldOfView(m)*Math.PI/360)
// Screen coordinates are stored at 1x, keeping the same sight line across every zoom change.
const base=focal(1)
export const centreY=330+base*17/pass.platform
export function createViewer(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
 renderer.setSize(1200,660,false)
 const scene=new T.Scene(),rig=new T.Group()
 scene.add(rig)
 const crossingScene=crossing(rig),light=daylight(renderer,scene,rig,crossingScene)
 crossingScene.blind.visible=false
 const camera=new T.PerspectiveCamera(optics.base,1200/660,.65,optics.far)
 const dir=new T.Vector3(),eye=new T.Vector3()
 function point(x,y){
  return dir.set((x-600)/base,(330-y)/base,-1).normalize()
 }
 function trace(actors,t,x,y){
  const goal=point(x,y)
  const ok=Math.abs(goal.x/goal.z)<.96&&Math.abs(goal.y/goal.z)<.45
  const actor=crossingScene.act(actors,t,eye,goal,ok)
  crossingScene.cue.visible=false
  return actor
 }
 function render(target,actors,t,x,y,ratio){
  const actor=trace(actors,t,x,y)
  camera.fov=fieldOfView(ratio||1);camera.updateProjectionMatrix()
  camera.lookAt(ratio?dir:point(600,330))
  light.update(t)
  renderer.render(scene,camera)
  target.drawImage(renderer.domElement,0,0)
  return actor
 }
 return {render,trace}
}
export function crosshair(c,x,y,m,range){
 c.save();c.textAlign="left"
 const W=1200,H=660
 if(m){
  x=W/2;y=H/2
  const fall=c.createRadialGradient(x,y,186,x,y,335)
  fall.addColorStop(0,'#04101600');fall.addColorStop(.8,'#02101635');fall.addColorStop(.965,'#010509d8');fall.addColorStop(1,'#04090d')
  c.fillStyle=fall;c.fillRect(0,0,W,H)
  c.strokeStyle='#8a948d';c.lineWidth=1.3;c.beginPath();c.arc(x,y,327,0,Math.PI*2);c.stroke()
  c.fillStyle='#edc38e';c.textAlign='center';c.font='bold 25px monospace';c.fillText(m+'×',140,329);c.fillText(range+' m',1060,329)
  c.fillStyle='#849e9d';c.font='16px monospace';c.fillText('OPTIC',140,360);c.fillText('PLATFORM',1060,360)
 }else{
  c.fillStyle='#14202bd4';c.fillRect(25,24,310,49)
  c.fillStyle='#ffe0ad';c.font='bold 20px monospace';c.fillText('NORTH PASS   /   '+range+' m',42,56)
  c.fillStyle='#ffe5b8';c.textAlign='center';c.font='bold 17px monospace';c.shadowColor='#14202b';c.shadowBlur=5
  c.fillText('PLATFORM 2',600,centreY-38)
  c.strokeStyle='#ffe2a4';c.lineWidth=2;c.beginPath();c.moveTo(594,centreY-28);c.lineTo(600,centreY-22);c.lineTo(606,centreY-28);c.stroke()
 }
 c.translate(x,y)
 for(let axis=0;axis<4;axis++){
  c.rotate(Math.PI/2)
  c.fillStyle=m?'#081116df':'#101923';c.fillRect(5,-.85,m?301:17,1.7)
  if(m){
   for(let i=1;i<=13;i++){const h=i%4?4:9;c.fillRect(i*18,-h,1.2,h*2)}
   c.fillRect(253,-2.7,62,5.4)
  }else{c.fillStyle='#ffcc7e';c.fillRect(6,-.55,15,1.1)}
 }
 c.fillStyle='#ff522e';c.beginPath();c.arc(0,0,1.45,0,Math.PI*2);c.fill()
 c.restore()
}
