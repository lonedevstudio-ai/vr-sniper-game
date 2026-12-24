import * as T from './three.module.min.js';

// All fixed kit shares a single coloured mesh. Only the sleeve bones and
// articulated gloves need independent transforms in the headset.
export function makeBody(scene) {
  const V=T.Vector3, up=new V(0,1,0), cloth=0x465042, dark=0x212b2b, web=0x333e36,
    trim=0x66705b, black=0x151d1e, rubber=0x293131, amber=0xf99038;
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.93});
  function part(parent,build) {
    const pos=[],rgb=[];
    function face(a,b,c,tint) {
      for(const p of [a,b,c]) {pos.push(p.x,p.y,p.z);rgb.push(tint.r,tint.g,tint.b)}
    }
    // Polygonal fabric profiles, arranged bottom to top along local Y.
    function shape(color,x,y,z,rows,n=8,rx=0,ry=0,rz=0,rect=false) {
      const rot=new T.Euler(rx,ry,rz),o=new V(x,y,z),tint=new T.Color(color);
      let last;
      rows.forEach(([h,w,d,cx=0,cz=0],k)=>{
        const ring=[];
        for(let i=0;i<n;i++){
          const a=(i+.5)*Math.PI*2/n, s=rect?Math.SQRT2:1;
          ring.push(new V(cx+w*.5*Math.cos(a)*s,h,cz+d*.5*Math.sin(a)*s).applyEuler(rot).add(o))
        }
        for(let i=0;i<n;i++){
          const j=(i+1)%n;
          if(last){
            face(last[i],ring[i],ring[j],tint); face(last[i],ring[j],last[j],tint);
          }
          if(i>0 && i<n-1){
            if(!k)face(ring[0],ring[i],ring[j],tint);
            if(k===rows.length-1)face(ring[0],ring[j],ring[i],tint)
          }
        }
        last=ring;
      });
    }
    function box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      shape(c,x,y,z,[[-h/2,w,d],[h/2,w,d]],4,rx,ry,rz,true)
    }
    build(shape,box);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    const m=new T.Mesh(g,fabric); parent.add(m);return m
  }
  const body=part(scene,(shape,box)=>{
    shape(cloth,0,0,0,[[-.66,.38,.26],[-.46,.33,.23],[-.24,.445,.27],[-.167,.355,.174]],10);
    shape(dark,0,-.54,0,[[-.034,.394,.29],[.034,.394,.29]],10);
    box(black,0,-.54,-.145,.089,.05,.02);
    box(trim,0,-.54,-.158,.064,.031,.01);
    // Shaped plate carrier with stacked webbing, shoulder loops and pouches.
    shape(web,0,0,-.11,[[-.503,.326,.092],[-.282,.37,.129],[-.207,.25,.083]],4,0,0,0,true);
    for(let j=0;j<4;j++) {
      const y=-.27-.031*j;
      box(dark,0,y,-.175,.286,.023,.008);
      for(let i=-3;i<=3;i++) box(cloth,i*.041,y,-.181,.035,.021,.009)
    }
    for(let i=-1;i<=1;i++){
      const x=i*.096;
      box(black,x,-.432,-.19,.09,.128,.055);
      box(cloth,x,-.45,-.194,.093,.106,.066);
      box(trim,x,-.411,-.23,.087,.041,.012);
      box(web,x,-.433,-.237,.025,.065,.008);
      box(dark,x,-.444,-.243,.033,.023,.009)
    }
    for(const s of [-1,1]){
      box(web,s*.127,-.199,-.058,.067,.063,.217,-.29,0,-s*.18);
      box(black,s*.127,-.231,-.145,.072,.031,.041,-.24);
      box(trim,s*.127,-.226,-.162,.055,.015,.018);
      box(dark,s*.193,-.531,-.016,.068,.11,.132);
      if(s<0){
        box(black,-.14,-.309,-.187,.071,.107,.038);
        box(amber,-.14,-.25,-.195,.024,.013,.021);
        for(let j=0;j<4;j++)box(trim,-.14,-.284-j*.011,-.208,.052,.004,.004)
      }
      }
  });
  const legs=part(body,(shape,box)=>{
    for(const s of [-1,1]){
      // Seated legs, with angled thighs and reinforced knee panels.
      shape(cloth,s*.158,-.661,-.193,[[-.213,.143,.157,s*.047],[-.129,.176,.186,s*.042],[.082,.193,.208,-s*.026],[.225,.202,.189,-s*.058]],10,1.49);
      shape(web,s*.217,-.867,-.407,[[-.206,.118,.107,0,-.04],[-.073,.135,.157,0,-.022],[.151,.137,.137]],8);
      shape(dark,s*.217,-.683,-.405,[[-.102,.144,.152],[.039,.153,.167],[.085,.115,.121]],8,.18);
      shape(rubber,s*.217,-.675,-.426,[[-.071,.133,.145],[.033,.144,.155],[.09,.102,.112]],8,.26);
      for(let j=0;j<3;j++) box(black,s*.217,-.584-j*.008,-.428-j*.024,.066,.006,.012,.3);
      box(web,s*.18,-.575,-.268,.164,.019,.048,.036,s*.2);
      box(black,s*.185,-.565,-.267,.038,.012,.053,.04,s*.2);
      shape(black,s*.221,-1.05,-.484,[[-.082,.133,.274],[-.049,.14,.276],[.016,.123,.224,0,.02],[.052,.131,.134,0,.05],[.106,.129,.133,0,.051]],8,0,-s*.14)
    }
  });
  body.name='Observer • seated';
  function arm(s){
    const upper=part(scene,(shape,box)=>{
      shape(cloth,0,0,0,[[-.041,.099,.106],[.049,.12,.128],[.093,.117,.134],[.18,.146,.128],[.27,.139,.133],[.33,.091,.09]],9);
      shape(web,0,0,0,[[.068,.133,.141],[.086,.135,.139]],9);
      box(dark,s*.065,.221,0,.019,.09,.091);
      box(trim,s*.076,.221,0,.005,.077,.079);
      for(let i=-1;i<=1;i++)box(i===1?amber:web,s*.08,.22,.019*i,.006,.046,.011,0,0,.27*s)
    });
    const lower=part(scene,(shape,box)=>{
      shape(cloth,0,0,0,[[0,.067,.064],[.053,.077,.078],[.063,.103,.095],[.08,.096,.086],[.14,.113,.105],[.17,.113,.113],[.183,.1,.103],[.223,.119,.122],[.274,.102,.11],[.298,.097,.092]],9);
      shape(dark,0,0,0,[[-.015,.077,.073],[.044,.084,.081]],9);
      shape(web,0,0,0,[[.019,.087,.086],[.036,.089,.087]],9);
      shape(black,0,0,0,[[.247,.125,.12],[.264,.124,.118]],9);
      if(s===-1){
        box(black,.004,.025,-.04,.047,.045,.017);
        box(amber,.004,.025,-.05,.032,.004,.004);
      }
    });
    // Grip axes: fingers towards -Z, thumb uppermost, back of hand
    // outward. Mirror positions and joint angles, never the grip basis.
    const glove=new T.Group();scene.add(glove);
    glove.name=s<0?'Left glove':'Right glove';
    part(glove,(shape,box)=>{
      shape(dark,s*.028,-.008,.024,[[-.044,.04,.05],[-.028,.054,.084],[.026,.051,.078],[.045,.045,.049]],8,.16);
      box(black,s*.05,0,.013,.015,.072,.046,0,-s*.18);
      for(let i=0;i<4;i++)box(rubber,s*.058,.025-i*.017,.004,.011,.014,.022,0,-s*.2);
      // Two high-vis chevrons on the back, grey gripper ribs on the palm.
      for(const z of [.02,.036])for(const d of [-1,1])
        box(amber,s*.061,d*.011,z,.006,.028,.006,d*.54);
      for(let i=0;i<3;i++)box(0x61635d,s*.003,-.004,.009+i*.012,.006,.047,.006)
    });
    const fingers=part(glove,(shape,box)=>{
      for(let i=0;i<4;i++){
        const y=.023-i*.018;
        box(dark,0,y,-.014,.022,.017,.039);
        box(web,s*.01,y,-.015,.005,.012,.015);
      }
    });
    fingers.position.set(s*.031,0,-.009);
    const tips=part(fingers,(shape,box)=>{
      for(let i=0;i<4;i++){
        const y=.023-i*.018, len=[.023,.026,.022,.015][i];
        box(black,0,y,-len*.5,.019,.016,len+.006);
        box(rubber,-s*.006,y,-len-.007,.017,.016,.023,0,s*.68);
        box(web,s*.009,y,-len*.45,.005,.011,.011)
      }
    });
    tips.position.z=-.032;
    const thumb=part(glove,(shape,box)=>{
      box(dark,-s*.019,0,-.01,.052,.026,.029,0,-s*.43);
      box(black,-s*.039,0,-.032,.025,.024,.036,0,s*.22)
    });
    thumb.position.set(s*.014,.026,.034);
    const shoulder=new V(),wrist=new V(),axis=new V(),pole=new V(),elbow=new V(),line=new V();
    let close=1;
    function bone(mesh,a,b,len){
      line.subVectors(b,a); mesh.position.copy(a);
      mesh.scale.y=line.length()/len;
      mesh.quaternion.setFromUnitVectors(up,line.normalize())
    }
    return function pose(grip,held,dt,calibrating){
      if(grip){
        glove.position.copy(grip.position);
        glove.quaternion.copy(grip.quaternion)
      } else {
        glove.position.set(s*.208,-.474,-.326).applyQuaternion(body.quaternion).add(body.position);
        glove.quaternion.copy(body.quaternion)
      }
      const clenched=held||(s>0&&!calibrating);
      close+=((clenched?1:0)-close)*(1-Math.exp(-26*dt));
      fingers.rotation.y=s*(.04+.26*close);
      tips.rotation.y=s*(.09+1.49*close);
      thumb.rotation.x=(1-close)*.67;
      thumb.rotation.y=s*(1-close)*.36;
      shoulder.set(s*.19,-.231,0).applyQuaternion(body.quaternion).add(body.position);
      wrist.set(s*.019,-.017,.064).applyQuaternion(glove.quaternion).add(glove.position);
      axis.subVectors(wrist,shoulder);
      const dist=Math.max(.01,axis.length());axis.normalize();
      pole.set(s*.68,-1,.42).applyQuaternion(body.quaternion);
      pole.addScaledVector(axis,-pole.dot(axis)).normalize();
      const along=Math.min(dist*.72,.5*(dist+(.302**2-.27**2)/dist));
      elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(.001,.302**2-along**2)));
      bone(upper,elbow,shoulder,.302);bone(lower,wrist,elbow,.27);
    }
  }
  const left=arm(-1),right=arm(1),forward=new V();
  let yaw;
  return {update(head,leftGrip,rightGrip,leftHeld,rightHeld,dt,calibrating=false,atBase=false){
    legs.visible=!atBase
    dt=Math.min(.1,Math.max(0,dt??.016));
    forward.set(0,0,-1).applyQuaternion(head.quaternion);
    if(Math.hypot(forward.x,forward.z)>.24){
      const goal=Math.atan2(-forward.x,-forward.z);
      if(yaw===undefined)yaw=goal;
      const delta=goal-yaw;
      yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-4*dt))
    }
    body.rotation.y=yaw??0;
    body.position.set(0,0,.105).applyQuaternion(body.quaternion).add(head.position);
    left(leftGrip,leftHeld,dt,calibrating);right(rightGrip,rightHeld,dt,calibrating)
  }}
}
