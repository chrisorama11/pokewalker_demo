import {moulding,display,cutaway} from './finish.js'
import {hardware} from './hardware.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import parts from './parts.json' with {type:'json'}
import {previewLCD} from './lcd.js'
export function assembly(art){
 const root=new T.Group(),front=new T.Group(),rear=new T.Group(),cell=new T.Group(),board=new T.Group()
 root.add(front,rear,cell,board)
 const mat=(color,roughness=.35,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const white=mat(0xe9e7e5),dark=mat(0x242322),steel=mat(0xbbb9b5,.28,.85),gold=mat(0xe9bc69,.27,.67)
 const shell=moulding(),cap=mat(0xe6e5e0,.43)
 const mesh=(parent,geometry,material,x=0,y=0,z=0)=>{
  let o=new T.Mesh(geometry,material);parent.add(o);o.position.set(x,y,z);return o
 }
 const box=(p,material,x,y,z,w,h,d,r=.04)=>mesh(p,new RoundedBoxGeometry(w,h,d,3,r),material,x,y,z)
 const disc=(p,m,x,y,z,r)=>mesh(p,new T.CircleGeometry(r,64),m,x,y,z)
 const buttons=[],keypad=new T.Group(),lid=new T.Group(),bolts=new T.Group()
 const retainers=new T.Group()
 root.add(lid,bolts,retainers)
 front.add(keypad)
 for(let [type,n,...a] of parts){
  let group=/Left|Center|Right|Stem/.test(n)?keypad:/Rear|Lid|Seat|Steel|Slot|Vent/.test(n)?rear:/Cap|Cell/.test(n)?cell:/CPU|Lead|IR|EEPROM|BMA|Ring|Quartz/.test(n)?board:front
  let material=n==="Rear"?mat(0x252528,.53):n==='Face'?shell:/Steel|Cap|Cell|Lead|Quartz/.test(n)?steel:/Joint|Slot|Seat|Seam|Vent|Well|CPU|IR|EEPROM|BMA|Ring/.test(n)?dark:white
  let o
  if(type==='lathe'){
   let g=new T.LatheGeometry(a[0].map(v=>new T.Vector2(...v)),160)
   g.rotateX(Math.PI/2);o=mesh(group,g,material)
  }else if(type==='box'){
   let [w,h,d,x,y,z,e,angle]=a;o=box(group,material,x,y,z,w,h,d,e);o.rotation.z=angle||0
  }else{
   let [r,z,h,x=0,y=0,e=.1]=a
   const pts=[new T.Vector2(0,-h/2)]
   e=Math.min(e,h/2)
   for(let sign of [-1,1])for(let i=0;i<=8;i++){
    let t=(i/8+(sign<0?-1:0))*Math.PI/2
    pts.push(new T.Vector2(r-e+e*Math.cos(t),sign*(h/2-e)+e*Math.sin(t)))
   }
   pts.push(new T.Vector2(0,h/2))
   o=mesh(group,new T.LatheGeometry(pts,96).rotateX(Math.PI/2),material,x,y,z)
   if(['Left','Center','Right'].includes(n)){
    o.material=cap;buttons.push(o);o.userData.key=Math.sign(x)
    if(x){
     const arrow=new T.Shape()
     arrow.moveTo(-.82,-1.12).lineTo(1.08,0).lineTo(-.82,1.12).closePath()
     const stamp=new T.ExtrudeGeometry(arrow,{depth:.014,bevelSegments:2,bevelSize:.06,bevelThickness:.032})
     mesh(o,stamp,mat(0xaaa9a4,.51),0,0,h/2+.01).rotation.z=x<0?Math.PI:0
    }
   }
  }
  o.name=n
 }
 let lcd=previewLCD(art)
 const canvas=document.createElement('canvas')
 canvas.width=832;canvas.height=576
 const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let screen=display(front,mesh,tex)
 let uv=screen.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/26.4+.5,uv.getY(i)/18.34+.5)
 const blank=mat(0x96978b,.55),active=screen.material
 function update(){
  let {pixels,contrast,view,choice}=lcd.render()
  const paper=ctx.createLinearGradient(0,0,120,576)
  paper.addColorStop(0,['#bfc2af','#b1b59f','#d2d3c4'][contrast])
  paper.addColorStop(1,['#a8ae98','#999e86','#c1c4ae'][contrast])
  ctx.fillStyle=paper;ctx.fillRect(0,0,832,576)
  pixels.forEach((c,i)=>{if(c){ctx.fillStyle=['','#929484','#616357','#292925'][c];ctx.fillRect(32+i%96*8,32+(i/96|0)*8,8,8)}})
  for(let [x,y] of [[46,0],[0,60],[-25,0],[0,-20]]){
   let g=ctx.createLinearGradient(x<0?832:0,y<0?576:0,x<0?832+x:x,y<0?576+y:y)
   g.addColorStop(0,'#18161068');g.addColorStop(1,'#18161000');ctx.fillStyle=g;ctx.fillRect(0,0,832,576)
  }
  tex.needsUpdate=true;return [view,choice]
 }
 update()
 // Approximate Side B layout, rear view. Trace paths are illustrative.
 const pcb=mat(0x176949,.55),ceramic=mat(0xb4a080)
 const links=hardware({front,rear,lid,bolts,board,keypad,cell,mat,box,mesh,steel,gold,pcb,retainers,dark,white,shell,ceramic})
 disc(board,white,-6.45,15,-1.56,.135).rotation.y=Math.PI
 const housing=cutaway([rear,...root.children.filter(o=>o.name==='Piezo lead')])
 return {changeSprite(next){lcd=previewLCD(next);return update()},disposeHiddenDisplay(){if(screen.material===blank){tex.dispose();active.dispose()}else blank.dispose()},housing,links,retainers,keypad,lid,bolts,power(on){screen.material=on?active:blank},root,front,rear,board,cell,buttons,tick(){if(!lcd.advance())return false;update();return true},press(k){lcd.press(k);return update()}}
}
