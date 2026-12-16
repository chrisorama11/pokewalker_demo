import {beltClip} from './clip.js'
import {turn,orient,coast,limit,pinch,magnify,rearVisible} from './turn.js'
import {wear} from './wear.js'
import * as T from 'three'
import {assembly} from '../src/device.js'
import {pose} from '../src/teardown.js'
import {contactShadow} from '../src/shadow.js'
import {buttonAt} from '../src/interaction.js'

// An isolated product photography study. Three luminous panels reflect in
// the moulding as it turns. A long lens keeps perspective subtle.
export function studio(canvas,art,onRear){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,1,500)
 const set=new T.Scene()
 set.background=new T.Color(0x444341)
 function panel(x,y,z,w,h,intensity){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setScalar(intensity)}))
  m.position.set(x,y,z);m.lookAt(0,0,0);set.add(m)
 }
 panel(-3,4,4,5,2,5);panel(5,1,0,1.6,7,4);panel(0,2,-5,6,4,2)
 const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(set,.015)
 pmrem.dispose()
 set.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
 scene.environment=env.texture
 scene.environmentIntensity=.64
 const key=new T.DirectionalLight(0xfff8ee,1.78)
 key.position.set(-7,8,7)
 const rim=new T.DirectionalLight(0xe1eaff,1.14)
 rim.position.set(6,4,-3)
 const d=assembly(art)
 d.front.getObjectByName('Face').material.roughness=.32
 scene.add(d.root,key,rim,new T.HemisphereLight(0xf7faff,0xffeadc,.68))
 const clip=beltClip()
 const legend=d.lid.getObjectByName('Cover legend')
 const finish=wear(d)
 let shadow=contactShadow(renderer,scene,d.root,key)
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let x=-.17,y=-.22,p=0,scale=1,drag,pressed,timer,frame,guide=false
 const fingers=pinch()
 let rear=false,tap
 function span(){return canvas.clientWidth<canvas.clientHeight?55:58}
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const {size,open}=pose(d,p,w/h,x,y)
  if(!guide){
   orient(d.root,x,y)
   const facing=rearVisible(x,y)
   if(rear!==facing){rear=facing;onRear?.(rear)}
  }
  camera.aspect=w/h
  camera.position.z=165
  camera.fov=T.MathUtils.radToDeg(2*Math.atan((guide?size:span()/scale)/Math.min(1,w/h)/330))
  camera.updateProjectionMatrix()
  shadow.update(open)
  renderer.render(scene,camera)
 }
 const observer=new ResizeObserver(()=>{
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  draw()
 })
 observer.observe(canvas)
 function animate(a,b,target,z=1){
  cancelAnimationFrame(frame)
  const start=performance.now(),from=[x,y,p,scale]
  function step(now){
   const t=quiet.matches?1:T.MathUtils.smoothstep(now-start,0,520)
   ;[x,y,p,scale]=[a,b,target,z].map((v,i)=>T.MathUtils.lerp(from[i],v,t))
   draw()
   if(t<1)frame=requestAnimationFrame(step)
  }
  step(start)
 }
 function glide(vx,vy){
  let last=performance.now()
  function step(now){
   const dt=Math.max(0,now-last)
   last=now
   const [dx,nextX]=coast(vx,dt),[dy,nextY]=coast(vy,dt)
   vx=nextX;vy=nextY
   x=T.MathUtils.clamp(x+dx,-limit,limit);y+=dy
   draw()
   if(Math.hypot(vx,vy)>.00008)frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 function release(){if(pressed)pressed.position.z=6.37;pressed=null}
 function press(button){
  clearTimeout(timer);release();pressed=button
  button.position.z=6.09
  d.press(button.userData.key);draw()
  timer=setTimeout(()=>{release();draw()},145)
 }
 function hit(e){
  const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
  return buttonAt(d,ray)
 }
 function reset(){
  const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v))
  animate(x+wrap(-.17-x),y+wrap(-.22-y),0)
 }
 function zoom(value){
  cancelAnimationFrame(frame)
  scale=magnify(value)
  frame=requestAnimationFrame(draw)
 }
 function cancel(e){
  fingers.up(e)
  if(drag?.id===e.pointerId)drag=null
 }
 const events={
  wheel(e){
   if(guide||drag)return
   e.preventDefault()
   zoom(scale*Math.exp(-e.deltaY*(e.ctrlKey ? .009 : .0015)*(e.deltaMode===1?16:1)))
  },
  pointerdown(e){
   if(guide||e.button!==0)return
   cancelAnimationFrame(frame)
   canvas.setPointerCapture(e.pointerId)
   if(fingers.down(e,scale)){drag=null;tap=null;return}
   const diameter=Math.min(canvas.clientWidth,canvas.clientHeight)*48*scale/span()
   drag={left:e.clientX,top:e.clientY,id:e.pointerId,diameter,time:e.timeStamp,
    button:hit(e),vx:0,vy:0,moving:false}
  },
  pointermove(e){
   if(guide)return
   const next=fingers.move(e,scale)
   if(next!=null){zoom(next);return}
   if(!drag){canvas.style.cursor=hit(e)?'pointer':'grab';return}
   if(e.pointerId!==drag.id)return
   const dx=e.clientX-drag.left,dy=e.clientY-drag.top
   if(!drag.moving&&Math.hypot(dx,dy)<4)return
   drag.moving=true;tap=null
   const dt=Math.max(8,e.timeStamp-drag.time)
   const [a,b]=turn(x,y,dx,dy,drag.diameter)
   const smooth=(prev,angle)=>T.MathUtils.clamp(.4*prev+.6*angle/dt,-.004,.004)
   drag.vx=smooth(drag.vx,a-x)
   drag.vy=smooth(drag.vy,b-y)
   drag.time=e.timeStamp;drag.left=e.clientX;drag.top=e.clientY
   x=a;y=b
   if(frame!==undefined)cancelAnimationFrame(frame)
   frame=requestAnimationFrame(draw)
  },
  pointerup(e){
   if(fingers.up(e))return
   if(!drag||e.pointerId!==drag.id)return
   const g=drag
   drag=null
   if(!g.moving){
    const previous=tap
    tap=null
    if(g.button){
     if(g.button===hit(e))press(g.button)
    }else if(previous&&e.timeStamp-previous.timeStamp<340&&
     Math.hypot(e.clientX-previous.clientX,e.clientY-previous.clientY)<24)reset()
    else tap=e
   }
   if(g.moving&&!quiet.matches&&e.timeStamp-g.time<65){
    cancelAnimationFrame(frame)
    glide(g.vx,g.vy)
   }
  },
  pointercancel:cancel,lostpointercapture:cancel,
  keydown(e){
   if(guide)return
   if(e.key==='Home')reset()
   if(e.key==='+'||e.key==='=')zoom(scale*1.12)
   if(e.key==='-')zoom(scale/1.12)
   if(e.key.toLowerCase()==='f')animate(-.1,Math.round(y/Math.PI)*Math.PI-Math.PI+.08,0,scale)
   const i=['ArrowLeft','Enter','ArrowRight'].indexOf(e.key)
   if(!guide&&i!==-1){e.preventDefault();press(d.buttons[i])}
  }
 }
 for(const [name,fn] of Object.entries(events))canvas.addEventListener(name,fn)
 const walk=setInterval(()=>{if(!quiet.matches&&!drag&&!document.hidden&&p===0&&d.tick())draw()},400)
 return {
  select(bytes){d.changeSprite(bytes);draw()},
  setClip(on){
   if(on)d.lid.add(clip)
   else d.lid.remove(clip)
   legend.visible=!on
   shadow.dispose();shadow=contactShadow(renderer,scene,d.root,key)
   const rear=Math.PI+Math.round((y-Math.PI)/(2*Math.PI))*2*Math.PI
   animate(.13,rear+(on?.56:.08),0,1)
  },
  stage(value){
   guide=true;p=value;draw()
   if(!quiet.matches)canvas.animate([{opacity:.2,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:290,easing:'ease-out'})
  },
  dispose(){
   clearInterval(walk);clearTimeout(timer);cancelAnimationFrame(frame);observer.disconnect()
   for(const [name,fn] of Object.entries(events))canvas.removeEventListener(name,fn)
   finish.dispose();shadow.dispose()
   if(!clip.parent)d.lid.add(clip) // Dispose detached cover resources too.
   scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
   d.disposeHiddenDisplay();env.dispose();renderer.dispose()
  }
 }
}
