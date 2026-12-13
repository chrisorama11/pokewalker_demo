import {buttonAt,wheelDelta,latestMove} from './interaction.js'
import {swipe} from './swipe.js'
import {pose,stages,fromDial,toDial} from './teardown.js'
import {contactShadow} from './shadow.js'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { assembly } from './device'
export function mount(canvas,embed,setProgress,art){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,40,-40,.1,400)
 cam.position.z=200
 const env=new RoomEnvironment(),gen=new T.PMREMGenerator(renderer),target=gen.fromScene(env,.035)
 scene.environment=target.texture;scene.environmentIntensity=.30
 gen.dispose();env.dispose()
 const light=new T.DirectionalLight(0xfffbf6,1.72);light.position.set(-60,78,68)
 const edge=new T.DirectionalLight(0xe5eeff,.84)
 edge.position.set(6,3,-4);scene.add(edge)
 const d=assembly(art);scene.add(light,d.root,new T.HemisphereLight(0xf5f8ff,0xffefd9,.67))
 // Only render the key light shadow when the pose changes. LCD frame
 // changes do not move any geometry.
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 light.castShadow=true
 Object.assign(light.shadow.camera,{left:-56,right:56,top:56,bottom:-56,near:30,far:205})
 light.shadow.camera.updateProjectionMatrix()
 light.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:2048)
 light.shadow.bias=-.00015
 light.shadow.normalBias=.055
 light.shadow.radius=2
 d.root.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  o.receiveShadow=true
  o.castShadow=true
 })
 const shadow=contactShadow(renderer,scene,d.root,light)
 let orbitX=0,orbitY=0,x=-.16,y=-.14,scale=1,p=0,drag=null,pressed=null,timer

 function draw(changed=true){
  let w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  let {size,open}=pose(d,p,w/h,x,y,orbitX,orbitY)
  if(!embed)size=Math.min(74,60+12*Math.max(0,w/h-.8))
  size/=scale
  let unit=size/Math.min(w,h)
  cam.left=-w*unit/2;cam.right=-cam.left;cam.top=h*unit/2;cam.bottom=-cam.top;cam.updateProjectionMatrix()
  shadow.update(open)
  if(changed)renderer.shadowMap.needsUpdate=true
  renderer.render(scene,cam)
 }
 const resize=new ResizeObserver(()=>{
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);draw()
 })
 resize.observe(canvas)
 let frame,destination
 function rotate(toX,toY,toScale=scale){
  cancelAnimationFrame(frame)
  const a=x,b=y,c=scale,start=performance.now()
  function step(now){
   const t=motion.matches?1:T.MathUtils.smoothstep(now-start,0,560)
   x=a+(toX-a)*t;y=b+(toY-b)*t;scale=c+(toScale-c)*t
   draw()
   if(t<1)frame=requestAnimationFrame(step)
  }
  step(start)
 }
 function flip(){
  // Turn to the closest opposite face and remove any accumulated pitch.
  const toY=Math.round(y/Math.PI)*Math.PI-Math.PI
  rotate(-.08,toY+.09)
 }
 function reset(){
  if(embed){orbitX=orbitY=0;scale=1;x=-.16;y=-.14;scrub(0);return}
  const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v))
  rotate(x+wrap(-.16-x),y+wrap(-.14-y),1)
 }
 function settle(target){
  cancelAnimationFrame(frame)
  const from=p,start=performance.now()
  if(motion.matches||target===from)return scrub(target)
  destination=target
  function step(now){
   const t=T.MathUtils.clamp((now-start)/360,0,1)
   progress(t===1?target:from+(target-from)*t*t*(3-2*t))
   if(t===1)destination=undefined
   if(t<1)frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 function advance(direction){
  const start=destination??p
  settle(direction>0?stages.find(([v])=>v>start)?.[0]??1:stages.findLast(([v])=>v<start)?.[0]??0)
 }
 function scrub(v){cancelAnimationFrame(frame);destination=undefined;progress(v)}
 function progress(v){p=T.MathUtils.clamp(v,0,1);setProgress(p);draw()}
 function zoom(z){cancelAnimationFrame(frame);scale=T.MathUtils.clamp(scale*z,.7,2.6);draw(false)}
 const ray=new T.Raycaster()
 function hit(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),cam)
  return buttonAt(d,ray)
 }
 function release(){if(pressed){pressed.position.z=6.37;pressed=null;draw()}}
 function key(b){
  release();pressed=b;b.position.z=6.09
  canvas.dataset.lcd=d.press(b.userData.key).join('-');draw()
  clearTimeout(timer);timer=setTimeout(release,160)
 }
 const moves=latestMove(e=>{
   if(!drag){if(!embed)canvas.style.cursor=hit(e)?'pointer':'grab';return}
   const dx=e.clientX-drag.a,dy=e.clientY-drag.b
   if(drag.id!==e.pointerId)return
   if(drag.swipe){
    const move=drag.swipe(dx,dy)
    if(move&&move.progress!==p)scrub(move.progress)
   }
   else if(embed){orbitX=drag.orbitX-dy*.006;orbitY=drag.orbitY+dx*.006;draw()}
   else {x=drag.x-dy*.009;y=drag.y+dx*.009;draw()}
 })
 const events={
  wheel(e){
   const delta=wheelDelta(e,embed&&canvas.dataset.viewer!=='true')
   if(!delta)return
   if(embed&&((p===1&&delta>0)||(p===0&&delta<0)))return
   e.preventDefault();embed?scrub(fromDial(toDial(p)+delta/170)):zoom(Math.exp(-delta*.001))
  },
  pointerdown(e){
   if(!e.isPrimary)return
   moves.clear()
   canvas.setPointerCapture(e.pointerId)
   let b=!embed&&hit(e)
   if(b){cancelAnimationFrame(frame);key(b);return}
   cancelAnimationFrame(frame);destination=undefined
   drag={id:e.pointerId,orbitX,orbitY,a:e.clientX,b:e.clientY,x,y,p}
   if(embed&&e.pointerType==='touch')drag.swipe=swipe(p,canvas.dataset.viewer==='true')
  },
  pointermove(e){if(e.isPrimary)moves.push(e)},
  pointerup(e){
   if(drag?.id!==e.pointerId)return
   moves.flush()
   const gesture=drag
   drag=null
   if(gesture.swipe){
    const move=gesture.swipe(e.clientX-gesture.a,e.clientY-gesture.b)
    if(move)settle(move.target)
   }
  },
  pointercancel(e){
   if(drag?.id!==e.pointerId)return
   moves.clear()
   if(drag.swipe&&p!==drag.p)scrub(drag.p)
   drag=null
  },
  lostpointercapture(e){if(drag?.id===e.pointerId){moves.clear();drag=null}},
  keydown(e){
   const i=['ArrowLeft','Enter','ArrowRight'].indexOf(e.key)
   if(i<0)return
   e.preventDefault()
   if(embed)advance(i===0?-1:1)
   else key(d.buttons[i])
  }
 }
 for(let k in events)canvas.addEventListener(k,events[k],{passive:false})
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function changeSprite(next){
  if(next===art)return
  art=next
  canvas.dataset.lcd=d.changeSprite(next).join('-')
  draw(false)
 }
 const walk=setInterval(()=>{
  if(art?.length===1536&&!motion.matches&&!document.hidden&&p<.13&&d.front.matrixWorld.elements[10]>0&&d.tick())draw(false)
 },400)
 return {scrub,advance,zoom,flip,reset,changeSprite,dispose(){
  moves.clear();cancelAnimationFrame(frame);clearInterval(walk);clearTimeout(timer);resize.disconnect()
  for(let k in events)canvas.removeEventListener(k,events[k])
  shadow.dispose();light.shadow.dispose()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
  d.disposeHiddenDisplay();target.dispose();renderer.dispose()
 }}
}
