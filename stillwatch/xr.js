import * as T from './three.module.min.js'
import {makeBody} from './body.js'
import {makeRifle} from './rifle.js'
import {makeAlignment} from './alignment.js'
import {makeMission} from './mission.js?v=2'
import {alps,group,kit,V} from './scenery.js?v=2'
import {headquarters} from './hq.js'
import {daylight,targetFor,offscreen} from './light.js'
import {optics,fieldOfView,zoomValue,shouldScope,sightLine} from './profile.js'
import {crossing} from './pass.js?v=2'
const rifles=['Kestrel','Osprey','Shrike']
export function setup(canvas,api,Renderer=T.WebGLRenderer){
 const renderer=new Renderer({alpha:true,antialias:true,xrCompatible:true})
 renderer.setSize(760,245);renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local')
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(75,1,.042,optics.far)
 const baseLights=group(scene,'Hangar lights')
 const sun=new T.DirectionalLight(0xffe0ba,2.05);sun.position.set(4,6,-4)
 baseLights.add(sun,new T.HemisphereLight(0xe2edff,0xb9a48f,1.67))
 const gun=makeRifle(scene),fit=makeAlignment(),mission=makeMission(),ctx=canvas.getContext('2d')
 const rig=group(scene,'World'),overlay=group(scene,'Briefing and fit')
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const board=new T.Mesh(new T.PlaneGeometry(2.5,1.375),new T.MeshBasicMaterial({map:tex}))
 board.position.set(0,.037,-1.84);overlay.add(board);overlay.visible=false
 const head=new T.Object3D(),left=new T.Object3D(),right=new T.Object3D()
 const origin=V(),dir=V(),inv=new T.Quaternion(),tmp=V()
 let body,hq,pass,session,initial=false,mode='hq',last=0,paint=0,clock=0,until=0,info='',type=0
 let rearm=true,heldBefore={},hold=0,pulling=false,zoom=false,outcome='',pending=false
 const handle=group(rig,'Extraction handle'),bar=kit(handle,false),start=V(-.225,-.335,-.45)
 bar.b(0xff8734,0,0,0,.193,.044,.049)
 for(const s of [-1,1])bar.b(0xfca644,.089*s,.044,0,.017,.092,.025)
 bar.finish();handle.visible=false
 const scopeCam=new T.PerspectiveCamera(fieldOfView(8),1,1.7,optics.far)
 const target=targetFor(renderer,768,768)
 const lens=new T.Mesh(new T.CircleGeometry(.082,80),new T.MeshBasicMaterial({map:target.texture}))
 const rim=new T.Mesh(new T.TorusGeometry(.084,.004,8,64),new T.MeshBasicMaterial({color:0x12202b,toneMapped:false}))
 lens.add(rim);lens.visible=false;gun.root.add(lens);lens.position.set(0,.16,.079)
 const reticle=document.createElement('canvas');reticle.width=reticle.height=768
 const ink=reticle.getContext('2d'),retTex=new T.CanvasTexture(reticle);retTex.colorSpace=T.SRGBColorSpace
 const overlayDisk=new T.Mesh(new T.CircleGeometry(.082,80),new T.MeshBasicMaterial({map:retTex,transparent:true,depthWrite:false,toneMapped:false}))
 overlayDisk.position.z=.0006;lens.add(overlayDisk)
 const hands=group(scene,'Body'),gaze=V(),axis=V(),back=V(),filtered=new T.Quaternion()
 let sky,light,power=8,auto=false,latch=false
 function dial(value){
  power=zoomValue(value);scopeCam.fov=fieldOfView(power);scopeCam.updateProjectionMatrix()
  ink.save();ink.clearRect(0,0,768,768);ink.translate(384,384)
  let gradient=ink.createRadialGradient(0,0,288,0,0,384)
  gradient.addColorStop(0,'#03091700');gradient.addColorStop(1,'#030917bc')
  ink.fillStyle=gradient;ink.fillRect(-384,-384,768,768);ink.fillStyle='#0c171d'
  for(let i=0;i<4;i++){
   ink.rotate(Math.PI/2);ink.fillRect(6,-1,355,2);ink.fillRect(283,-3,97,6)
   for(let j=1;j<12;j++){let h=j%4?5:9;ink.fillRect(j*22,-h,1.8,h*2)}
  }
  ink.fillStyle='#ff4923';ink.fillRect(-2,-2,4,4)
  ink.fillStyle='#101921de';ink.fillRect(-137,218,274,48);ink.fillStyle='#ffe6b3';ink.textAlign='center'
  ink.font='bold 30px monospace';ink.fillText(power+'×   /   280 m',0,252);ink.restore()
  retTex.needsUpdate=true
 }
 dial(optics.start)
 function pictures(list){
  const still=new T.OrthographicCamera(-.686,.686,.221,-.221,.01,8)
  still.position.set(-2,.24,-.38);still.lookAt(0,.05,-.24)
  gun.setPreview(true)
  try{list.forEach((el,i)=>{gun.setType(i);renderer.render(scene,still);el.src=renderer.domElement.toDataURL()})}
  finally{gun.setPreview(false);gun.setType(0)}
 }
 function build(){
  scene.background=new T.Color(0x10191f);body=makeBody(hands)
  sky=alps(rig);hq=headquarters(rig);pass=crossing(rig);light=daylight(renderer,scene,rig,pass)
 }
 function change(next){
  mode=next;clock=0;hold=0;until=0;info='';zoom=false;pulling=false;rearm=true
  handle.position.copy(start);handle.visible=next==='end'&&outcome==='win'
  hq.reset();hq.world.visible=next==='hq'
  pass.world.visible=next==='play'||next==='end';pass.debrief(next==='end'?outcome:'')
  gun.root.visible=false;lens.visible=false;overlay.visible=next==='brief'
  baseLights.visible=sky.visible=!pass.world.visible
  auto=latch=false
  if(next==='play'){mission.reset();gun.setType(type);dial(optics.start)}
  initial=true;paint=-100
 }
 function edges(lb,rb,L,R){
  let result={}
  for(const [src,buttons,keys] of [[L,lb,['spot','lGrip',null,'mode','x','y']],[R,rb,['fire','rGrip',null,'click','a','b']]]){
   for(let i=0;i<keys.length;i++){
    const k=keys[i];if(!k)continue
    const down=!!buttons[i]?.pressed
    result[k]=!!src&&heldBefore[k]===false&&down
    heldBefore[k]=src?down:undefined
   }
  }
  return result
 }
 function interrupt(){
  heldBefore={};rearm=true;hold=0;pulling=false;auto=false;lens.visible=false;handle.position.copy(start)
  gun.root.visible=false;gun.update(null,false,0);hq?.reset()
 }
 function centre(obj){
  obj.position.copy(head.position)
  dir.set(0,0,-1).applyQuaternion(head.quaternion)
  obj.rotation.y=Math.atan2(-dir.x,-dir.z);obj.updateMatrixWorld(true)
 }
 function say(s,sec=3){info=s;until=clock+sec}
 function magnify(){
  scopeCam.position.set(0,.16,0).applyQuaternion(gun.root.quaternion).add(right.position)
  scopeCam.quaternion.copy(gun.root.quaternion)
  offscreen(renderer,target,scene,scopeCam,[gun.root,pass.blind,pass.cue,hands])
 }
 function frame(ms,frame){
  if(!frame||!session)return
  const ref=renderer.xr.getReferenceSpace(),viewer=frame.getViewerPose(ref)
  if(!viewer||session.visibilityState==='hidden'||session.visibilityState==='visible-blurred'){interrupt();return}
  const dt=Math.max(0,Math.min(.065,(ms-last)*.001||.016));last=ms
  function copy(o,p){o.position.copy(p.transform.position);o.quaternion.copy(p.transform.orientation);o.updateMatrixWorld();return o}
  copy(head,viewer)
  if(initial){centre(rig);centre(overlay);initial=false}
  let L=null,R=null,lb=[],rb=[],la=[],ra=[]
  for(const control of session.inputSources){
   if(!control.gripSpace||!control.gamepad||control.hand)continue
   const p=frame.getPose(control.gripSpace,ref);if(!p)continue
   if(control.handedness==='left'){L=copy(left,p);lb=control.gamepad.buttons;la=control.gamepad.axes}
   if(control.handedness==='right'){R=copy(right,p);rb=control.gamepad.buttons;ra=control.gamepad.axes}
  }
  const ev=edges(lb,rb,L,R),held=!!lb[1]?.pressed,rightHeld=!!rb[1]?.pressed
  if(!R||!L){rearm=true;hq.reset();hold=0;pulling=false;handle.position.copy(start)}
  if(!fit.open&&ev.b){fit.begin();centre(overlay);interrupt();paint=-100}
  else if(fit.open){
   if(ev.a||ev.b){fit.close(ev.a);rearm=true;paint=-100}
   else fit.adjust(dt,ev,la,ra)
  }
  fit.apply(L,0);fit.apply(R,1)
  body.update(head,L,R,held,rightHeld,dt,fit.open||mode!=='play',mode==='hq'||fit.open)
  rig.visible=!fit.open&&mode!=='brief'
  overlay.visible=!rig.visible
  if(fit.open){
   baseLights.visible=true;gun.root.visible=false;gun.update(null,false,0)
   if(ms-paint>=30){fit.draw(ctx,!!L,!!R);paint=ms;tex.needsUpdate=true}
   renderer.render(scene,cam);return
  }
  baseLights.visible=!pass.world.visible
  const blocked=rearm||!L||!R
  if(rearm&&L&&R&&!held&&!rightHeld&&!rb[0]?.pressed&&!lb[0]?.pressed&&!rb[3]?.pressed)rearm=false
  if(!blocked){
   if(ev.y){centre(rig);centre(overlay);hq.reset()}
   if(mode!=='hq'){
    hold=rb[3]?.pressed?hold+dt:0
    if(hold>.9){change('hq');return}
   }
   if(mode==='hq'&&ev.x)type=(type+1)%3
   clock+=dt
  }
  if(mode==='hq'){
   if(!blocked){
    hq.update(head,L,R,lb,rb,la,ra,ev,dt,type)
    if(ev.fire){change('brief');return}
   }
  }else if(mode==='brief'){
   if(clock>=20||(!blocked&&ev.fire)){change('play');return}
   if(ms-paint>=33){api.brief(clock);paint=ms;tex.needsUpdate=true}
  }else if(mode==='end'){
   if(!blocked&&outcome==='win'){
    tmp.copy(L.position);rig.worldToLocal(tmp)
    if(ev.lGrip&&tmp.distanceTo(start)<.18)pulling=true
    if(!held){pulling=false;handle.position.copy(start)}
    if(pulling){
     handle.position.z=Math.max(start.z,tmp.z)
     if(handle.position.z>start.z+.156){change('hq');return}
    }
   }else if(!blocked&&ev.fire){change('play');return}
  }else{
   gun.root.visible=!!R
   if(!blocked&&ev.a)zoom=!zoom
   if(Math.abs(ra[3]||0)<.32)latch=false
   if(!blocked&&!latch&&Math.abs(ra[3]||0)>.62){
    dial(power-Math.sign(ra[3]));latch=true
   }
   if(R){
    gaze.set(0,0,-1).applyQuaternion(head.quaternion)
    axis.set(0,0,-1).applyQuaternion(R.quaternion)
    back.set(0,.16,.079).applyQuaternion(R.quaternion).add(R.position)
    auto=shouldScope(head.position,back,axis,gaze,auto)
    if(!lens.visible||blocked||filtered.angleTo(R.quaternion)>.18)filtered.copy(R.quaternion)
    else filtered.slerp(R.quaternion,1-Math.exp(-dt*(rightHeld?6:17)))
    gun.root.position.copy(R.position);gun.root.quaternion.copy(filtered);gun.root.updateMatrixWorld(true)
    origin.set(0,.16,0).applyQuaternion(filtered).add(R.position)
    dir.set(0,0,-1).applyQuaternion(filtered)
    inv.copy(rig.quaternion).invert();origin.sub(rig.position).applyQuaternion(inv);dir.applyQuaternion(inv)
   }else auto=false
   const visible=!blocked&&sightLine(origin,dir)
   const hit=pass.act(mission.actors(clock),clock,origin,dir,visible)
   const detail=mission.observe(hit,clock)
   if(!blocked&&ev.spot)say('Spotter   /   '+mission.spot(clock),4)
   const hint=gun.update(blocked?null:L,!blocked&&held,dt)
   if(!blocked&&ev.fire){
    if(!visible)say('Aim through the window.',1.5)
    else if(!gun.fire())say('Load your rifle first.',1.5)
    else{
     outcome=mission.resolve(hit,clock)
     if(outcome==='miss')say('Miss. The crowd is moving.')
     else{pass.cue.visible=false;change('end');return}
    }
   }
   pass.status(power+'×    '+rifles[type]+'    '+gun.status(),!L||!R?'Bring both controllers into view':blocked?'Release grips and triggers':hint,
    clock<until?info:detail||'Watch Relay 04 and Platform 2. Hold aim on each action.',mission.progress())
   light.update(clock,[gun.root,hands])
   lens.visible=(auto||zoom)&&!!R
   if(lens.visible)pass.cue.visible=false
   if(lens.visible)magnify()
  }
  renderer.render(scene,cam)
 }
 async function enter(){
  if(session||pending)return
  pending=true
  try{
   session=await navigator.xr.requestSession('immersive-vr')
   session.addEventListener('end',()=>{renderer.setAnimationLoop(null);interrupt();if(fit.open)fit.close(false);session=null;api.end()},{once:true})
   if(!body)build()
   type=api.selection();change('hq');last=performance.now()
   interrupt()
   if(!fit.configured)fit.begin()
   session.addEventListener('visibilitychange',()=>{if(session?.visibilityState!=='visible')interrupt()})
   await renderer.xr.setSession(session)
   renderer.xr.getReferenceSpace()?.addEventListener('reset',()=>{initial=true;interrupt()})
   api.begin();renderer.setAnimationLoop(frame)
  }catch(e){await session?.end();throw e}
  finally{pending=false}
 }
 return {pictures,enter,get stage(){return fit.open?'fit':mode},get selected(){return type},get docked(){return hq?.count}}
}
