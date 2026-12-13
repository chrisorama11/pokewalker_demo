import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Alternate cover study. A moulded return at the top and an open hook
// below create a real belt gap viewed from either side.
export function beltClip(){
 const group=new T.Group()
 group.name='Belt clip'
 const plastic=new T.MeshStandardMaterial({color:0x303035,roughness:.46})
 const rubber=new T.MeshStandardMaterial({color:0x17171a,roughness:.74})
 const lip=new T.MeshStandardMaterial({color:0x38383c,roughness:.39})
 function block(x,y,z,w,h,d,r,material){
  const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),material)
  m.position.set(x,y,z);group.add(m)
 }
 const profile=new T.Shape()
 // Horizontal coordinate is -Z after rotation, vertical is Y.
 profile.moveTo(7.45,10.8).lineTo(7.45,15.25).lineTo(11.9,15.25)
  .quadraticCurveTo(15.15,15.25,15.15,11.6)
  .lineTo(15.15,-13.25).quadraticCurveTo(15.15,-15.55,13.7,-16.4)
  .lineTo(12.2,-17.15).quadraticCurveTo(11.35,-17.5,11.03,-16.35)
  .lineTo(8.66,-12.65).quadraticCurveTo(8.27,-11.85,9.32,-11.85)
  .lineTo(12.48,-11.85).lineTo(12.48,10.7)
  .quadraticCurveTo(12.48,11.6,11.6,11.6).lineTo(7.45,10.8)
 const geom=new T.ExtrudeGeometry(profile,{depth:14.7,bevelThickness:.48,bevelSize:.38,bevelSegments:6,curveSegments:18})
 geom.translate(0,0,-7.35).rotateY(Math.PI/2)
 const spring=new T.Mesh(geom,plastic)
 spring.name='Hook'
 group.add(spring)
 block(0,12.9,-8,16.6,6.6,1.25,.57,rubber)
 block(0,12.9,-8.65,16.1,6.25,1.14,.5,plastic)
 for(const y of [-9,-7.3,-5.6])block(0,y,-15.56,10.4,.58,.42,.2,lip)
 block(0,-11.87,-8.1,13,2,1,.48,rubber)
 return group
}
