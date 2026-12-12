import * as T from 'three'
export const stages=[
 [0,'Pokéwalker'],[.13,'Battery cover'],[.23,'CR2032'],[.31,'Case screws'],
 [.45,'Front shell'],[.56,'LCD ribbon · Silicone keypad'],[.65,'Button contacts'],
 [.76,'Piezo disc'],[.88,'PCB · Side B'],[1,'Bosch BMA150']
]
export function pose(d,p,aspect,x=-.34,y=-.29,orbitX=0,orbitY=0){
 const s=(a,b)=>T.MathUtils.smoothstep(p,a,b)
 const turn=s(0,.13),door=s(.13,.23),battery=s(.23,.31),screws=s(.29,.36)
 const flip=s(.33,.45),lift=s(.45,.56),release=s(.56,.62),clear=s(.62,.68)
 const separate=s(.68,.76),back=s(.77,.88),focus=s(.89,1)
 const angle=-2.89*lift
 d.lid.position.set(-64*s(.16,.23),-5*door,-9*s(.13,.17))
 d.cell.position.set(-53*s(.255,.31),0,-10*s(.23,.26))
 d.bolts.position.z=-16*screws
 d.lid.visible=p<.23;d.cell.visible=p<.31;d.bolts.visible=p<.36
 d.power(p<.24)
 d.front.rotation.x=angle
 d.front.position.set(0,24*(1-Math.cos(angle))+70*clear,4*lift-24*Math.sin(angle))
 d.keypad.position.set(0,-78*s(.535,.615),6*s(.51,.54))
 d.keypad.visible=p<.615
 d.rear.position.set(-49*s(.705,.76)-42*back,0,-9*s(.68,.71))
 d.links(release,clear)
 d.front.visible=p<.68
 d.root.rotation.set(x*(1-turn)+orbitX-.16*lift*(1-separate),y*(1-turn)+orbitY-Math.PI*(turn-flip+back)+.24*turn*(1-flip),-.105*(1-turn),'YXZ')
 // Keep the pivot on the currently inspected part when orbiting.
 const center=new T.Vector3(-24.5*separate*(1-back)-5.4*focus,24*lift*(1-clear)+14*focus,-1.55*focus)
 d.root.position.copy(center.applyQuaternion(d.root.quaternion)).negate()
 const vertical=Math.min(1,aspect),horizontal=Math.min(1,1/aspect)
 const spread=lift*(1-clear)
 const size=69+Math.max(0,134*vertical-69)*spread+Math.max(0,111*horizontal-69)*separate*(1-back)
 return {size:T.MathUtils.lerp(size,11,focus),open:door}
}
