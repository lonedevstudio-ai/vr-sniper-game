import {atX,atZ,pass,fieldOfView} from "./profile.js"
// North Pass. Geometry and events share one clock so the closest traveller
// under the reticle is also the one affected by a shot.
export function makeMission(){
 let c,back,front,mask,focus,start,last,alert=-100,seed
 const {sin,cos,PI,abs,floor}=Math, tau=PI*2
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function dot(x,y,r,col,ry=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill()}
 function poly(col,...p){c.fillStyle=col;c.beginPath();c.moveTo(...p.slice(0,2));for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
 function line(col,w,...p){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
 function grad(y,b,...colors){let g=c.createLinearGradient(0,y,0,b); colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
 function label(text,x,y,size,color,align='center'){c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.textAlign=align;c.fillText(text,x,y)}
 const dark='#172831',slate='#344650',ice='#fbe1ba',gold='#ffc075'
 function landscape(){
  rect(0,0,1200,350,grad(0,330,'#7095a6','#ffb180','#fff4c8'))
  for(let i=0;i<55;i++) {
   let x=rnd()*1350,y=10+rnd()*140
   poly('#ffd4a666',x,y,x-80-rnd()*190,y+6,x-10,y+5,x+50,y+3)
  }
  dot(748,121,45,'#fff5c4');glow(748,121,210,'#ffdb8588')
  for(let [x,y,w] of [[-60,70,330],[220,55,310],[330,98,240],[435,39,280],[550,105,230],[944,71,330],[1115,22,250],[770,193,290]]){
   let a=[x-w,303];for(let i=-13;i<=13;i++){let u=i/14;a.push(x+u*w,y+abs(u)*(303-y)+rnd()*22)}
   poly(grad(y,301,'#605671','#9b797f','#f8bc92'),...a,x+w,303)
   for(let i=0;i<a.length-2;i+=2){
    let [p,q,b,d]=a.slice(i,i+4)
    poly(p<x?'#655f7a88':'#fda97eaa',p,q,b,d,b+rnd()*112,d+rnd()*133)
    poly(p<x?'#b9b0bc':'#ffd6ae',p,q,b,d,b+16,d+6,p+24,q+30*rnd(),p-4,q+8)
   }
  }
  glow(735,160,285,'#ffbc7488')
  for(let j=0;j<2;j++){
   const col=j?'#344957':'#61677a'
   for(let x=0;x<=1200;x+=4){
    let y=170+sin(x/143+4)*27+sin(x/89)*8+j*37+62*sin(x/419)
    rect(x,y,5,350-y,col)
    let h=6+rnd()*(8+j*28);poly(col,x-5,y,x,y-h,x+6,y)
   }
  }
  function chalet(x,y,w,h){
   rect(x,y,w,h,'#977367');rect(x,y,w*.6,h,'#5e5558')
   poly('#3d4350',x-5,y,x+w*.27,y-w*.3,x+w*.76,y-w*.3,x+w+5,y)
   poly('#6c5d58',x,y,x+w*.27,y-w*.25,x+w*.56,y)
   line('#f0b78e',2,x-5,y,x+w*.27,y-w*.3,x+w*.76,y-w*.3)
   for(let i=x+5;i<x+w-2;i+=10)for(let k=y+6;k<y+h-4;k+=12)rect(i,k,4,6,rnd()>.65?'#ffd385':'#3b3e49')
  }
  for(let x=0;x<1200;x+=37)chalet(x,244+rnd()*36,42+rnd()*36,61)
  rect(251,182,30,96,'#ad856d');rect(251,182,19,96,'#625766')
  poly('#35444d',245,182,265,104,285,182);line(gold,1,265,104,285,182)
  dot(260,199,7,ice);line(dark,1,260,194,260,199,264,202)
  for(let x=0;x<1200;x+=48)chalet(x,273+rnd()*16,58+rnd()*36,65)
  rect(0,232,1200,103,grad(232,335,'#ffcda000','#ffcc9966'))
  rect(0,327,1200,110,'#5b5a5c')
  for(let x=0;x<1200;x+=39)rect(x,333,22,51,'#3a3e45')
  for(let y of [338,357,380]){rect(0,y,1200,5,dark);rect(0,y,1200,1,gold)}
  for(let x of [85,466,1010]){
   rect(x,132,6,200,slate);line(slate,4,x,185,x+56,137,x-42,137)
  }
  for(let y of [136,152,175]){
   c.beginPath();c.moveTo(-100,y);c.quadraticCurveTo(185,y+43,469,y);c.quadraticCurveTo(730,y+43,1015,y);c.quadraticCurveTo(1280,y+40,1400,y);c.lineWidth=1.35;c.strokeStyle=slate;c.stroke()
  }
 }
 function platform(){
  rect(0,384,1200,276,grad(384,660,'#c28e75','#807270','#354552'))
  poly('#ffbd7850',712,384,797,384,1044,660,522,660)
  for(let x=-900;x<=2250;x+=94)line('#322e394a',1,x,384,(x-600)*1.72+600,660)
  for(let y=384;y<660;y+=(y-325)*.3)rect(0,y,1200,2,'#423f4755')
  for(let i=0;i<1650;i++)rect(rnd()*1200,387+rnd()*273,rnd()*22,1,rnd()>.48?'#ffd69422':'#31323829')
  rect(0,389,1200,5,'#f5bd66')
  for(let x=0;x<1200;x+=28)rect(x,398,21,2,'#ffe0a0')
  // Timber passenger hall
  rect(0,94,146,375,slate)
  for(let i=0;i<146;i+=12)rect(i,110,2,356,'#1e323b')
  rect(0,249,109,203,dark);rect(5,259,85,136,grad(255,395,'#ffd27d','#875548'))
  for(let x=13;x<92;x+=27)rect(x,254,5,160,dark)
  rect(0,315,99,6,dark)
  poly(dark,0,24,250,94,214,144,0,117)
  line('#8d6250',8,0,32,244,96);line(slate,10,126,223,215,138)
  rect(163,113,5,47,dark);rect(194,122,5,46,dark)
  dot(181,176,32,dark);dot(181,176,26,ice)
  for(let i=0;i<12;i++)dot(181+cos(i*PI/6)*22,176+sin(i*PI/6)*22,1.4,dark)
  line(dark,3,166,175,181,176,175,162)
  rect(13,206,223,43,dark);rect(17,210,215,2,gold);label('NORTH PASS',124,237,25,ice)
  // Lamps, destination signs
  for(let x of [304,901,1151]){
   rect(x-5,221,10,207,dark);rect(x-9,381,18,47,slate)
   poly(dark,x-13,239,x-19,197,x,177,x+19,197,x+13,239)
   poly('#ffde92',x-13,201,x+13,201,x+9,230,x-9,230)
   glow(x,216,72,'#ffab4666');rect(x-1,200,2,34,slate)
  }
  rect(834,253,245,57,dark);rect(840,259,43,45,'#e39851');label('2',861,294,35,dark)
  label('EASTBOUND',980,280,18,ice);label('17.45    •    DELAYED',979,298,13,gold)
  rect(269,328,88,111,dark);rect(275,335,75,91,slate);rect(271,328,86,3,gold)
  label('RELAY 04',312,360,13,ice);for(let i=0;i<4;i++)rect(285,406+i*4,54,2,dark)
  rect(331,376,16,13,'#ff8154');rect(334,381,9,2,ice)
  for(let x of [168,970]){
   for(let y of [416,431,446,461])rect(x,y,154,12,'#603f3a')
   for(let u of [x+14,x+130])rect(u,470,8,25,dark)
   rect(x-5,463,164,6,'#bd7850')
  }
 }
 function train(t){
  let x=(t*119+660)%4900-2000
  for(let j=0;j<5;j++){
   let a=x+j*392;if(a>1200||a<-392)continue
   rect(a+12,263,362,115,dark)
   rect(a,273,386,91,grad(273,364,'#ffe1b1','#dbcec0','#b27560'))
   rect(a,327,386,22,'#a14836');rect(a,283,386,39,slate)
   for(let k=0;k<6;k++){
    let p=a+k*53+9;rect(p,287,46,31,grad(287,318,'#ffd8a3','#aa7970'))
    dot(p+12,310,6,'#625058');dot(p+12,320,10,slate,6)
   }
   rect(a+337,278,36,84,dark);rect(a+341,286,28,40,'#bb8980')
  }
 }
 let coat
 const phase=t=>t%36
 function actors(t){
  let p=phase(t),f=p>=4&&p<12?1:p>=22&&p<30?2:0
  let x=p<4?380+(4-p)*43:p<12?380:p<22?380+(p-12)*43:p<30?810:810-(p-30)*43
  let a=[]
  function add(x,y,s,dir,kind,col,accent,detail,walk=true,clue=0){
   let id=a.length
   a.push({x,y,s,dir,kind,col,accent,detail,walk,clue,id})
  }
  add(x,455,1,p<12||p>=30?-1:1,'coat',coat,'#cf5633','Traveller in a long coat',!f,f)
  let track=u=>Math.min(1,Math.max(0,u))
  let m=track((p-12)/5)-track((p-23)/5)
  add(142+233*m,464,1.06,p<17?1:-1,'staff','#b86a34','#ffe493',m===1?'Rail worker • logging a meter reading':'Rail worker • checking the timetable',m>0&&m<1)
  add(1000-225*track((p-1)/6)+225*track((p-13)/6),482,1.03,p<13?-1:1,'phone','#51475f','#f08755','Passenger • red phone, taking a call',p>1&&p<7||p>13&&p<19)
  add(641,446,.94,1,'case','#365965','#ffb750','Commuter • watching the arrival board',false)
  add(201,507,1.07,1,'map','#54544b','#c7543e','Visitor • unfolding a trail map',false)
  add(1094,520,1.12,-1,'coat','#274047','#d45d39','Passenger • waiting beside the bench',false)
  for(let [offset,speed,y,s,kind,col,accent,detail] of [
    [360,46,515,1.1,'bag','#b18057','#384d53','Hiker • carrying a bedroll'],
    [510,-54,545,1.19,'case','#233741','#d45d39','Passenger • pulling a suitcase'],
    [1160,32,485,1.07,'coat','#304450','#dd693e','Traveller • heading east'],
    [1140,-76,608,1.38,'bag','#476468','#d69b5c','Hiker • returning from the pass'],
    [526,-41,471,1,'staff','#a65e35','#ffe493','Rail worker • walking the platform']
  ]) add(((offset+t*speed)%1450+1450)%1450-100,y,s,Math.sign(speed),kind,col,accent,detail)
  for(let b of a){
   let dt=t-alert
   if(dt>=0&&dt<6&&b.id!==0){
    b.x+=(b.x<600?-1:1)*Math.min(1,dt/3)*(6-dt)*40
    b.dir=b.x<600?-1:1;b.walk=true;b.detail='Civilian • startled by the shot'
   }
   b.bob=b.walk?abs(sin(t*5+b.id))*3:sin(2*t+b.id)*.7
  }
  return a.sort((a,b)=>a.y-b.y)
 }
 function person(b,t){
  let {x,y,s,dir,kind,col,accent,walk,clue,id,bob}=b
  if(x<-65||x>1265)return
  let skin=['#c08260','#975d45','#eab089','#d39974'][id%4],stride=walk?13*sin(t*5+id):5
  let rim=(x<750?1:-1)*dir
  c.save();c.translate(x,y);c.scale(s,s)
  poly('#201d3155',-13,-3,12,-1,(x-740)*.17+28,47,(x-740)*.17-10,48)
  dot(0,-1,19,'#13172455',4)
  c.scale(dir,1);c.lineJoin='round';c.lineCap='round'
  for(let side of [-1,1]){
   let dx=stride*side, h=walk?Math.max(0,side*cos(t*5+id)*7):0
   line(side===1?'#2c3542':'#172633',8,side*5,-44-bob,dx*.46+3,-23-h,dx,-6-h)
   line('#15222e',7,dx-1,-4-h,dx+6,-4-h)
  }
  c.translate(0,-bob)
  if(kind==='case'){
   line(dark,2,-17,-8,-25,-8,-25,-48,-9,-48);rect(-37,-33,23,29,dark);rect(-35,-31,18,25,'#95533c');rect(-29,-31,3,25,gold)
   dot(-32,-3,3,dark);dot(-19,-3,3,dark)
  }
  poly(col,-10,-78,8,-79,14,-68,11,-54,15,kind==='coat'?-27:-40,-14,kind==='coat'?-28:-40,-12,-54,-14,-67)
  poly('#0a162c55',-10,-78,-1,-72,-3,-42,-14,-40,-12,-54,-14,-67)
  line('#ffe5ad99',1.6,rim*7,-78,rim*13,-68,rim*11,-55)
  rect(7,-71,1,28,'#07162777');rect(-12,-49,24,3,'#16273266')
  if(kind==='staff'){rect(-13,-62,26,5,accent);rect(-12,-55,24,3,accent)}
  if(kind==='bag'){rect(-23,-75,17,32,dark);rect(-25,-70,13,25,accent);rect(-25,-77,16,9,'#64524a');rect(-4,-74,4,34,dark)}
  rect(-5,-86,11,11,skin)
  poly(skin,-8,-94,8,-95,9,-89,12,-85,9,-84,8,-79,-4,-79,-9,-86)
  poly('#312832',-10,-93,-6,-98,7,-98,9,-91,2,-92,-2,-84,-8,-82)
  dot(6,-88,1,dark)
  if(kind!=='phone'){
   dot(-1,-94,10,kind==='staff'?accent:col,8);rect(-11,-95,kind==='staff'?26:21,4,kind==='staff'?accent:dark)
   line('#ffdb98bb',1.5,-5,-101,2,-101,8,-98)
  }
  poly(accent,-10,-82,10,-80,9,-74,-3,-73,-12,-77)
  if(kind==='coat')poly(accent,-10,-78,-6,-74,-15,-60,-19,-62)
  let hx=walk?stride*.8:9,hy=-44
  if(clue===1){hx=34;hy=-73+sin(t*6)*3}
  if(clue===2){hx=27;hy=-113+cos(t*5)*4}
  if(kind==='phone'){hx=5;hy=-86}
  if(kind==='map'||kind==='staff'&&!walk){hx=18;hy=-59}
  line(col,10,-5,-70,(hx-9)*.61,hy===-86?-57:(hy-64)/2,hx,hy)
  line('#182b3844',4,-8,-70,(hx-9)*.61-4,hy===-86?-57:(hy-64)/2,hx-1,hy+3)
  dot(hx,hy,4,dark)
  if(kind==='phone')rect(1,-92,6,13,'#ff694a')
  if(kind==='map'){poly(ice,9,-66,23,-71,38,-68,40,-50,25,-55,12,-51);line('#547875',2,13,-58,22,-63,30,-59,36,-63)}
  if(kind==='staff'&&!walk){rect(14,-69,14,17,dark);rect(16,-67,10,13,'#98c4a2')}
  if(clue===1){
   line('#141f31',3,23,hy-6,36,hy+2,45,-75)
   line('#fcac57',2,24,hy+4,34,hy+1,43,-70)
   rect(39,-74,4,15,'#ff663e')
   glow(39,-74,16,'#ff743678')
  }
  if(clue===2){
   rect(hx-4,hy-14,8,13,dark);dot(hx,hy-13,6,'#ff4233')
   if(sin(t*9)>-.3){glow(hx,hy-13,36,'#ff3628ee');dot(hx,hy-13,4,'#fff2af')}
  }
  c.restore()
 }
 function draw(ctx,t){
  if(!back){
   let layer=fn=>{let a=document.createElement('canvas');a.width=1200;a.height=660;c=a.getContext('2d');fn();return a}
   seed=947;back=layer(landscape);front=layer(platform)
  }
  c=ctx;c.save();c.drawImage(back,0,0)
  for(let i=0;i<8;i++){
   let x=(t*29+i*25)%1500-140,y=90+sin(i*8)*14+i*3,h=sin(t*5+i)*4
   line('#34414e',1.6,x-6,y-h,x,y,x+6,y-h)
  }
  train(t);c.drawImage(front,0,0)
  for(let b of actors(t))person(b,t)
  for(let i=0;i<100;i++)dot((i*121+sin(t*.6+i)*12+9*t)%1200,(i*217+t*(12+i%10))%660,1+i%3*.4,'#fff4dd77')
  c.restore()
 }
 const progress=()=> (mask&1)+(mask>>1)
 function find(x,y,t,strict){
  let all=actors(t).reverse()
  const hit=(b,extra)=>{
   let dx=abs(x-b.x)/b.s,dy=(b.y-y)/b.s-b.bob
   return dy>=-extra&&dy<=102+extra&&dx<=(dy>80?10:dy>38?15:12)+extra
  }
  return all.find(b=>hit(b,1))||(!strict&&all.find(b=>hit(b,11)))
 }
 function inspect(x,y,t){
  return observe(find(x,y,t,false),t)
 }
 function observe(b,t){
  const clue=b?.clue||0
  if(clue!==focus||last>t||t-last>.38)start=t
  focus=clue;last=t
  if(!b)return ''
  if(clue&&t-start>=1.25)mask|=clue
  if(b.id!==0)return b.detail
  if(mask===3)return 'Confirmed saboteur  •  2/2  •  Check for civilians'
  if(clue){
   let what=clue===1?'Breaking the relay seal':'Flashing a red beacon'
   return what+'  •  '+(mask&clue?'Logged  1/2':'Hold '+floor(100*(t-start)/1.25)+'%')
  }
  return mask?'Same traveller  •  1/2  •  Keep watching':b.detail
 }
 function spot(t){
  let p=phase(t)
  if(mask===3)return 'Both signs confirmed. Wait for a clear view of the saboteur.'
  if(p<12&&!(mask&1))return 'Watch the orange seal on Relay 04. Hold aim on the traveller.'
  if((p<30||mask===1)&&!(mask&2))return 'Left of sign 2. Watch for a beacon held high, not a phone.'
  return 'The traveller circles back. Watch the seal at Relay 04.'
 }
 function shoot(x,y,t){
  return resolve(find(x,y,t,true),t)
 }
 function resolve(b,t){
  if(!b){alert=t;return 'miss'}
  return b.id?'civilian':mask===3?'win':'early'
 }
 function reset(){
  mask=focus=start=last=0;alert=-100
  coat=['#334653','#50524a','#57495a'][floor(Math.random()*3)]
 }
 reset()
 // Software fallback for devices without WebGL. Reproject each person at their actual depth.
 function project(ctx,x,y,m,t,paint){
  const F=330/Math.tan(fieldOfView(1)*Math.PI/360),scale=m||1
  const projectX=u=>600+F*u/pass.platform,projectY=h=>330+F*(18-h)/pass.platform
  c=ctx
  if(paint){
   c.save();rect(0,0,1200,660,grad(0,660,'#527892','#f9b37d','#334353'))
   if(m){c.translate(600,330);c.scale(m,m);c.translate(-x,-y)}
   if(!back){seed=947;back=document.createElement('canvas');back.width=1200;back.height=660;c=back.getContext('2d');landscape();c=ctx}
   c.drawImage(back,0,0,1200,projectY(4)*660/330)
   rect(0,projectY(-4),1200,450,grad(projectY(-4),530,'#b69f90','#406172','#142e3c'))
   rect(0,projectY(0),1200,7,slate);rect(0,projectY(.04),1200,1,gold)
   c.save();c.translate(projectX(-7.8),projectY(0));c.scale(.034,.034)
   rect(-31,-119,62,119,dark);rect(16,-72,10,14,'#ff6136');label('04',0,-84,29,gold)
   c.restore();rect(projectX(7.5),projectY(3),.3,6,dark);rect(projectX(6.9),projectY(3.5),8,1.8,slate)
   label('2    EASTBOUND',projectX(8.95),projectY(2.85),.81,gold)
  }
  let hit=null
  for(const a of actors(t)){
   const d=-atZ(a.y),u=600+F*atX(a.x)/d,v=330+18*F/d,height=1.8*F/d
   if(paint)person({...a,x:u,y:v,s:height/102},t)
   if(abs(x-u)<height*.157&&y<v&&y>v-height)hit=a
  }
  if(paint)c.restore()
  return hit
 }
 return {draw,inspect,spot,shoot,reset,progress,actors,observe,resolve,project}
}
