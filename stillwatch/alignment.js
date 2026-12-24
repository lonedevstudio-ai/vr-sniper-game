import {Euler,Quaternion,Vector3} from './three.module.min.js'
const key='stillwatch.hand-fit.1'
const blank=()=>[0,0,0,0,0,0]
const clone=pair=>pair.map(a=>a.slice())
const clamp=(n,max)=>Math.min(max,Math.max(-max,n))
const wrap=n=>((n+540)%360)-180
const axis=n=>Math.abs(n||0)>.24?Math.sign(n)*(Math.abs(n)-.24)/.76:0
const rad=Math.PI/180
export function makeAlignment(){
 let saved=[blank(),blank()],data,hand=1,moving=false,open=false,persistent=true,configured=false
 const rot=new Quaternion(),euler=new Euler(),offset=new Vector3()
 try{
  const pair=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(pair)&&pair.length===2&&pair.every(h=>Array.isArray(h)&&h.length===6&&h.every((n,i)=>Number.isFinite(n)&&Math.abs(n)<=(i<3?180:100)))){saved=pair;configured=true}
 }catch{persistent=false}
 data=clone(saved)
 function begin(){open=true;moving=false;data=clone(saved)}
 function close(save){
  if(save){
   configured=true;saved=clone(data)
   try{localStorage.setItem(key,JSON.stringify(saved));persistent=true}catch{persistent=false}
  }else data=clone(saved)
  open=false
 }
 function adjust(dt,events,la,ra){
  if(events.lGrip)hand=0
  if(events.rGrip)hand=1
  if(events.mode)moving=!moving
  if(events.y){data[hand]=blank();return}
  const v=data[hand]
  if(events.x)v[2]=wrap(v[2]+180)
  const horiz=axis(ra[2]),vert=axis(ra[3]),turn=axis(la[2]),depth=axis(la[3])
  if(moving){
   v[3]=clamp(v[3]+horiz*dt*45,100)
   v[4]=clamp(v[4]-vert*dt*45,100)
   v[5]=clamp(v[5]+depth*dt*45,100)
  }else{
   v[0]=wrap(v[0]-vert*dt*65)
   v[1]=wrap(v[1]-turn*dt*65)
   v[2]=wrap(v[2]-horiz*dt*65)
  }
 }
 // Always apply corrections to a fresh raw grip pose, never to last frame's result.
 function apply(obj,i){
  if(!obj)return
  const v=data[i]
  obj.position.add(offset.set(v[3],v[4],v[5]).multiplyScalar(.001).applyQuaternion(obj.quaternion))
  rot.setFromEuler(euler.set(v[0]*rad,v[1]*rad,v[2]*rad,'YXZ'))
  obj.quaternion.multiply(rot).normalize()
  obj.updateMatrixWorld()
 }
 function draw(c,hasLeft,hasRight){
  const gold='#ffbc70',white='#fff6df',muted='#bfced1',ink='#0e191f'
  c.save()
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function print(t,x,y,size,col=white,bold=600,max=1100){
   c.fillStyle=col;c.font=bold+' '+size+'px Arial';c.textAlign='center';c.fillText(t,x,y,max)
  }
  rect(0,0,1200,660,ink)
  rect(0,0,1200,6,gold)
  print('STILLWATCH     /     CONTROLLER SETUP',600,50,22,gold)
  print('Check your hands',600,113,54)
  print('Thumbs up, palms facing each other. Orange marks belong on the backs.',600,162,28,muted,500)
  print(hasLeft&&hasRight?'Squeeze the side grip on the hand you want to adjust.':'Pick up both controllers and hold them in view.',600,214,32)
  for(let i=0;i<2;i++){
   const x=320+i*560,on=i===hand,tracked=i?hasRight:hasLeft
   rect(x-263,241,526,114,on?gold:'#3a4c53')
   rect(x-260,244,520,108,on?'#352e29':'#18272e')
   print((i?'RIGHT':'LEFT')+(tracked?(on?'   /   SELECTED':''):'   /   UNTRACKED'),x,287,30,on?gold:white)
   const v=data[i].map(Math.round)
   print(moving?'X  '+v[3]+'       Y  '+v[4]+'       Z  '+v[5]+' mm':'Tilt  '+v[0]+'°      Turn  '+v[1]+'°      Roll  '+v[2]+'°',x,331,26,muted)
  }
  print('X   Flip glove                      Y   Reset selected hand',600,405,31,gold)
  print(moving?'Right stick moves sideways and up or down. Left stick moves in or out.':'Right stick tilts and rolls the glove. Left stick turns it sideways.',600,454,28,white,500)
  print('Click the left stick to adjust '+(moving?'rotation.':'position.'),600,494,25,muted,500)
  rect(58,527,1084,2,'#34454b')
  rect(635,550,446,70,gold)
  print('A    Save & continue',858,596,32,ink,800)
  print('B    Cancel changes',345,596,31)
  print(persistent?'Press B during the mission to reopen this check.':'Browser storage is unavailable. Changes last for this session.',600,644,22,muted)
  c.restore()
 }
 return {begin,close,adjust,apply,draw,get configured(){return configured},get open(){return open},get values(){return clone(data)},get selected(){return hand}}
}
