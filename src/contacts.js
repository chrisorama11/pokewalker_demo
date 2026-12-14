import * as T from 'three'

// Image landmarks on the supplied 320 × 254 board crop. Its IR module
// faces right. Board coordinates are viewed through the LCD, in mm.
const fromPhoto=([u,v])=>[(v-128)/7.1,(u-154)/7.1]
export const testPads=[
 [113,34],[125,26],[138,26],[152,26],
 [122,100],[133,90],[139,104],[145,117],
 [196,96],[196,109],[196,122],[208,132],[201,158],[201,174],
 [153,207],[169,207],[184,207]
].map(fromPhoto)
export function batteryPrint(c){
 const outline=[[92,129],[124,83],[193,82],[241,116],[253,140],[253,182],
  [218,217],[196,217],[196,230],[145,230],[145,215],[86,215],[83,192]]
 c.fillStyle='#0b0f12';c.beginPath()
 for(const pt of outline)c.lineTo(...fromPhoto(pt))
 c.closePath();c.fill()
 // Rear printing reads left to right from the battery side.
 c.save();c.scale(-1,-1)
 c.fillStyle='#297953';c.fillRect(1.6,7.45,11.4,9.5)
 c.fillStyle=c.strokeStyle='#102d22'
 c.lineWidth=.17;c.textAlign='center';c.textBaseline='middle'
 c.strokeRect(2.1,7.8,10.4,4.45)
 c.font='bold 2.2px monospace';c.fillText('9164',7.3,10)
 c.font='bold 1.24px sans-serif';c.fillText('B',1.1,10)
 c.font='bold 1.45px sans-serif';c.fillText('Nintendo',6.8,13.6)
 c.strokeRect(2.84,12.6,7.95,1.96)
 c.font='bold 1.3px monospace';c.fillText('NTR-PWS-01',6.8,15.68)
 c.beginPath();c.arc(-7.55,-17.18,1.23,0,2*Math.PI);c.stroke()
 c.font='bold 2.45px sans-serif';c.fillText('+',-7.55,-17.18)
 // Keep individual probe functions unspecified. The photograph does
 // not establish an electrical pinout.
 c.fillStyle='#60917c';c.font='bold .82px monospace'
 for(const [i,[x,y]] of testPads.entries()){
  if(i>=14)c.fillText('TP',-x-1.58,-y)
 }
 c.restore()
}

export function contacts({board,mesh,mat,box,cylinder}){
 const nickel=mat(0xe3e1d9,.31,.48),solder=mat(0xd6d5cc,.23,.58)
 const gold=mat(0xf2cb7a,.37,.41)
 const land=mat(0x7d6041,.46,.54)
 const joint=(x,y,w,h)=>{
  const bead=mesh(board,new T.SphereGeometry(1,24,14),solder,x,y,-.67)
  bead.scale.set(w,h,.46)
 }
 for(const [x,y] of testPads){
  cylinder(board,gold,x,y,-.652,.78,.085).name='Test pad'
 }
 // The contact is stamped as one piece. Both free ends rise from
 // a common soldered foot to the underside of the CR2032 at z = -2.22.
 const fork=new T.Shape()
 fork.moveTo(.54,-10.2).lineTo(.54,2.47)
 fork.quadraticCurveTo(.54,3.4,1.47,3.4).lineTo(1.84,3.4)
 fork.quadraticCurveTo(2.64,3.4,2.64,2.47).lineTo(3.15,-5.55)
 fork.quadraticCurveTo(4.16,-6.8,5.17,-5.55).lineTo(5.64,2.47)
 fork.quadraticCurveTo(5.64,3.4,6.5,3.4).lineTo(6.9,3.4)
 fork.quadraticCurveTo(7.78,3.4,7.78,2.47).lineTo(7.78,-10.2)
 fork.lineTo(6.15,-10.2).lineTo(5.22,-11.1).lineTo(3.1,-11.1).lineTo(2.15,-10.2).closePath()
 const stamp=new T.ExtrudeGeometry(fork,{depth:.19,bevelSize:.075,bevelThickness:.055,bevelSegments:3})
 const pos=stamp.attributes.position
 // A single incline keeps the broad stamped surfaces coplanar.
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)
  pos.setZ(i,pos.getZ(i)-.94-1.225*(y+11.1)/14.5)
 }
 stamp.computeVertexNormals()
 mesh(board,stamp,nickel).name='Fork contact'
 for(const x of [1.25,7.08]){
  joint(x,-10.35,1.64,1.5)
  joint(x+.24,-10.09,.98,1.09)
 }
 joint(4.16,-12.65,1.12,2.05)
 // Formed edge terminal for the positive rim.
 box(board,land,4.6,13.84,-.68,7.35,1.85,.12)
 box(board,nickel,4.6,11.26,-.86,4.12,6.19,.38,.16)
 for(const x of [1.72,7.48])joint(x,13.86,1.28,1.05)
 box(board,nickel,4.6,8.22,-1.46,4.1,.42,1.48,.17)
 for(const x of [3.25,5.95])box(board,nickel,x,7.99,-3.14,1.24,.24,2.32,.11).rotation.x=-.11
 const rose=mat(0xd99494,.68)
 const tab=mat(0xf0e5df,.76)
 box(board,tab,11.53,-5.72,-.69,3.87,4.82,.12)
 for(const a of [-1,0,1])for(const b of [-1,0,1]){
  if((a+b)%2===0)cylinder(board,rose,11.53+a*1.15,-5.72+b*1.39,-.76,.38,.02)
 }
}
