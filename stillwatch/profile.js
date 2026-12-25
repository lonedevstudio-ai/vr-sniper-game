// All mission geometry uses metres. The optical reference is vertical field of view.
export const ranges=Object.freeze([300,400,450,550,600,700,800,850,900,1000,1200,1600])
export const optics=Object.freeze({base:62,start:8,min:4,max:16,far:3600})
export function site(metres=ranges[0]){
 if(!Number.isFinite(metres)||metres<300||metres>1600)throw RangeError('Mission range must be 300–1600 m')
 return Object.freeze({range:metres,platform:metres-20,floor:-18,water:-36})
}
export const pass=site()
export const zoomValue=x=>Math.max(optics.min,Math.min(optics.max,Math.round(x)))
export const fieldOfView=m=>360/Math.PI*Math.atan(Math.tan(optics.base*Math.PI/360)/m)
export const atX=x=>(x-600)*.032, atZ=y=>-pass.platform+(y-455)*.042
export function sightLine(origin,dir){
 if(dir.z>=-.1)return false
 const u=(-1.5-origin.z)/dir.z
 return u>0 && Math.abs(origin.x+dir.x*u)<1.46 && Math.abs(origin.y+dir.y*u)<.68
}
export function shouldScope(eye,back,axis,gaze,wasOn=false){
 const x=back.x-eye.x,y=back.y-eye.y,z=back.z-eye.z,d=x*axis.x+y*axis.y+z*axis.z
 const cone=wasOn?.15:.107
 return d>.022 && d<(wasOn?.51:.44) && x*x+y*y+z*z-d*d<cone*cone &&
  axis.x*gaze.x+axis.y*gaze.y+axis.z*gaze.z>(wasOn?.77:.86)
}
