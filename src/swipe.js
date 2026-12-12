import {stages} from './teardown.js'

// Lock the first deliberate direction. An inline article owns vertical motion.
export function swipe(start,viewer){
 let axis
 return (dx,dy)=>{
  const x=Math.abs(dx),y=Math.abs(dy)
  if(!axis){
   if(Math.max(x,y)<10)return
   axis=viewer?(x>y?'x':'y'):(x>1.35*y?'x':'page')
  }
  if(axis==='page')return
  const distance=axis==='x'?-dx:-dy
  const end=distance>0
   ? stages.find(([p])=>p>start)?.[0]??1
   : stages.findLast(([p])=>p<start)?.[0]??0
  const fraction=Math.min(1,Math.max(0,Math.abs(distance)-10)/120)
  return {progress:start+(end-start)*fraction,target:Math.abs(distance)>=44?end:start}
 }
}
