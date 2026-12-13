import {wear} from './wear.js'
import * as T from 'three'
import {assembly} from '../src/device.js'
import {pose} from '../src/teardown.js'
import {contactShadow} from '../src/shadow.js'
import {buttonAt} from '../src/interaction.js'

// An isolated product photography study. Three luminous panels reflect in
// the moulding as it turns. A long lens keeps perspective subtle.
export function studio(canvas,art,report){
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
 // The face plate is extruded at z=0, then positioned at 4.73 mm.
 // Bake that offset into the vertices so both meshes share casing coordinates.
 const shell=d.front.getObjectByName('Face').material
 for(const part of d.front.children){
  if(part.material===shell&&part.position.z){
   part.geometry.translate(0,0,part.position.z)
   part.position.z=0
  }
 }
 const finish=wear(d)
 const shadow=contactShadow(renderer,scene,d.root,key)
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let x=-.17,y=-.22,p=0,scale=1,drag,pressed,timer,frame,guide=false
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const {size,open}=pose(d,p,w/h,x,y)
  camera.aspect=w/h
  camera.position.z=165
  camera.fov=T.MathUtils.radToDeg(2*Math.atan((guide?size:62/scale)/Math.min(1,w/h)/330))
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
 function release(){if(pressed)pressed.position.z=6.37;pressed=null}
 function press(button){
  clearTimeout(timer);release();pressed=button
  button.position.z=6.09
  report(d.press(button.userData.key));draw()
  timer=setTimeout(()=>{release();draw()},145)
 }
 function hit(e){
  const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
  return buttonAt(d,ray)
 }
 const events={
  pointerdown(e){
   if(guide||!e.isPrimary)return
   cancelAnimationFrame(frame)
   const b=hit(e)
   if(b)return press(b)
   canvas.setPointerCapture(e.pointerId)
   drag={x,y,left:e.clientX,top:e.clientY,id:e.pointerId}
  },
  pointermove(e){
   if(guide)return
   if(!drag){canvas.style.cursor=hit(e)?'pointer':'grab';return}
   if(e.pointerId!==drag.id)return
   x=drag.x-(e.clientY-drag.top)*.009;y=drag.y+(e.clientX-drag.left)*.009;draw()
  },
  lostpointercapture(){drag=null},
  keydown(e){
   const i=['ArrowLeft','Enter','ArrowRight'].indexOf(e.key)
   if(!guide&&i!==-1){e.preventDefault();press(d.buttons[i])}
  }
 }
 for(const [name,fn] of Object.entries(events))canvas.addEventListener(name,fn)
 const walk=setInterval(()=>{if(!quiet.matches&&!document.hidden&&p===0&&d.tick())draw()},400)
 return {
  select(bytes){report(d.changeSprite(bytes));draw()},
  flip(){animate(-.1,Math.round(y/Math.PI)*Math.PI-Math.PI+.08,0,scale)},
  reset(){const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));animate(x+wrap(-.17-x),y+wrap(-.22-y),0)},
  zoom(){animate(x,y,0,scale>1?1:1.42)},
  stage(value){
   guide=true;p=value;draw()
   if(!quiet.matches)canvas.animate([{opacity:.2,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:290,easing:'ease-out'})
  },
  dispose(){
   clearInterval(walk);clearTimeout(timer);cancelAnimationFrame(frame);observer.disconnect()
   for(const [name,fn] of Object.entries(events))canvas.removeEventListener(name,fn)
   finish.dispose();shadow.dispose()
   scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
   d.disposeHiddenDisplay();env.dispose();renderer.dispose()
  }
 }
}
