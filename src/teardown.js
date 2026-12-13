import * as T from 'three'
export const stages=[
 [0,'Pokéwalker'],[.13,'Battery cover'],[.23,'CR2032'],[.31,'Case screws'],
 [.45,'Front shell'],[.51,'LCD ribbon'],[.56,'Silicone keypad'],
 [.65,'Button contacts · PCB screws'],[.76,'Piezo disc'],[.88,'PCB · Side B'],[1,'Bosch BMA150']
]
export function pose(d,p,aspect,x=-.16,y=-.14,orbitX=0,orbitY=0){
 const s=(a,b)=>T.MathUtils.smoothstep(p,a,b)
 const exit=Math.max(0,aspect-1)*34,turn=s(0,.13),door=s(.13,.23),screws=s(.31,.36)
 const flip=s(.36,.45),lift=s(.45,.51),release=s(.505,.528),fold=s(.528,.56),clear=s(.595,.65)
 const separate=s(.695,.76),back=s(.77,.88),focus=s(.89,1)
 d.lid.position.set(-(64+exit)*s(.17,.23),-5*door,-9*s(.13,.17))
 d.cell.position.set(-(53+exit)*s(.26,.31),0,-10*s(.23,.26))
 const extract=(group,t,sign)=>{
  group.position.z=sign*12*T.MathUtils.smoothstep(t,0,.65)
  const spread=T.MathUtils.smoothstep(t,.55,1)
  group.position.x=(56+exit)*spread
  group.visible=t<1
 }
 extract(d.bolts,screws,-1)
 extract(d.retainers,s(.65,.695),1)
 d.lid.visible=p<.23;d.cell.visible=p<.31
 d.power(p<.24)

 // Lift clear of the posts, then open about the LCD end of the flex.
 // The latch must release before the two halves move apart.
 const angle=-.66*s(.467,.51)-2.3*fold
 d.front.rotation.x=angle
 const clearance=8*s(.51,.537)*(1-s(.547,.56))
 d.front.position.set(0,12*(1-Math.cos(angle))+26*fold+(85+Math.max(0,1/aspect-1)*34)*clear,9*lift-12*Math.sin(angle)+clearance)
 d.front.visible=clear<1
 d.keypad.position.set((57+exit)*s(.58,.615),0,-8*s(.56,.58))
 d.keypad.visible=p<.615

 // Swing the speaker towards the solder pads. Keep this spacing during
 // the flip and isolate the board when the housing is behind it.
 const swing=s(.71,.76)
 d.rear.rotation.z=-Math.PI/2*swing
 d.rear.position.set(-50*swing,0,-9*s(.695,.71))
 d.housing(1-s(.775,.825))
 d.links(release,clear)
 d.root.rotation.set(x*(1-turn)+orbitX-.99*lift*(1-fold)-.12*fold*(1-clear),
  y*(1-turn)+orbitY-Math.PI*(turn-flip+back)+.24*turn*(1-flip),-.036*(1-turn),'YXZ')
 const pair=separate*(1-s(.77,.825)),spread=fold*(1-clear)
 const center=new T.Vector3(-25*pair-5.4*focus,25*spread+14*focus,8*lift*(1-clear)-1.55*focus)
 d.root.position.copy(center.applyQuaternion(d.root.quaternion)).negate()
 const vertical=Math.min(1,aspect),horizontal=Math.min(1,1/aspect)
 const size=64+Math.max(0,112*vertical-64)*spread+Math.max(0,111*horizontal-64)*pair-10*back
 return {size:T.MathUtils.lerp(size,10,focus),open:door}
}
