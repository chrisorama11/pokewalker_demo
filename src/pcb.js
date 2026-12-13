import * as T from 'three'

// Board coordinates in mm, viewed through the display. Placement is estimated
// from iFixit guide 163813, steps 4–7. Routing and legends are illustrative.
export const fasteners=[[-12,16],[12,16],[0,-19.3]]
export const keys=[[-10.8,-13.05,2.72],[0,-14.6,3.48],[10.8,-13.05,2.72]]
const markings={CPU:'H8/38606',EEPROM:'M95512',BMA150:'BMA150',Quartz:'',IR:''}
const passives=[
 [-16.9,-4],[-15.4,-4],[-13.9,-4],[-12.4,-4],[-15,-7,1],
 [-10.6,-1,1],[-10.6,-2.4,1],[-8.3,-1],[-7,-1],
 [-6.8,5.2],[-6.8,7.4],[-5.5,7.4],[-5.5,9.6],[-4.1,9.6],
 [-6.3,11.4,1],[-4.3,11.4,1],[-2.8,14],[-1.4,14],
 [-5.5,16.6,1],[-3.2,16.6,1],[1.2,16],[2.5,16],[3.8,16],
 [9,14,1],[9,12.6,1],[10.7,-13],[12.1,-13]
]
function surface(width,height,res){
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(width*res);canvas.height=Math.ceil(height*res)
 const c=canvas.getContext('2d')
 c.translate(canvas.width/2,canvas.height/2)
 c.scale(canvas.width/width,-canvas.height/height)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return {c,map}
}
function print(c,x,y,size,str,back=false){
 c.save();c.translate(x,y);c.scale((back?-1:1)*size/100,-size/100)
 c.fillStyle='#edeed6';c.textAlign='center';c.textBaseline='middle'
 c.font='bold 100px monospace';c.fillText(str,0,0);c.restore()
}
function artwork(back,chips){
 const {c,map}=surface(48,48,40)
 c.fillStyle=back?'#116440':'#147048';c.fillRect(-24,-24,48,48)
 function dot(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function route(points,width=.12,color='#37885a'){
  c.lineWidth=width;c.strokeStyle=color;c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.stroke()
 }
 function via(x,y){
  dot(x,y,.235,'#649461');dot(x,y,.154,'#163e2c');dot(x,y,.089,'#09271c')
 }
 const silk='#dbe6c6'
 if(back){
  for(let i=0;i<6;i++){
   const x=-13.4+i*.56
   route([[x,4],[x,7.6-i*.26],[x+2.3,9.9-i*.26],[x+2.3,12]])
   route([[x,3],[x,-3-i*.35],[x+5,-8-i*.35],[x+5,-12-i*.5]])
   via(x+5,-12-i*.5)
   route([[-11,5-i*.56],[-8+i*.3,5-i*.56],[-4+i*.3,9-i*.56],[-4+i*.3,12.7]])
  }
  for(let i=0;i<8;i++){
   const x=-5+i*.82
   route([[x,19],[x,17.9],[x+2.4,15.5],[x+2.4,11]])
   via(x+2.4,11)
  }
  // Route around the cell footprint, with via pairs on the perimeter.
  for(let i=0;i<5;i++){
   const x=15.4+i*.46
   route([[3+i*.51,15],[3+i*.51,12+i*.42],[x-5,12+i*.42],[x,7+i*.42],[x,-6],[x-2,-8]])
   via(x-2,-8)
   const y=-13.3-i*.42
   route([[-10-i*.48,-4],[-10-i*.48,y+4],[-6-i*.48,y],[6+i*.48,y],[10+i*.48,y+4]])
   via(10+i*.48,y+4)
  }
  dot(4.6,-2.1,10.35,'#182121')
  for(const [,x,y,w,h] of chips){
   c.strokeStyle=silk;c.lineWidth=.095;c.strokeRect(x-w/2-.27,y-h/2-.27,w+.54,h+.54)
   c.fillStyle='#0c372aa8';c.fillRect(x-w/2-.12,y-h/2-.27,w+.4,h+.38)
  }
  for(const [x,y,str] of [[-12,.38,'U1'],[-5.4,12,'U3'],[-9,9.7,'U2'],[-15,12,'X1'],[5,18,'IR']])print(c,x,y,.66,str,true)
  print(c,3,-15.3,1.05,'NTR-032',true)
  print(c,3,-16.7,.64,'SIDE B',true)
  for(const [x,y] of passives){
   c.fillStyle='#103927';c.fillRect(x-.52,y-.92,1.1,1.8)
  }
 }else{
  for(let i=0;i<17;i++){
   const x=(i-8)*.48,dx=i<8?-1:1,y=4+Math.abs(i-8)*.42
   route([[x,1],[x,y],[x+dx*4.5,y+4.5],[x+dx*4.5,14]])
   via(x+dx*4.5,14)
  }
  c.fillStyle='#15211d'
  c.beginPath();c.moveTo(-13.5,-9);c.lineTo(13.5,-9);c.lineTo(13.1,-15.4)
  c.quadraticCurveTo(0,-24.8,-13.1,-15.4);c.closePath();c.fill()
  for(const [x,y,r] of keys){
   for(let j=0;j<2;j++){
    const a=x+j*.65,b=x*.28+j*.65
    route([[a,y],[a,-8+j*.64],[b,-8+j*.64+Math.abs(a-b)*.7],[b,0]],.19)
   }
   dot(x,y,r*.94,'#0a3223')
   for(const sign of [-1,1]){
    const rail=Array.from({length:25},(_,i)=>{
     const a=(i-12)*.105
     return [x+Math.sin(a)*r*.78,y+sign*Math.cos(a)*r*.78]
    })
    route(rail,.21,'#e4bd65')
   }
   for(let i=-3;i<=3;i++){
    const h=Math.sqrt((r*.78)**2-(i*.46)**2),tip=i%2?.41:0
    route([[x+i*.46,y-h+tip],[x+i*.46,y+h-.41+tip]],.24,'#e4bd65')
   }
  }
  for(let i=0;i<8;i++)for(const side of [-1,1]){
   const x=side*(10+i*.77),y=-6+i*.55
   route([[x,8],[x,y+2],[x-side*2,y],[side*6,y]])
   via(side*6,y)
  }
  c.strokeStyle=silk;c.lineWidth=.11
  c.strokeRect(-5.43,-.67,10.86,3.34)
  print(c,-6.8,1,.74,'J1')
  print(c,0,16.7,1.2,'NTR-032')
  print(c,0,-5,.88,'SIDE A')
  for(const [x,y,label] of [[-14.5,-10,'L'],[0,-10,'OK'],[14.5,-10,'R']])print(c,x,y,.85,label)
 }
 for(const [x,y] of fasteners)dot(x,y,1.43,'#ccb370')
 for(const [x,y] of [[-17,7],[-15,-9],[-12,-16],[5,-17],[13,9],[5,15],[-7,18]]){
  for(let i=0;i<5;i++)via(x+i*.74,y)
 }
 return map
}

export function populate({board,box,mesh,mat,steel,gold,dark,ceramic,outline,cylinder}){
 const chips=Object.entries(markings).map(([name,label])=>{
  const {position:{x,y},geometry:{parameters:{width,height}}}=board.getObjectByName(name)
  return [name,x,y,width,height,label]
 })
 // Clip both printed layers to the actual routed perimeter and drill holes.
 for(const back of [false,true]){
  const g=new T.ShapeGeometry(outline,48),{position,uv}=g.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/48,.5+position.getY(i)/48)
  const m=mat(0xffffff,.55)
  m.map=artwork(back,chips);m.side=back?T.BackSide:T.FrontSide
  mesh(board,g,m,0,0,back?-.605:.505).name=back?'Side B':'Side A'
 }
 for(const [name,x,y,w,h,label] of chips){
  const part=board.getObjectByName(name)
  if(!label)continue
  part.material=mat(0x222426,.68)
  const vertical=h>w
  const {c,map}=surface(vertical?h:w,vertical?w:h,144)
  print(c,0,0,name==='CPU'?.68:.52,label)
  if(name==='CPU')print(c,0,-1,.44,'RENESAS')
  if(name==='BMA150'){
   c.fillStyle='#b0afa8';c.fillRect(-.86,.51,1.72,.043)
   print(c,0,-.6,.34,'BOSCH')
  }
  const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  const mark=mesh(part,new T.PlaneGeometry(vertical?h:w,vertical?w:h),ink,0,0,-part.geometry.parameters.depth/2-.008)
  mark.raycast=()=>{}
  mark.rotation.y=Math.PI
  if(vertical)mark.rotateZ(Math.PI/2)
 }
 // Schematic optical windows face the top of the case. Package markings
 // and contact geometry illustrate function rather than a measured pinout.
 const ir=board.getObjectByName('IR')
 ir.material=mat(0x251924,.29)
 const lens=mat(0x461525,.12,.18)
 for(const sign of [-1,1]){
  const optic=mesh(ir,new T.SphereGeometry(.78,32,16),lens,sign*1.83,1.46,0)
  optic.scale.y=.78
  optic.name=sign===1?'IR receiver':'IR emitter'
  box(ir,dark,sign*1.83,1.51,0,2.08,.08,1.87,.035)
 }
 for(let i=0;i<8;i++)box(ir,steel,(i-3.5)*.8,-1.72,.85,.38,.62,.26,.06)
 const quartz=board.getObjectByName('Quartz')
 box(quartz,mat(0xaaa99e,.3,.78),0,0,-.52,2.88,5.08,.19,.09)
 cylinder(board,mat(0x4b4b49,.7),-14.12,6.11,-1.657,.23,.028)
 for(const [i,[x,y,horizontal]] of passives.entries()){
  const body=box(board,i%4?ceramic:dark,x,y,-.88,.7,1.4,.48)
  if(horizontal)body.rotation.z=Math.PI/2
  for(const j of [-1,1])box(body,steel,0,j*.62,-.02,.76,.35,.54)
 }
 for(let j=0;j<4;j++)for(const sign of [-1,1]){
  box(board,steel,-5.4+sign*1.5,13.1+j*.6,-.81,.41,.29,.32)
  box(board,steel,-9+sign*1.16,12+j*1.3,-.81,.58,.45,.32)
 }
 for(const [x,y] of [[-16,1],[-16,2.85],[-16,4.7],[-16,6.55],[-16,9],[-16,8],[-7,-14],[8,-14],[11,10]]){
  cylinder(board,gold,x,y,-.65,y>=8?.44:.66,.09)
 }
 for(const x of [-16,16])for(let i=0;i<7;i++)cylinder(board,gold,x,-6+i*2,.55,.55,.08)
}
