import {backCover,decal} from './detail.js'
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
 const mounts=[[-16,11.35],[16,11.35],[-16,-11.35],[16,-11.35]]
 const vent=[[ -7,11, .47 ]]
 for(let i=0;i<8;i++)vent.push([-7+2*Math.cos(i*tau/8),11+2*Math.sin(i*tau/8),.45])
 const well=()=>circle(4.6,-2.1,10.45)
 plate(rear,black,circle(0,0,19.04),-6.6,1.35,[well(),...vent.map(v=>circle(...v))])
 plate(rear,rubber,circle(4.6,-2.1,11.3),-6.72,4.6,[well()])
 for(const [x,y] of mounts){
  plate(rear,black,circle(x,y,1.92),-5.85,5.8,[circle(x,y,.72)])
  cylinder(rear,ink,x,y,-6.56,1.49,.2)
  plate(front,white,circle(x,y,1.49),.12,3.87,[circle(x,y,.68)])
  plate(front,ink,circle(x,y,.68),.18,2.45,[circle(x,y,.52)])
  screw(bolts,x,y,-6.82,-1)
 }
 // Keep the resonator clear of the nearby battery well.
 plate(rear,ink,circle(-7,11,5.83),-5.21,.87,[circle(-7,11,5.55)])
 cylinder(rear,gold,-7,11,-5,5.48,.45)
 cylinder(rear,steel,-7,11,-4.7,4.03,.28)
 for(const x of [-7,-2.3])cylinder(rear,steel,x,11,-4.47,.62,.32)
 for(const x of [-16,16])for(const y of [-7,0,7]){
  box(rear,ink,x,y,-4.51,4,.57,1.74)
 }
 for(const x of [-6,6])box(rear,black,x,18.3,-3.5,1,2.6,3.5)
 for(const x of [-18.3,18.3])for(const y of [-4,4]){
  box(front,white,x,y,3.5,.7,4,2.61)
  box(front,white,x,y,2.61,2.6,.55,1)
 }
 for(const x of [-8,0,8])box(front,white,x,15,3.94,.65,4,1.79)
 backCover({lid,rear,cell,mesh,mat,plate,circle,screw,box,steel,black,ink})
 box(cell,ink,4.6,-6.8,-5.48,3.1,.29,.03)
 box(cell,ink,4.6,-6.8,-5.48,.29,3.1,.03)
 // Face, LCD carrier, backing and single silicone keypad
 const window=new T.Shape().setFromPoints([[-13, -6.7],[13,-6.7],[13,11.4],[-13,11.4]].map(v=>new T.Vector2(...v)))
 const faceplate=plate(front,shell,circle(0,0,20.01),0,1.03,[window,...keys.map(([x,y,r])=>circle(x,y,r+.19))])
 // Share the rim’s coordinates with the shell shader.
 faceplate.geometry.translate(0,0,4.73)
 box(front,black,0,2.35,4.03,29,20.5,1.35,.48)
 box(front,mat(0xa6a6a3,.46,.52),0,2.35,3.31,27.85,19.4,.13)
 for(const x of [-12.8,12.8])for(const y of [-6.3,11])box(front,black,x,y,3.16,1.6,1.3,.25)
 decal(front,mesh,'LCD backing',8,1.5,3.232,7,4,c=>{
  c.fillStyle='#4f504c';c.font='bold 1.1px monospace'
  c.fillText('96 × 64',0,0)
 })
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
 // A thin dark insulation layer, two formed springs and a retaining tab.
 cylinder(board,mat(0x202321,.72),4.6,-2.1,-.64,10.19,.06)
 for(const x of [2.25,6.95]){
  box(board,steel,x,.2,-1.55,1.68,9,.33).rotation.x=-.13
  cylinder(board,steel,x,4,-2.09,.84,.24)
  box(board,ink,x,.3,-1.74,.52,4.45,.032,.016).rotation.x=-.13
  cylinder(board,ink,x,-4,-1.21,.4,.1)
 }
 box(board,steel,4.6,-4,-1,6.4,2,.36)
 box(board,steel,4.6,8,-1.43,4,.55,1.5)
 for(const x of [3.25,5.95])box(board,steel,x,7.87,-3.14,1.24,.24,2.32,.11).rotation.x=-.11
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
  const key=[front.rotation.x,front.position.y,front.position.z,unplug,rear.position.x,rear.position.z].join(',')
  if(last===key)return
  last=key
  front.updateMatrix()
  const base=new T.Vector3(0,12,3.24).applyMatrix4(front.matrix)
  const tip=new T.Vector3(0,1.6,1.64).lerp(new T.Vector3(0,-.5,2.7).applyMatrix4(front.matrix),T.MathUtils.smoothstep(unplug,.25,1))
  const bend=base.clone().lerp(tip,.45)
  bend.y+=1+3.1*(1-unplug)*T.MathUtils.smoothstep(front.position.z,0,14)
  bend.z-=.48+1.25*unplug
  const curve=new T.QuadraticBezierCurve3(base,bend,tip)
  const g=new T.PlaneGeometry(8,1,1,20)
  curve.getPoints(20).forEach((v,i)=>{for(let j=0;j<2;j++)g.attributes.position.setXYZ(2*i+j,j?4:-4,v.y,v.z)})
  g.computeVertexNormals();ribbon.geometry.dispose();ribbon.geometry=g
  rear.updateMatrix()
  leads.forEach((wire,i)=>{
   const end=new T.Vector3(-7+i*4.7,11,-4.45).applyMatrix4(rear.matrix)
   const path=new T.QuadraticBezierCurve3(new T.Vector3(-16,9-i,-.81),new T.Vector3(-19-i+rear.position.x*.28,16+i,end.z*.57),end)
   wire.geometry.dispose();wire.geometry=new T.TubeGeometry(path,24,.21,6)
  })
 }
}
