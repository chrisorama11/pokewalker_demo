import * as T from 'three'

// Screen-aligned pitch keeps up and down consistent on both faces.
export const limit=1.33
export function turn(x,y,dx,dy,diameter){
 const speed=2.5/Math.max(120,diameter)
 return [T.MathUtils.clamp(x+dy*speed,-limit,limit),y+dx*speed]
}
export function orient(root,x,y){
 root.rotation.set(x,y,-.036,'XYZ')
}
export function coast(velocity,elapsed){
 const k=Math.exp(-elapsed/82)
 return [velocity*82*(1-k),velocity*k]
}

// A second finger takes ownership of the gesture until both fingers lift.
export function pinch(){
 const points=new Map()
 let baseline,zooming=false
 function span(){
  const [a,b]=points.values()
  return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 }
 return {
  down(e,scale){
   points.set(e.pointerId,e)
   if(points.size===2){
    zooming=true
    baseline=scale/Math.max(1,span())
   }
   return zooming
  },
  move(e,scale){
   if(!points.has(e.pointerId))return
   points.set(e.pointerId,e)
   if(zooming)return points.size===2?magnify(span()*baseline):scale
  },
  up(e){
   const wasZooming=zooming
   points.delete(e.pointerId)
   if(!points.size)zooming=false
   return wasZooming
  }
 }
}
export const magnify=value=>T.MathUtils.clamp(value,.72,1.65)
export const rearVisible=(x,y)=>Math.cos(x)*Math.cos(y)<-.33
