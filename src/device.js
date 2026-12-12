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
 const shell=mat(0xffffff,.32)
 shell.onBeforeCompile=s=>{
  s.vertexShader='varying float heightY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheightY=position.y;')
  s.fragmentShader='varying float heightY;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=heightY>2.05?vec3(.63,.013,.032):heightY>-.95?vec3(.004):vec3(.88,.875,.89);')
 }
 const mesh=(parent,geometry,material,x=0,y=0,z=0)=>{
  let o=new T.Mesh(geometry,material);parent.add(o);o.position.set(x,y,z);return o
 }
 const box=(p,material,x,y,z,w,h,d,r=.04)=>mesh(p,new RoundedBoxGeometry(w,h,d,3,r),material,x,y,z)
 const disc=(p,m,x,y,z,r)=>mesh(p,new T.CircleGeometry(r,64),m,x,y,z)
 const buttons=[],keypad=new T.Group(),lid=new T.Group(),bolts=new T.Group()
 root.add(keypad,lid,bolts)
 for(let [type,n,...a] of parts){
  let group=/Left|Center|Right|Stem/.test(n)?keypad:/Rear|Lid|Seat|Steel|Slot|Vent/.test(n)?rear:/Cap|Cell/.test(n)?cell:/CPU|Lead|IR|EEPROM|BMA|Ring|Quartz/.test(n)?board:front
  let material=n==="Rear"?mat(0x19191d):n==='Face'?shell:/Steel|Cap|Cell|Lead|Quartz/.test(n)?steel:/Joint|Slot|Seat|Seam|Vent|Well|CPU|IR|EEPROM|BMA|Ring/.test(n)?dark:white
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
    buttons.push(o);o.userData.key=Math.sign(x)
    if(x)mesh(o,new T.CircleGeometry(1.7,3),mat(0xcac9c8),0,0,h/2+.01).rotation.z=x<0?Math.PI:0
   }
  }
  o.name=n
 }
 const bezel=(w,h,r,z,material)=>{
  const s=new T.Shape()
  s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h)
  if(!material.map){s.holes.push(new T.Path().absellipse(0,0,12,8,0,Math.PI*2));}
  return mesh(front,new T.ShapeGeometry(s),material,0,2.35,z)
 }
 bezel(14,9.95,1.65,6.012,mat(0x100f10,.56))
 const lcd=previewLCD(art),canvas=document.createElement('canvas')
 canvas.width=832;canvas.height=576
 const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let screen=bezel(13.2,9.17,1.1,6.03,new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 let uv=screen.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/26.4+.5,uv.getY(i)/18.34+.5)
 const blank=mat(0x96978b,.55),active=screen.material
 function update(){
  let {pixels,contrast,view,choice}=lcd.render()
  ctx.fillStyle=['#c0c0af','#aeafa0','#d0cfc3'][contrast];ctx.fillRect(0,0,832,576)
  pixels.forEach((c,i)=>{if(c){ctx.fillStyle=['','#929484','#616357','#292925'][c];ctx.fillRect(32+i%96*8,32+(i/96|0)*8,7.7,7.7)}})
  for(let [x,y] of [[46,0],[0,60],[-25,0],[0,-20]]){
   let g=ctx.createLinearGradient(x<0?832:0,y<0?576:0,x<0?832+x:x,y<0?576+y:y)
   g.addColorStop(0,'#18161088');g.addColorStop(1,'#18161000');ctx.fillStyle=g;ctx.fillRect(0,0,832,576)
  }
  tex.needsUpdate=true;return [view,choice]
 }
 update()
 // Approximate Side B layout, rear view. Trace paths are illustrative.
 const pcb=mat(0x176949,.55),copper=mat(0x36825b),mask=mat(0x112c24),ceramic=mat(0xb4a080)
 const links=hardware({front,rear,lid,bolts,board,keypad,cell,mat,box,mesh,steel,gold,pcb,copper,mask,dark,white,shell,ceramic})
 for(let [x,y] of [[-13,10],[-7,9],[-3,11],[-2,15],[1,14],[2,17],[5,16],[-14,-3],[-14,-6],[8,-14],[10,-12],[11,11],[-7,16],[-3.1,15]]){
  box(board,ceramic,x,y,-.88,.7,1.4,.48)
  for(let j of [-1,1])box(board,steel,x,y+j*.62,-.9,.76,.35,.54)
 }
 disc(board,white,-6.45,15,-1.56,.135).rotation.y=Math.PI
 return {links,keypad,lid,bolts,power(on){screen.material=on?active:blank},root,front,rear,board,cell,buttons,tick(){if(!lcd.advance())return false;update();return true},press(k){lcd.press(k);return update()}}
}
