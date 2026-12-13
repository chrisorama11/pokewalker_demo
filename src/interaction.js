// Most pointer positions miss the keys. Test the three caps before checking
// the complete assembly for an occluder such as the rear cover.
export function buttonAt(device,ray){
 const candidate=ray.intersectObjects(device.buttons,true)[0]
 if(!candidate)return
 const object=ray.intersectObject(device.root,true)[0]?.object
 return device.buttons.find(button=>button===object||button===object?.parent)
}

export function wheelDelta(event,inline){
 const {deltaX,deltaY,deltaMode,ctrlKey}=event
 if(ctrlKey)return 0
 const horizontal=Math.abs(deltaX)>Math.abs(deltaY)
 if(inline&&!horizontal)return 0
 return (horizontal?deltaX:deltaY)*(deltaMode?16:1)
}

// Input may arrive faster than display frames. Keep only the newest absolute
// position, flushing it before releasing capture so the last movement sticks.
export function latestMove(apply,request=requestAnimationFrame,cancel=cancelAnimationFrame){
 let handle,event
 function clear(){
  if(handle!==undefined)cancel(handle)
  handle=event=undefined
 }
 function flush(){
  const pending=event
  clear()
  if(pending)apply(pending)
 }
 function push(e){
  event=e
  if(handle===undefined)handle=request(flush)
 }
 return {push,flush,clear}
}
