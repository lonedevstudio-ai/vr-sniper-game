import * as T from './three.module.min.js'
import {pass} from './profile.js'
import {V} from './scenery.js?v=2'

// Tileable five-octave surface noise. The packed channels retain their own mip chains.
export function stoneMaps(){
 const size=256,len=size*size,field=new Float32Array(len),normal=new Uint8Array(len*4),mask=new Uint8Array(len*4)
 let seed=121
 const ease=t=>t*t*(3-2*t)
 for(let n=8;n<=size;n*=2){
  const r=Float32Array.from({length:n*n},()=>((seed=seed*16807%2147483647)/2147483647-.5))
  const read=(x,y)=>r[(y%n)*n+x%n]
  for(let i=0;i<len;i++){
   const a=(i%size)*n/size,b=(i>>8)*n/size,x=a|0,y=b|0,u=ease(a-x),v=ease(b-y)
   field[i]+=((read(x,y)*(1-u)+read(x+1,y)*u)*(1-v)+(read(x,y+1)*(1-u)+read(x+1,y+1)*u)*v)*Math.pow(8/n,.58)
  }
 }
 const h=(x,y)=>field[(x&255)+256*(y&255)],byte=x=>Math.round(255*Math.max(0,Math.min(1,x)))
 for(let i=0;i<len;i++){
  const x=i&255,y=i>>8,t=field[i],a=(h(x-1,y)-h(x+1,y))*1.81,b=(h(x,y-1)-h(x,y+1))*1.81,z=1/Math.hypot(a,b,1)
  let occlusion=0
  for(const d of [1,4,12,28])for(const [u,v] of [[d,0],[-d,0],[0,d],[0,-d]])occlusion+=Math.max(0,h(x+u,y+v)-t)/(2+d)
  normal.set([byte(.5+a*z*.5),byte(.5+b*z*.5),byte(.5+z*.5),255],i*4)
  mask.set([byte(1-.91*occlusion),byte(.8+.41*t),byte(.5+t*.63),byte(Math.exp(-27*Math.abs(t)))],i*4)
 }
 function texture(data){
  const tex=new T.DataTexture(data,size,size,T.RGBAFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true;return tex
 }
 return {grain:texture(mask),normal:texture(normal)}
}

// Exponential density integrated along the view ray, with a valley inversion.
const haze=`
varying vec3 vRange;
vec3 aerial(vec3 lit,vec3 p){
 float d=length(p), h=p.y*.006;
 float mean=abs(h)<.001 ? 1.-h*.5 : (1.-exp(-h))/h;
 float sun=pow(max(0.,dot(normalize(p),normalize(vec3(.44,.27,-1.)))),12.);
 float optical=(max(d-135.,0.)*.00033+max(d-305.,0.)*.00097)*mean;
 vec3 air=mix(vec3(.46,.61,.78),vec3(1.45,.94,.51),sun*.73);
 return mix(lit,air,1.-exp(-optical));
}`
function adapt(mesh,maps){
 const kind=mesh.userData.surface
 if(!kind)return
 let mat=mesh.material
 if(kind==='light'){
  mat=mesh.material=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.6,2.15,1.6)})
 }else if(kind!=='skin'){
  mat.normalMap=maps.normal;mat.normalScale.setScalar(kind==='rock'?.95:.46)
  mat.roughnessMap=maps.grain;mat.aoMap=maps.grain;mat.aoMapIntensity=.74
 }
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vRange;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vRange=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;`)
  let frag=haze+'\n'+s.fragmentShader
  if(mat.aoMap)frag=frag.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=.77+.46*texture2D(aoMap,vAoMapUv).b;`)
  let scatter=''
  if(kind!=='light'){
   scatter=`
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    outgoingLight+=fresnel*vec3(.051,.063,.078);
   `
   // Thin objects transmit warmer diffuse light on the shadowed side.
   if(kind==='skin'||kind==='leaf')scatter+=`
    vec3 key=normalize(mat3(viewMatrix)*vec3(.74,.68,-.32));
    float through=pow(max(0.,dot(-key,normalize(vViewPosition))+.14),3.);
    float thickness=${kind==='leaf'?'0.62':'smoothstep(.01,.13,diffuseColor.r-diffuseColor.b)*.38'};
    outgoingLight+=diffuseColor.rgb*vec3(1.4,.76,.39)*thickness*(.23+through)*smoothstep(-.6,.85,-dot(key,normal));`
  }
  s.fragmentShader=frag.replace('#include <opaque_fragment>',scatter+'\n outgoingLight=aerial(outgoingLight,vRange);\n#include <opaque_fragment>')
 }
}
const vertex=`varying vec3 pos;
 void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
function skyDome(maps){
 const shader=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{clouds:{value:maps.grain}},vertexShader:vertex,
 fragmentShader:`varying vec3 pos;uniform sampler2D clouds;
 void main(){
  vec3 v=normalize(pos);float h=max(.0,v.y);
  vec3 sun=normalize(vec3(.41,.365,-1.));float r=length(v-sun);
  vec3 col=mix(vec3(1.14,.746,.52),vec3(.113,.36,.68),smoothstep(0.,.58,h));
  vec2 p=v.xz/(.14+h)*vec2(.123,.34);
  float n=texture2D(clouds,p).b*.72+texture2D(clouds,p*2.5).b*.28;
  col=mix(col,vec3(1.31,1.04,.88),smoothstep(.49,.77,n)*.58);
  col+=vec3(1.,.57,.23)*(.31*exp(-5.*r)+.71*exp(-21.*r)+4.*(1.-smoothstep(.032,.034,r)));
  gl_FragColor=vec4(col,1.);`+output})
 const sky=new T.Mesh(new T.SphereGeometry(2780,48,32),shader)
 sky.name='Late sun';sky.renderOrder=-4;return sky
}
// Gaussian point-spread lobes reproduce local bloom without a full-screen pass per eye.
function flares(passScene){
 const geometry=new T.BufferGeometry(),pts=[]
 for(let x of [-18,-10.6,10.6,18]){pts.push(x,pass.floor+3.92,-pass.platform-1.8)}
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{widthM:{value:2.85},tint:{value:new T.Color(1,.55,.22)}},
  vertexShader:`uniform float widthM; void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(widthM*350.*projectionMatrix[1][1]/max(1.,-p.z),4.,132.);}`,
  fragmentShader:`uniform vec3 tint;void main(){vec2 u=gl_PointCoord-.5;float k=dot(u,u);
   gl_FragColor=vec4(tint,.36*exp(-k*24.)+.58*exp(-k*165.));}`})
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 passScene.outside.add(new T.Points(geometry,mat))
 const light=mat.clone();light.uniforms.tint.value.setRGB(1,.08,.005);light.uniforms.widthM.value=1.35
 passScene.landscape.beacon.add(new T.Points(new T.BufferGeometry().setFromPoints([V()]),light))
}
export function offscreen(renderer,target,scene,cam,hidden){
 const old=renderer.getRenderTarget(),xr=renderer.xr.enabled,flags=hidden.map(o=>o.visible)
 try{
  renderer.xr.enabled=false;hidden.forEach(o=>o.visible=false)
  renderer.setRenderTarget(target);renderer.render(scene,cam)
 }finally{
  renderer.setRenderTarget(old);renderer.xr.enabled=xr;hidden.forEach((o,i)=>o.visible=flags[i])
 }
}
export function targetFor(renderer,w,h){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 return new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true})
}
export function daylight(renderer,scene,rig,passScene){
 const maps=stoneMaps(),valley=passScene.outside
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xffe0b8,2.38)
 sun.target.position.set(0,pass.floor,-pass.platform)
 sun.position.copy(sun.target.position).add(V(58,56,-24));sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00019;sun.shadow.normalBias=.036
 Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:8,far:174})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 valley.add(sun,sun.target,new T.HemisphereLight(0xeaf4ff,0xe5bda3,1.62),skyDome(maps))
 valley.traverse(m=>{if(m.isMesh)adapt(m,maps)})
 flares(passScene)
 // The reflected camera is anchored in the same coordinate system as the fixed lookout.
 const mirror=new T.PerspectiveCamera(65,2,1,3500),reflection=targetFor(renderer,640,320)
 mirror.position.set(0,pass.water*2,0);mirror.rotation.x=.285;mirror.updateMatrixWorld(true)
 const vp=new T.Matrix4().multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 const uniforms={reflection:{value:reflection.texture},noiseMap:{value:maps.grain},mirrorVP:{value:vp},time:{value:0}}
 const water=new T.Mesh(new T.PlaneGeometry(990,460).rotateX(-Math.PI/2).translate(0,pass.water,-200),
  new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:`
   varying vec3 pos;uniform sampler2D reflection,noiseMap;uniform mat4 mirrorVP;uniform float time;
   void main(){
    vec2 uv=pos.xz*.025;
    vec4 a=texture2D(noiseMap,uv+vec2(.006,.013)*time);
    vec4 b=texture2D(noiseMap,uv*vec2(1.37,3.2)-vec2(.008,.011)*time);
    vec4 h=mirrorVP*vec4(pos,1.);
    vec2 q=h.xy/h.w*.5+.5+vec2(a.b-.5,b.b-.5)*vec2(.012,.019);
    vec3 reflected=texture2D(reflection,clamp(q,.002,.998)).rgb;
    float fres=.14+.8*pow(1.-abs(normalize(pos).y),3.);
    float glint=pow(max(0.,1.-abs(normalize(pos).x-.372+(a.b-.5)*.26)),48.)*smoothstep(.47,.68,b.b);
    float caustic=pow(clamp(.64*(a.a+b.a),0.,1.),2.);
    vec3 lake=vec3(.02,.135,.155)+vec3(.055,.24,.214)*caustic;
    gl_FragColor=vec4(mix(lake,reflected,fres)+glint*vec3(1.8,1.24,.61),1.);`+output}))
 water.name='Vesper water';valley.add(water);rig.add(mirror)
 let ready=false
 // Only the static shoreline and distant sky are in the reflection. Moving ripples run every frame.
 function update(t,hidden=[]){
  uniforms.time.value=t
  if(ready)return
  rig.updateMatrixWorld(true)
  offscreen(renderer,reflection,scene,mirror,[water,passScene.blind,passScene.cue,passScene.train,passScene.people,...hidden])
  ready=true
 }
 return {update}
}
