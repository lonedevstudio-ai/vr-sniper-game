import {createViewer,centreY,crosshair} from './viewer.js'
import {zoomValue,pass,optics} from './profile.js'
import {makeMission} from './mission.js?v=2'
import {setup} from './xr.js?v=2'
const $=id=>document.getElementById(id), screen=$('scope'),c=screen.getContext('2d'), mission=makeMission(), img=document.createElement('canvas')
img.width=1200;img.height=660
const bg=img.getContext('2d'), ink='#10191e',paper='#fff6df',gold='#ffb76b',tau=Math.PI*2
let mode='',type=0,t=0,x=600,y=325,mag=0,action=0,zoom=false,feedback='',until=0,info='',flash=0,result='',active=false,vr,shots=0
const names=['Kestrel','Osprey','Shrike'], instructions=['Insert round','Seat magazine','Pull back','Push forward','Ready']
let view, power=optics.start, lastPointer=null, attempted=false
const cut=[
['Elias Venn','Rail contractor • Suspected saboteur','No facial image available. Identify Venn by his actions.'],
['Relay 04','First sign  /  Broken seal','Watch for someone breaking the orange seal on the relay cabinet.'],
['Platform 2','Second sign  /  Red beacon','Look for the same traveller signalling with a raised red beacon.'],
['Hold position','Protect the passengers','Hold aim for each sign. Confirm both and wait for a clear shot.']]
function text(s,x,y,size=26,color=paper,weight=600,align='left',max=1120){
 c.fillStyle=color;c.font=weight+' '+size+'px Arial';c.textAlign=align;c.fillText(s,x,y,max)
}
function rect(a,b,w,h,col){c.fillStyle=col;c.fillRect(a,b,w,h)}
function film(){
 let i=Math.min(3,Math.floor(t/5)),f=Math.min(5,t-5*i),k=1.07+f*.03
 let px=[600,310,865,600][i],py=i?342:255
 c.save();c.translate(600,330);c.scale(k,k);c.drawImage(img,-px,-py);c.restore()
 rect(0,0,1200,660,'#0c191ae3')
 for(let j=0;j<1200;j+=50)rect(j,0,1,660,'#e9faeb0d')
 for(let j=0;j<660;j+=50)rect(0,j,1200,1,'#e9faeb0d')
 c.save();c.globalAlpha=Math.min(1,f*3);c.translate(0,Math.max(0,20-f*50))
 rect(55,105,326,372,'#a1ada3')
 if(!i){
 c.fillStyle='#2a363b';c.beginPath();c.ellipse(218,250,76,102,0,0,tau);c.fill()
 c.beginPath();c.ellipse(218,464,161,122,0,Math.PI,tau);c.fill()
 rect(170,295,96,95,'#2a363b');rect(56,205,324,99,ink)
 text('NO IMAGE',218,265,29,gold,800,'center')
 }else{
 let w=220+f*5
 c.drawImage(img,px-w/2,py-w*.56,w,w*1.12,56,106,324,370)
 }
 rect(55,423,326,55,ink);text(['IDENTITY FILE','RELAY CABINET','EASTBOUND','NORTH PASS'][i],218,460,23,paper,700,'center')
 rect(55,110+(t*76)%307,326,2,gold)
 text('FIELD INTELLIGENCE    /    0'+(i+1)+'   OF   04',433,168,23,gold)
 text(cut[i][0].toUpperCase(),430,268,78,paper,900,'left',718)
 text(cut[i][1],434,326,32,paper,500)
 text('NORTH PASS     /     17:42     /     EYES ONLY',434,448,22,gold)
 c.restore()
 rect(0,510,1200,150,ink)
 text(cut[i][2],600,576,31,paper,500,'center')
 text(active?'RIGHT TRIGGER   Skip briefing       B   Hand setup':'OPERATION    /    THE CROSSING',600,625,21,gold,700,'center')
 rect(0,654,1200*t/20,6,gold);$('sub').textContent=cut[i][2]
}
function state(s){
 mode=s;t=0;until=0;flash=0;zoom=false;info='';x=600;y=centreY;power=optics.start;lastPointer=null
 for(let id of ['base','play','end','brief'])$(id).hidden=s!==id
 $('poster').hidden=s!=='base';$('view').className=s==='base'?'home':''
 $('back').hidden=s==='base';$('vr').hidden=!vr||s!=='base';$('loc').hidden=s!=='base'
 document.querySelector('main').className=s==='play'?'live':''
 $('help').textContent=s==='play'?'Tap to centre your aim. Open the scope, then drag for fine adjustments. Hold each observation for 1.25 seconds.':'For 3D headquarters, open this page in Quest Browser and select Enter VR.'
 if(s==='play'||s==='brief'){
 mission.reset();mag=0;shots=0;action=0;syncPower();updateAmmo()
 if(!attempted&&!active){
  attempted=true
  try{view=createViewer()}catch(e){console.warn('Starting reduced graphics mode',e)}
 }
 }
}
function say(msg,sec=4){feedback=msg;until=t+sec}
function updateAmmo(){
 $('ammo').textContent=names[type]+'  /  '+mag+(mag===1?' round':' rounds')
 $('extra').hidden=action!==1||mag>=(type===0?3:5)
 $('load').textContent=instructions[action];$('load').disabled=action===4
}
function reload(){
 if(action===4)return
 if(action===0){mag=1;action=type===2?3:1}
 else if(action===1)action=2
 else if(action===2)action=type===1?4:mag?3:0
 else action=4
 updateAmmo()
}
function fire(){
 if(mode==='brief'){state('play');return}
 if(mode==='end'){state('play');return}
 if(mode!=='play')return
 if(action!==4){say('Load your rifle first.',1.2);return}
 mag--;action=type===1?(mag?4:0):2;updateAmmo()
 shots++;let outcome=mission.resolve(trace(),t)
 if(outcome==='miss'){flash=.16;say('Missed. The crowd is moving. Recheck your view.',3);return}
 result=outcome==='win'?'Mission complete':outcome==='early'?'Identity unconfirmed':'Civilian hit'
 $('result').textContent=shots+' shot'+(shots===1?'':'s')+'   /   '+mission.progress()+' of 2 observations'
 $('title').textContent=result
 $('why').textContent=outcome==='win'?'Venn stopped. All ten civilians are safe.':outcome==='early'?'Watch both actions before firing.':'Check who is in front of your target before firing.'
 $('again').textContent=outcome==='win'?'Replay':'Retry';state('end')
}
function trace(){
 const actors=mission.actors(t)
 return view?view.trace(actors,t,x,y):mission.project(c,x,y,0,t,false)
}
function draw(dt){
 t+=dt
 if(mode==='brief'&&t>=20)state('play')
 if(mode==='brief'||mode==='base'){
  mission.draw(bg,mode==='base'?t+13:1)
  c.drawImage(img,0,0)
 }
 if(mode==='brief')film()
 if(mode==='play'){
  const ratio=zoom?power:0
  const hit=view?view.render(c,mission.actors(t),t,x,y,ratio):mission.project(c,x,y,ratio,t,true)
  info=mission.observe(hit,t)
  crosshair(c,x,y,ratio,pass.platform)
  $('clues').textContent=mission.progress()+' / 2 signs'
  $('intel').textContent=t<until?feedback:info||(zoom?'Relay 04 is on the left. Watch for the red beacon under the sign on the right.':'The platform is across the water. Open the scope to inspect it.')
  if(flash>0){rect(0,0,1200,660,'#ffffcc88');flash-=dt}
 }
 if(mode==='end'){
 rect(0,0,1200,660,ink);c.drawImage(img,0,0);rect(0,0,1200,660,'#091619bb')
 text(result.toUpperCase(),600,312,68,paper,900,'center')
 text($('why').textContent,600,380,29,gold,500,'center')

 }
}
function choose(n){type=n;document.querySelectorAll('.kit button').forEach((b,i)=>b.classList.toggle('active',i===n))
 $('message').textContent=['Load a magazine and cycle the bolt by hand.','Rack once. The next round feeds automatically.','Load one round directly into the open action.'][n]

}
document.querySelectorAll('.kit button').forEach((b,i)=>b.onclick=()=>choose(i))
$('start').onclick=()=>state('brief');$('again').onclick=$('skip').onclick=()=>state('play')
$('reset').onclick=$('back').onclick=$('home').onclick=()=>state('base')
$('extra').onclick=()=>{mag++;updateAmmo()};$('load').onclick=reload;$('fire').onclick=fire
function spot(){if(mode==='play')say('Spotter  /  '+mission.spot(t),4)}
function syncPower(){
 $('zoom').textContent=zoom?'Wide':'Scope '+power+'×'
 $('minus').hidden=$('plus').hidden=!zoom
 $('minus').disabled=power<=4;$('plus').disabled=power>=16
 $('plus').textContent=power+'× +'
}
function toggle(){zoom=!zoom;syncPower()}
function step(d){power=zoomValue(power+d);syncPower()}
$('spot').onclick=spot;$('zoom').onclick=toggle
$('plus').onclick=()=>step(1);$('minus').onclick=()=>step(-1)
function aim(e,down){
 if(mode!=='play')return
 const r=screen.getBoundingClientRect(),px=(e.clientX-r.left)*1200/r.width,py=(e.clientY-r.top)*660/r.height
 if(!zoom){x=px;y=py}
 else if(!down&&lastPointer){x+=(px-lastPointer.x)/power;y+=(py-lastPointer.y)/power}
 lastPointer={x:px,y:py}
 x=Math.min(1120,Math.max(80,x));y=Math.min(570,Math.max(90,y))
}
screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);aim(e,true)}
screen.onpointermove=e=>{if(e.buttons)aim(e,false)}
screen.onwheel=e=>{if(mode==='play'&&zoom){e.preventDefault();step(e.deltaY<0?1:-1)}}
window.addEventListener('keydown',e=>{
 if(mode!=='play'||e.target.tagName==='BUTTON'&&e.key===' ')return
 if(e.key.toLowerCase()==='f'&&!e.repeat)toggle()
 if(e.key==='+'||e.key==='=')step(1)
 if(e.key==='-')step(-1)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){x+=(e.key==='ArrowLeft'?-1:1)*(zoom?2/power:1);e.preventDefault()}
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){y+=(e.key==='ArrowUp'?-1:1)*(zoom?2/power:1);e.preventDefault()}
})
state('base');choose(0)
document.querySelectorAll('.kit img').forEach((el,i)=>{
 const tone=['#aa976f','#818e8f','#c68356'][i]
 el.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100">
 <g stroke="#111a1f" stroke-width="2" fill="#839195"><path d="M104 40H389V48H104z"/><path d="M360 35h38v17h-38zM167 25h9v19h-9zM130 25h10v19h-10z" fill="#526068"/>
 <path fill="${tone}" d="M7 44L46 38H80L121 44H${i===1?304:260}L250 59H149L116 87H98L104 57L12 80Z"/>
 <path d="M6 41H16V83H6zM90 37H207V50H90zM100 12H123V30H100zM123 15H176L198 7H217V33H194L177 26H123Z" fill="#475458"/>
 <path d="M144 12H161V30H144zM204 6H215V33H204Z" fill="#a9b0a5"/>
 ${i!==2?'<path d="M152 58H184L189 '+(i?92:78)+'H158Z" fill="#657174"/>':''}
 <path d="M23 48H75L26 67Z" fill="#253138"/><circle cx="118" cy="44" r="5" fill="#e6ae63"/>
 <path d="M211 50h37M211 54h37M369 38v11M379 38v11M389 38v11" stroke="#20292c" stroke-width="4"/></g></svg>`)
})
let last=0
function tick(ms){
 requestAnimationFrame(tick)
 if(!active&&ms-last>30){draw(Math.min(.1,(ms-last)/1000));last=ms}
}
requestAnimationFrame(tick)
try{
 if(!navigator.xr||!await navigator.xr.isSessionSupported('immersive-vr'))throw new Error('Flat view')
 vr=setup(screen,{
   selection:()=>type,begin(){active=true;mission.reset()},
   brief(time){t=time;mission.draw(bg,1);film()},
   end(){active=false;state('base');choose(vr.selected);$('help').textContent='Return to HQ with Enter VR. Your hand settings stay in this browser.'}
 })
 try{vr.pictures(document.querySelectorAll('.kit img'))}catch{}
 $('start').textContent='Preview briefing';$('start').classList.remove('hot');$('vr').classList.add('hot')
 $('help').textContent='Use both controllers. Press A to confirm your hands, then the right trigger in HQ to start.'
 $('vr').hidden=false
 $('vr').onclick=async()=>{
   $('vr').disabled=true
   try{await vr.enter()}
   catch(e){$('message').textContent='VR could not start. '+e.message;$('help').textContent='Allow VR access in Quest Browser and select Enter VR again.'}
   finally{$('vr').disabled=false}
 }
}catch(e){
 if(e.message!=='Flat view')$('help').textContent='VR unavailable here. Open this link directly in Quest Browser with WebGL enabled.'
}
