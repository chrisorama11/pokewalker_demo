import {topPulls} from './secret.js'
import React,{useLayoutEffect,useRef} from 'react'
import {clamp,stretch,landing,ease} from './wheel.js'

export function Wheel({rows,start,change,confirm,reveal}){
 const ref=useRef(),onConfirm=useRef(confirm)
 useLayoutEffect(()=>{onConfirm.current=confirm},[confirm])
 const last=rows.length-1
 useLayoutEffect(()=>{
  const el=ref.current
  if(!el||last<0)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let pos=start,active=-1,goal=start,frame,timer,drag
  let pulls=topPulls()
  const slots=Array.from(el.children)
  // Search and filters can replace every entry without changing its index.
  for(const slot of slots)delete slot.dataset.index
  const height=()=>el.clientHeight/5
  function paint(value){
   pos=value
   const index=clamp(Math.round(value),last)
   if(active!==index){
    if(index>0)pulls=topPulls()
    active=index
    change(index)
    const row=rows[index]
    el.setAttribute('aria-valuenow',index+1)
    el.setAttribute('aria-valuetext',[row.number,row.name].join(' '))
   }
   // Reuse seven text nodes regardless of collection size.
   slots.forEach((slot,i)=>{
    const n=index+i-3,row=rows[n]
    slot.hidden=!row
    if(!row)return
    if(slot.dataset.index!==String(n)){
     slot.dataset.index=n
     slot.children[0].textContent=row.number||'—'
     slot.children[1].textContent=row.name
     slot.classList.toggle('unavailable',!row.bytes)
    }
    const d=n-value,angle=reduced.matches?0:d*.39
    const y=reduced.matches?d:Math.sin(angle)/.39
    slot.style.transform='translateY('+y*100+'%) rotateX('+(-angle)+'rad) scale('+(1-.022*d*d)+')'
    slot.style.opacity=Math.max(0,1-Math.abs(d)*.33)
    slot.classList.toggle('current',n===index)
   })
  }
  function stop(){
   cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=undefined;goal=pos
  }
  function settle(to,ms=200){
   stop()
   const from=pos,time=performance.now()
   goal=clamp(to,last)
   if(reduced.matches||from===goal){paint(goal);return}
   function step(now){
    const t=(now-time)/ms
    paint(ease(from,goal,t))
    frame=t<1?requestAnimationFrame(step):undefined
   }
   frame=requestAnimationFrame(step)
  }
  function down(e){
   if(!e.isPrimary||e.button!==0)return
   const rolling=frame!==undefined||timer!==undefined
   el.focus({preventScroll:true});stop()
   el.setPointerCapture(e.pointerId)
   const center=el.getBoundingClientRect().top+el.clientHeight/2
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:pos,t:e.timeStamp,v:0,moved:false,
    selected:!rolling&&Math.abs(e.clientY-center)<height()/2&&Math.abs(pos-active)<.05,
    hit:e.target.closest('[data-index]')?.dataset.index}
  }
  function move(e){
   if(!drag||drag.id!==e.pointerId)return
   const dy=drag.y-e.clientY
   if(!drag.moved&&Math.abs(dy)<4)return
   drag.moved=true
   const next=stretch(drag.p+dy/height(),last)
   const dt=Math.max(5,e.timeStamp-drag.t),weight=1-Math.exp(-dt/35)
   drag.v+=( (next-pos)/dt-drag.v)*weight
   drag.t=e.timeStamp
   paint(next)
  }
  function up(e){
   if(!drag||drag.id!==e.pointerId)return
   const g=drag;drag=null
   if(e.type!=='pointerup'){settle(active);return}
   if(!g.moved){
    if(g.selected&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)onConfirm.current()
    else settle(g.hit==null?active:Number(g.hit))
    return
   }
   if(reveal&&g.p<=.01&&e.clientY-g.y>height()*.7&&pulls(e.timeStamp,30)){
    reveal();return
   }
   const v=reduced.matches||e.timeStamp-g.t>70?0:g.v
   const {target,duration}=landing(pos,v,last)
   settle(target,duration)
  }
  function wheel(e){
   if(e.ctrlKey||!e.deltaY)return
   e.preventDefault()
   if(drag)return
   if(reveal&&pos<=0&&e.deltaY<0){
    const notch=e.deltaMode!==0||Math.abs(e.deltaY)===100||Math.abs(e.deltaY)===120
    if(pulls(e.timeStamp,notch?30:-e.deltaY,notch)){reveal();return}
    if(!reduced.matches){
     stop();paint(stretch(pos+Math.max(-.49,e.deltaY/height()),last))
     timer=setTimeout(()=>settle(0,155),65)
    }
    return
   }
   // Coarse mouse notches advance one entry. Trackpads supply their own momentum.
   if(e.deltaMode!==0||Math.abs(e.deltaY)>=90){
    settle(Math.round(goal)+Math.sign(e.deltaY),145)
   }else{
    stop();paint(clamp(pos+e.deltaY/height(),last));goal=pos
    timer=setTimeout(()=>settle(active,125),90)
   }
  }
  function key(e){
   if(drag)return
   const delta={ArrowDown:1,ArrowUp:-1,PageDown:5,PageUp:-5}[e.key]
   if(e.key==='Enter'){stop();paint(active);onConfirm.current();return}
   if(!delta&&e.key!=='Home'&&e.key!=='End')return
   e.preventDefault()
   if(reveal&&pos<=0&&delta<0&&!e.repeat&&pulls(e.timeStamp,30)){reveal();return}
   if(delta)settle(Math.round(goal)+delta,145)
   else {stop();goal=e.key==='Home'?0:last;paint(goal)}
  }
  const actions={pointerdown:down,pointermove:move,pointerup:up,lostpointercapture:up,wheel,keydown:key}
  for(const [type,fn] of Object.entries(actions))el.addEventListener(type,fn,{passive:false})
  paint(start)
  return ()=>{
   stop()
   for(const [type,fn] of Object.entries(actions))el.removeEventListener(type,fn)
  }
 },[rows,start])
 if(last<0)return <div className="empty">No matching entries</div>
 return <div className="wheel" role="spinbutton" tabIndex={0} aria-label="Pokémon" aria-description="Tap the highlighted row or press Enter to select." aria-valuemin={1} aria-valuemax={rows.length} ref={ref}>
  {Array.from({length:7},(_,i)=><div key={i} aria-hidden="true"><small/><b/></div>)}
 </div>
}
