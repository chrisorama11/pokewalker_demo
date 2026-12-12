import {swipe} from './swipe.js'
import {pose} from './teardown.js'
import {contactShadow} from './shadow.js'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { assembly } from './device'
export function mount(canvas,embed,setProgress,art){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,40,-40,.1,400)
 cam.position.z=200
 const env=new RoomEnvironment(),gen=new T.PMREMGenerator(renderer),target=gen.fromScene(env,.035)
 scene.environment=target.texture;scene.environmentIntensity=.32
 gen.dispose();env.dispose()
 const light=new T.DirectionalLight(0xfffbf6,1.15);light.position.set(-5,7,6)
 const d=assembly(art);scene.add(light,d.root)
 const shadow=contactShadow(renderer,scene,d.root,light)
 let orbitX=0,orbitY=0,x=-.34,y=-.29,scale=1,p=0,drag=null,pressed=null,timer

 function draw(){
  let w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  let {size,open}=pose(d,p,w/h,x,y,orbitX,orbitY)
  if(!embed)size=Math.min(85,64+21*Math.max(0,w/h-.7))
  size/=scale
  let unit=size/Math.min(w,h)
  cam.left=-w*unit/2;cam.right=-cam.left;cam.top=h*unit/2;cam.bottom=-cam.top;cam.updateProjectionMatrix()
  shadow.update(open)
  renderer.render(scene,cam)
 }
 const resize=new ResizeObserver(()=>{
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);draw()
 })
 resize.observe(canvas)
 let frame
 function settle(target){
  const from=p,start=performance.now()
  if(motion.matches||target===from)return scrub(target)
  function step(now){
   const t=T.MathUtils.clamp((now-start)/200,0,1)
   scrub(t===1?target:from+(target-from)*(1-(1-t)**3))
   if(t<1)frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 function scrub(v){cancelAnimationFrame(frame);p=T.MathUtils.clamp(v,0,1);setProgress(p);draw()}
 function zoom(z){scale=T.MathUtils.clamp(scale*z,.7,2.6);draw()}
 const ray=new T.Raycaster()
 function hit(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),cam)
  let o=ray.intersectObject(d.root)[0]?.object
  return d.buttons.find(b=>o===b||o?.parent===b)
 }
 function release(){if(pressed){pressed.position.z=6.37;pressed=null;draw()}}
 function key(b){
  release();pressed=b;b.position.z=6.09
  canvas.dataset.lcd=d.press(b.userData.key).join('-');draw()
  clearTimeout(timer);timer=setTimeout(release,160)
 }
 const events={
  wheel(e){
   if(e.ctrlKey)return
   let delta=(e.deltaY||e.deltaX)*(e.deltaMode?16:1)
   if(embed&&((p===1&&delta>0)||(p===0&&delta<0)))return
   e.preventDefault();embed?scrub(p+delta/1750):zoom(Math.exp(-delta*.001))
  },
  pointerdown(e){
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId)
   let b=!embed&&hit(e)
   if(b){key(b);return}
   cancelAnimationFrame(frame)
   drag={id:e.pointerId,orbitX,orbitY,a:e.clientX,b:e.clientY,x,y,p}
   if(embed&&e.pointerType==='touch')drag.swipe=swipe(p,canvas.dataset.viewer==='true')
  },
  pointermove(e){
   if(!e.isPrimary)return
   if(!drag){if(!embed)canvas.style.cursor=hit(e)?'pointer':'grab';return}
   const dx=e.clientX-drag.a,dy=e.clientY-drag.b
   if(drag.id!==e.pointerId)return
   if(drag.swipe){
    const move=drag.swipe(dx,dy)
    if(move&&move.progress!==p)scrub(move.progress)
   }
   else if(embed){orbitX=drag.orbitX-dy*.006;orbitY=drag.orbitY+dx*.006;draw()}
   else {x=drag.x-dy*.009;y=drag.y+dx*.009;draw()}
  },
  pointerup(e){
   if(drag?.id!==e.pointerId)return
   const gesture=drag
   drag=null
   if(gesture.swipe){
    const move=gesture.swipe(e.clientX-gesture.a,e.clientY-gesture.b)
    if(move)settle(move.target)
   }
  },
  pointercancel(e){
   if(drag?.id!==e.pointerId)return
   if(drag.swipe&&p!==drag.p)scrub(drag.p)
   drag=null
  },
  lostpointercapture(e){if(drag?.id===e.pointerId)drag=null},
  keydown(e){
   const i=['ArrowLeft','Enter','ArrowRight'].indexOf(e.key)
   if(i<0)return
   e.preventDefault()
   if(embed)scrub(p+(i-1)*.05)
   else key(d.buttons[i])
  }
 }
 for(let k in events)canvas.addEventListener(k,events[k],{passive:false})
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const walk=art?.length===1536?setInterval(()=>{
  if(!motion.matches&&!document.hidden&&p<.3&&d.tick())draw()
 },400):null
 return {scrub,zoom,reset(){orbitX=orbitY=0;scale=1;x=-.34;y=-.29;scrub(0)},dispose(){
  cancelAnimationFrame(frame);clearInterval(walk);clearTimeout(timer);resize.disconnect()
  for(let k in events)canvas.removeEventListener(k,events[k])
  shadow.dispose()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
  target.dispose();renderer.dispose()
 }}
}
