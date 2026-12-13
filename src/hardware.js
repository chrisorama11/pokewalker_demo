import {fasteners,populate,keys} from './pcb.js'
import * as T from 'three'

// Dimensions in mm. Reference frames at 0:33, 0:36–39 and 1:42.
// The flex and piezo leads are schematic, with endpoints in assembly coordinates.
export function hardware({front,rear,lid,bolts,board,keypad,cell,mat,box,mesh,steel,gold,pcb,retainers,dark,white,shell,ceramic}){
 const tau=2*Math.PI,black=mat(0x18181b,.4),rubber=mat(0x79797a,.82),ink=mat(0x353438)
 const circle=(x,y,r)=>new T.Shape().absarc(x,y,r,0,tau)
 function plate(group,color,s,z,d,holes=[]){
  s.holes.push(...holes)
  return mesh(group,new T.ExtrudeGeometry(s,{depth:d,curveSegments:48,bevelEnabled:false}),color,0,0,z)
 }
 const cylinder=(g,m,x,y,z,r,h)=>mesh(g,new T.CylinderGeometry(r,r,h,48).rotateX(Math.PI/2),m,x,y,z)
 function screw(g,x,y,z,side){
  cylinder(g,steel,x,y,z-side*1.75,.56,3.5)
  cylinder(g,steel,x,y,z,1.14,.43)
  if(g===bolts){
   for(let i=0;i<3;i++){
    const a=tau*i/3
    box(g,black,x+.34*Math.cos(a),y+.34*Math.sin(a),z-.223,.94,.28,.025).rotation.z=a
   }
   return
  }
  for(const a of [0,Math.PI/2])box(g,black,x,y,z+side*.223,1.52,.31,.025).rotation.z=a
 }
 const mounts=[[-16,12],[16,12],[-16,-12],[16,-12]]
 const vent=[[ -7,11, .47 ]]
 for(let i=0;i<8;i++)vent.push([-7+2*Math.cos(i*tau/8),11+2*Math.sin(i*tau/8),.45])
 const well=()=>circle(4.6,-2.1,10.45)
 plate(rear,black,circle(0,0,19.04),-6.6,1.35,[well(),...vent.map(v=>circle(...v))])
 plate(rear,rubber,circle(4.6,-2.1,11.3),-6.72,4.6,[well()])
 for(const [x,y] of mounts){
  plate(rear,black,circle(x,y,1.92),-5.85,5.8,[circle(x,y,.72)])
  cylinder(rear,ink,x,y,-6.56,1.49,.2)
  screw(bolts,x,y,-6.85,-1)
 }
 cylinder(rear,gold,-7,11,-5,7.4,.45)
 cylinder(rear,steel,-7,11,-4.7,5.5,.28)
 for(const x of [-4,4])box(rear,black,x,17,-3.5,1,3,4)
 const door=new T.Shape()
 door.moveTo(-10,-18).lineTo(9,-18).quadraticCurveTo(20,-13,19,0)
 door.quadraticCurveTo(18,11,11,14).lineTo(-2,14).lineTo(-2,5).lineTo(-16,5)
 door.quadraticCurveTo(-19,2,-16,-2).lineTo(-10,-2).closePath()
 plate(lid,mat(0x242429),door,-7.65,.87,[circle(-14,1.5,1.3)])
 screw(lid,-14,1.5,-7.72,-1)
 for(let j=-1;j<=1;j++)box(lid,black,5+j*1.4,-14,-7.74,.55,4,.2)
 box(cell,ink,4.6,-6,-5.48,4,.29,.03)
 box(cell,ink,4.6,-6,-5.48,.29,4,.03)
 // Face, LCD carrier, backing and single silicone keypad
 const window=new T.Shape().setFromPoints([[-13, -6.7],[13,-6.7],[13,11.4],[-13,11.4]].map(v=>new T.Vector2(...v)))
 plate(front,shell,circle(0,0,20.01),4.73,1.03,[window,...keys.map(([x,y,r])=>circle(x,y,r+.19))])
 box(front,black,0,2.35,4.03,29,20.5,1.35,.48)
 box(front,white,0,2.35,3.33,10,14,.12)
 // Deep socket walls leave the keypad apertures open during the teardown.
 for(const [x,y,r] of keys){
  plate(front,ink,circle(x,y,r+.20),4.76,.96,[circle(x,y,r+.04)]).name='Button socket'
 }
 box(keypad,rubber,0,-13.6,2.43,22,7.1,.75,.35)
 for(const [x,y,r] of keys){
  cylinder(keypad,rubber,x,y,2.42,r+.91,.8)
  cylinder(keypad,black,x,y,1.52,r-.65,1)
 }
 // Stepped PCB outline with edge relief around the housing posts
 const edge=[[0,21.8],[7,20.7],[12,18],[14.6,15.8],[14,13],[14.7,11],[17.7,10],[19,8],[19,-8],[17.5,-9.9],[14.8,-10.1],[13.8,-12],[14.2,-15.8],[11,-18.6],[6,-20.8]]
 const outline=new T.Shape().setFromPoints([...edge,[0,-21.7],...edge.slice(1).reverse().map(([x,y])=>[-x,y])].map(v=>new T.Vector2(...v)))
 plate(board,pcb,outline,-.6,1.1,fasteners.map(([x,y])=>circle(x,y,.72)))
 populate({board,box,mesh,mat,steel,gold,dark,ceramic,outline,cylinder})
 for(const [x,y] of fasteners){
  plate(rear,black,circle(x,y,1.34),-5.24,4.64,[circle(x,y,.63)])
  screw(retainers,x,y,.75,1)
 }
 box(board,white,0,1,.99,10,2.5,.94)
 const latch=box(board,black,0,1.6,1.5,9,.9,.16)
 for(let i=-8;i<=8;i++)box(board,gold,i*.48,.55,1.48,.21,1,.1)
 for(const x of [2.25,6.95]){
  box(board,steel,x,.2,-1.55,1.68,9,.33).rotation.x=-.13
  cylinder(board,steel,x,4,-2.09,.84,.24)
 }
 box(board,steel,4.6,-4,-1,6.4,2,.36)
 box(board,steel,4.6,8,-1.43,4,.55,1.5)
 // Flexible connections. Regenerate only while their endpoints are moving.
 let last=''
 const ribbon=mesh(front.parent,new T.BufferGeometry(),mat(0xa65b1c,.38,.32))
 ribbon.name='LCD flex'
 ribbon.material.side=T.DoubleSide
 const film=document.createElement('canvas')
 film.width=340;film.height=256
 const ctx=film.getContext('2d')
 ctx.fillStyle='#a95a18';ctx.fillRect(0,0,340,256)
 for(let i=0;i<17;i++){
  ctx.fillStyle='#de933c';ctx.fillRect(20*i+5,0,10,256)
  ctx.fillStyle='#ffdb82';ctx.fillRect(20*i+4,228,12,28)
 }
 ribbon.material.color.set(0xffffff)
 ribbon.material.map=new T.CanvasTexture(film)
 ribbon.material.map.colorSpace=T.SRGBColorSpace
 const leads=[black,white].map(m=>{
  const wire=mesh(front.parent,new T.BufferGeometry(),m)
  wire.name='Piezo lead'
  return wire
 })
 return function links(unplug,clear){
  shell.userData.seated.value=1-T.MathUtils.smoothstep(-keypad.position.z,0,2)
  const opened=T.MathUtils.smoothstep(unplug,0,.25)
  latch.rotation.x=opened*1.3
  latch.position.z=1.5+.45*opened
  latch.position.y=1.6-.33*opened
  ribbon.visible=clear<1
  for(const lead of leads)lead.visible=rear.visible
  const key=[front.rotation.x,front.position.y,front.position.z,unplug,rear.position.x,rear.position.z].join(',')
  if(last===key)return
  last=key
  front.updateMatrix()
  const base=new T.Vector3(0,12,3.24).applyMatrix4(front.matrix)
  const tip=new T.Vector3(0,1.6,1.64).lerp(new T.Vector3(0,-.5,2.7).applyMatrix4(front.matrix),T.MathUtils.smoothstep(unplug,.25,1))
  const curve=new T.QuadraticBezierCurve3(base,base.clone().lerp(tip,.45).add(new T.Vector3(0,1,-.48)),tip)
  const g=new T.PlaneGeometry(8,1,1,20)
  curve.getPoints(20).forEach((v,i)=>{for(let j=0;j<2;j++)g.attributes.position.setXYZ(2*i+j,j?4:-4,v.y,v.z)})
  g.computeVertexNormals();ribbon.geometry.dispose();ribbon.geometry=g
  rear.updateMatrix()
  leads.forEach((wire,i)=>{
   const end=new T.Vector3(-7+i*6,11,-4.45).applyMatrix4(rear.matrix)
   const path=new T.QuadraticBezierCurve3(new T.Vector3(-16,9-i,-.81),new T.Vector3(-19-i+rear.position.x*.28,16+i,end.z*.57),end)
   wire.geometry.dispose();wire.geometry=new T.TubeGeometry(path,24,.21,6)
  })
 }
}
