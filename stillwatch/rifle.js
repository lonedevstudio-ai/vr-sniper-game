import * as T from './three.module.min.js';

const V = (x,y,z)=>new T.Vector3(x,y,z);
const dark=0x192026, metal=0x46515a, edge=0x828d89, rubber=0x101618, brass=0xf4b854;
const amber=0xffbc60, mint=0x80ffcd;
const travel=.116;

// Batch the machined surfaces into a single draw per moving part.
function forge(parent) {
  const positions=[], normals=[], colors=[];
  function stamp(g,c,x,y,z,rx=0,ry=0,rz=0){
    const geo=g.index ? g.toNonIndexed() : g;
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const color=new T.Color(c);
    positions.push(...geo.attributes.position.array);
    normals.push(...geo.attributes.normal.array);
    for(let i=0;i<geo.attributes.position.count;i++) colors.push(color.r,color.g,color.b);
    geo.dispose();
    if(geo!==g)g.dispose();
  }
  return {
    block:(c,x,y,z,w,h,d,rx=0,rz=0)=>stamp(new T.BoxGeometry(w,h,d),c,x,y,z,rx,0,rz),
    tube:(c,x,y,z,r,d,axis='z',open=false)=>stamp(new T.CylinderGeometry(r,r,d,16,1,open),c,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0),
    join(){
      const g=new T.BufferGeometry();
      for(const [name,a] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(a,3));
      const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.18,side:T.DoubleSide}));
      parent.add(m);
      return m;
    }
  }
}
function build(parent,i){
  const semi=i===1, single=i===2, shell=[0x788169,0x4b6672,0x995b37][i];
  const {block:b,tube:t,join}=forge(parent);
  // Padded shoulder rest, raised cheek plate and configurable stock.
  b(rubber,0,.032,.293,.048,.135,.028,-.06);
  b(shell,0,.038,.261,.044,.102,.043);
  b(shell,0,.063,.129,.046,.043,.245);
  b(shell,0,.012,.173,.033,.027,.194,.23);
  b(dark,0,.089,.194,.05,.022,.134);
  for(let j=0;j<4;j++)b(rubber,0,.096,.16+j*.018,.051,.011,.005);
  b(rubber,0,-.007,.005,.032,.124,.043,.175);
  for(let j=0;j<6;j++)b(metal,0,.027-j*.014,-.001+j*.0025,.034,.005,.045,.175);
  b(dark,0,.024,-.044,.013,.009,.068);
  b(dark,0,.041,-.075,.013,.044,.009);
  b(edge,0,.042,-.037,.008,.024,.009,-.18);
  // Receiver with an exposed ejection port on the left.
  b(shell,0,.055,-.096,.058,.029,.254);
  b(dark,.016,.083,-.083,.025,.042,.216);
  b(dark,0,.082,-.182,.058,.04,.082);
  b(metal,0,.081,.018,.053,.039,.036);
  b(metal,0,.105,-.084,.049,.011,.266);
  for(let j=0;j<18;j++)b(dark,0,.113,.034-j*.014,.039,.006,.009);
  for(const z of [-.184,-.159,.018]){
    t(edge,0,.078,z,.005,.061,'x');
    t(rubber,0,.078,z,.0025,.062,'x');
  }
  if(!single)b(shell,0,.037,-.141,.061,.03,.088);
  const end=semi?.465:single?.53:.495;
  b(shell,0,.066,-(.2+end)/2,.057,.053,end-.2);
  b(dark,0,.094,-(.2+end)/2,.05,.018,end-.2);
  for(let j=0;j<10;j++){
    const z=-.222-j*.025;
    b(dark,0,.07,z,.059,.014,.016);
    if(!single)b(metal,0,.105,z,.037,.006,.016);
  }
  b(rubber,0,.044,-.358,.059,.016,.177);
  t(metal,0,.08,-end-.105,.014,.235);
  t(dark,0,.08,-end-.22,.02,.05);
  if(semi){
    t(dark,0,.08,-end-.285,.027,.152);
    for(let j=0;j<4;j++)t(metal,0,.08,-end-.24-j*.01,.028,.003);
  } else {
    t(dark,0,.08,-end-.274,.021,.069);
    for(let j=0;j<3;j++)b(rubber,0,.08,-end-.25-j*.017,.043,.015,.009);
  }
  // Open optical tube. Keep the aiming ray unobstructed.
  for(const z of [-.135,-.033]){
    b(dark,0,.125,z,.043,.021,.023);
    t(metal,0,.16,z,.029,.021,'z',true);
    for(const side of [-1,1])b(dark,side*.029,.16,z,.01,.009,.019);
  }
  t(rubber,0,.16,-.082,.024,.208,'z',true);
  for(const [z,r,l] of [[.032,.032,.055],[-.197,.035,.052],[.065,.033,.011],[-.226,.036,.01]]){
    t(dark,0,.16,z,r,l,'z',true);
  }
  for(let j=0;j<7;j++)t(j===3?amber:metal,0,.16,.007+j*.007,.033,.002,'z',true);
  t(metal,0,.19,-.087,.015,.021,'y');
  t(dark,0,.201,-.087,.017,.008,'y');
  t(dark,.031,.16,-.087,.014,.025,'x');
  b(amber,0,.2055,-.087,.002,.001,.014);
  join();
  const lens=new T.Mesh(new T.CircleGeometry(.022,24),new T.MeshBasicMaterial({transparent:true,opacity:.16,color:0x45dad4,depthWrite:false}));
  lens.position.set(0,.16,.056);parent.add(lens);
  const dot=new T.Mesh(new T.CircleGeometry(.0008,10),new T.MeshBasicMaterial({color:0xff6641}));
  dot.position.set(0,.16,-.18);parent.add(dot);
  const h=forge(parent);
  h.tube(edge,0,.082,-.073,.016,.145);
  h.tube(metal,-.052,.082,-.081,.008,.092,'x');
  h.tube(rubber,-.092,.082,-.081,.017,.043,'x');
  h.tube(brass,-.115,.082,-.081,.012,.004,'x');
  return h.join();
}
function ammo(parent,single){
  const f=forge(parent);
  if(single){
    f.tube(brass,0,0,.008,.009,.058);
    f.tube(0xbd723b,0,0,-.03,.006,.021);
    f.tube(edge,0,0,.035,.01,.004);
  } else {
    f.block(metal,0,0,0,.036,.119,.066);
    for(let i=-1;i<2;i++) f.block(dark,0,-.008,i*.017,.038,.084,.009);
    f.block(rubber,0,-.058,0,.043,.012,.071);
    f.block(amber,0,-.043,0,.039,.006,.067);

  }
  return f.join();
}
export function makeRifle(scene){
  const root=new T.Group(); scene.add(root);
  const parts=new T.Group(); root.add(parts);
  const marker=new T.Mesh(new T.TorusGeometry(.045,.0026,6,30),new T.MeshBasicMaterial({color:amber}));
  root.add(marker);
  const refill=V(-.36,.104,-.19), mouth=V(-.206,-.012,-.176);
  const source=V(-.206,-.074,-.176), socket=V(), hand=V(), start=V(), handle=V(-.092,.082,-.081);
  let loose, top, filling, preview=false, capacity, needRelease=false;
  const second=marker.clone(); second.material=marker.material.clone(); root.add(second);
  let type, bolt, item, guide, stage, rounds, grabbing, wasHeld, offset, kick=0, clock=0, single, semi;
  function setType(i){
    parts.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    parts.clear();
    type=i; single=i===2; semi=i===1;
    bolt=build(parts,i);
    item=ammo(parts,single);
    capacity=single?1:semi?5:3;
    loose=ammo(parts,true);
    loose.position.copy(refill);
    top=ammo(item,true);top.position.y=.059;
    filling=false; needRelease=false;
    guide=new T.Mesh(item.geometry,new T.MeshBasicMaterial({transparent:true,color:mint,opacity:.32,depthWrite:false}));
    parts.add(guide);
    socket.set(single?-.012:0,single?.08:-.016,single?-.092:-.141);
    guide.position.copy(socket);
    rounds=0; stage='load'; grabbing=false; wasHeld=false;
    bolt.position.z=single?travel:0;
    item.position.copy(source); guide.visible=false; marker.position.copy(source); marker.visible=true;
    kick=0;
    setPreview(preview);
  }
  function setPreview(enabled){
    preview=!!enabled;
    marker.visible=!preview&&stage!=='ready';
    second.visible=!preview&&stage==='load'&&!single&&rounds>0&&rounds<capacity;
    loose.visible=!preview&&stage==='load'&&!single&&rounds<capacity;
    top.visible=!single&&(preview||rounds>0);
    guide.visible=false;
    item.visible=!single||!preview;
    item.position.copy(preview||stage!=='load'?socket:source);
    if(!preview)update(null,false,0);
  }
  function status(){
    return [type===0?'BOLT':semi?'SEMI':'SINGLE',rounds+' / '+(single?1:semi?5:3),stage==='ready'?'READY':stage.toUpperCase()].join('  ·  ');
  }
  function fire(){
    if(preview||!root.visible||stage!=='ready')return false;
    --rounds; kick=1;
    if(semi){
      if(!rounds)stage='load';
    } else stage='pull';
    return true;
  }
  function update(leftGrip,held,dt=.016){
    if(preview)return "";
    clock+=dt;
    kick=Math.max(0,kick-dt*5);
    parts.position.z=.021*kick;
    if(semi&&kick>0)bolt.position.z=travel*Math.sin(Math.PI*kick);
    if(semi&&kick===0&&stage!=='pull')bolt.position.z=0;
    // Never commit a drop or move the bolt using stale coordinates. If a
    // grip was active, require a fresh squeeze after tracking returns.
    if(!root.visible||!leftGrip||leftGrip.visible===false){
      if(wasHeld||grabbing||held)needRelease=true;
      leftGrip=null;
    }
    if(leftGrip){
      root.worldToLocal(leftGrip.getWorldPosition(hand));
      if(!held)needRelease=false;
    }
    held=!!leftGrip&&!!held&&!needRelease;
    const press=held&&!wasHeld;
    wasHeld=held;
    const loading=stage==='load';
    handle.z=-.081+bolt.position.z;
    const canFill=loading&&!single&&rounds<capacity;
    const canSeat=loading&&(single||rounds>0);
    const nearRound=canFill&&leftGrip&&hand.distanceTo(refill)<.132&&(!canSeat||hand.distanceTo(refill)<hand.distanceTo(source));
    const close=leftGrip&&(loading?(nearRound||(canSeat&&hand.distanceTo(source)<.135)):hand.distanceTo(handle)<.12);
    if(press&&close&&stage!=='ready'){
      grabbing=true; filling=!!nearRound;
      start.copy(hand); offset=bolt.position.z;
    }
    if(grabbing&&filling){
      if(leftGrip)loose.position.copy(refill).add(hand).sub(start);
      const inside=loose.position.distanceTo(mouth)<.092||(hand.distanceTo(start)>.055&&hand.distanceTo(mouth)<.092);
      if(inside)loose.position.copy(mouth);
      if(!held){
        if(inside&&leftGrip)rounds++;
        grabbing=false; filling=false;
      }
    }else if(grabbing&&loading){
      if(leftGrip)item.position.copy(source).add(hand).sub(start);
      const inside=item.position.distanceTo(socket)<.106||(hand.distanceTo(start)>.055&&hand.distanceTo(socket)<.106);
      if(inside)item.position.copy(socket);
      if(!held){
        if(inside&&leftGrip){
          if(single)rounds=1;
          stage=single||(!semi&&bolt.position.z>=travel*.78)?'push':'pull';
        }
        grabbing=false;
      }
    }else if(grabbing){
      if(held){
        bolt.position.z=T.MathUtils.clamp(offset+hand.z-start.z,0,travel);
        if(stage==='pull'&&bolt.position.z>=travel*.78){
          bolt.position.z=travel;
          if(single||!rounds){stage='load';grabbing=false}
          else if(semi){bolt.position.z=0;stage='ready';grabbing=false}
          else{stage='push';offset=travel;start.copy(hand)}
        }else if(stage==='push'&&bolt.position.z<=travel*.22){
          bolt.position.z=0;
          stage='ready'; grabbing=false;
        }
      }else{
        bolt.position.z=stage==='push'?travel:0;
        grabbing=false;
      }
    }
    if(stage==='load'&&!grabbing)item.position.copy(source);
    item.visible=!single||stage==='load'||stage==='push';
    if(!filling)loose.position.copy(refill);
    top.visible=!single&&rounds>0&&!filling;
    loose.visible=!single&&stage==='load'&&rounds<capacity;
    guide.visible=stage==='load'&&grabbing&&!filling;
    marker.visible=stage!=='ready';
    handle.z=-.081+bolt.position.z;
    marker.position.copy(stage==='load'?filling?mouth:grabbing?socket:!rounds&&!single?refill:source:handle);
    second.visible=loose.visible&&!grabbing&&rounds>0;
    second.position.copy(refill);
    second.material.color.set(nearRound?mint:amber);
    second.scale.setScalar(.73);
    marker.material.color.set(grabbing||(close&&!(second.visible&&nearRound))?mint:amber);
    marker.scale.setScalar(1+.058*Math.sin(clock*5));
    if(needRelease&&stage!=='ready')return 'Release left grip, then grab again';
    const name=single?'round':'magazine';
    if(stage==='load'){
      if(filling)return loose.position.distanceTo(mouth)<.01?'Release to load round':'Move round into ring on magazine';
      if(!single&&!rounds)return 'Left grip • grab brass round, load magazine';
      if(!single&&!grabbing&&rounds<capacity)return 'Add another round or grab magazine to fit';
      if(grabbing)return item.position.distanceTo(socket)<.01?'Release grip to seat '+name:'Move '+name+' into the green slot';
      return 'Left grip • grab the '+name+' inside the ring';
    }
    if(stage==='pull')return grabbing?'Pull the handle towards you':'Left grip • grab handle and pull back';
    if(stage==='push')return grabbing?'Push the bolt forward':'Left grip • grab bolt and push forward';
    return 'Loaded • right trigger to fire';
  }
  setType(0);
  return {root,setPreview,setType,update,fire,status,get ready(){return stage==='ready'}};
}
