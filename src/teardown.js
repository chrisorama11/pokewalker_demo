import * as T from 'three'
// The slider gives every stop equal space. The mechanism keeps its own timing.
// Chip identifications: https://dmitry.gr/?proj=28.+pokewalker&r=05.Projects
export const stages=[
 [0,'Pokéwalker','Swipe or use the arrows to take it apart.'],
 [.13,'Battery cover','The single screw stays attached to the cover.'],
 [.23,'CR2032','A forked spring touches the underside of the cell. A second contact grips its rim.'],
 [.31,'Case screws','Four tri-wing screws hold the halves together.'],
 [.45,'Front shell','The display lifts away with the front shell.'],
 [.51,'LCD ribbon','A small latch holds the flex cable in its socket.'],
 [.56,'Silicone keypad','Three pads align with contacts on the board.'],
 [.65,'Button contacts · PCB screws','Pressing a button bridges two sets of gold traces.'],
 [.76,'Piezo disc','The speaker stays wired to the board as it lifts out.'],
 [.88,'PCB · Side B','The silver fork is the battery contact. The gold circles give test probes access to the board.'],
 [.91,'Renesas H8/38606','The processor reads the sensor and runs the menus.','CPU',14],
 [.94,'ST M95512','64 KB of memory retains data without battery power.','EEPROM',13],
 [.97,'Infrared transceiver','Light pulses carry data to and from the game cartridge.','IR',12],
 [1,'Bosch BMA150','This chip measures acceleration along three axes.','BMA150',9]
]
export const lastStop=stages.length-1
export function fromDial(value){
 const v=T.MathUtils.clamp(value,0,lastStop),i=Math.floor(v)
 if(v===i)return stages[i][0]
 return T.MathUtils.lerp(stages[i][0],stages[i+1][0],v-i)
}
export function toDial(progress){
 const i=stages.findIndex(([p])=>progress<=p)
 if(i<0)return lastStop
 if(i===0)return 0
 return i-1+(progress-stages[i-1][0])/(stages[i][0]-stages[i-1][0])
}
const inspection=stages.filter(stage=>stage[3])
export function pose(d,p,aspect,x=-.16,y=-.14,orbitX=0,orbitY=0){
 const s=(a,b)=>T.MathUtils.smoothstep(p,a,b)
 const exit=Math.max(0,aspect-1)*34,turn=s(0,.13),door=s(.13,.23),screws=s(.31,.36)
 const flip=s(.36,.45),lift=s(.45,.51),release=s(.505,.528),fold=s(.528,.56),clear=s(.595,.65)
 const separate=s(.695,.76),back=s(.77,.88)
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
 const tilt=-.62*(s(.94,.97)-s(.97,1))
 d.root.rotation.set(x*(1-turn)+orbitX+tilt-.99*lift*(1-fold)-.12*fold*(1-clear),
  y*(1-turn)+orbitY-Math.PI*(turn-flip+back)+.24*turn*(1-flip),-.036*(1-turn),'YXZ')
 const pair=separate*(1-s(.77,.825)),spread=fold*(1-clear)
 const center=new T.Vector3(-25*pair,25*spread,8*lift*(1-clear))
 const vertical=Math.min(1,aspect),horizontal=Math.min(1,1/aspect)
 let size=64+Math.max(0,112*vertical-64)*spread+Math.max(0,111*horizontal-64)*pair-10*back
 // Pivot on each actual package face. Pull back a little while travelling
 // between chips so the viewer can follow their positions on the board.
 let start=stages[stages.length-inspection.length-1][0]
 for(const [stop,,,name,span] of inspection){
  if(p<=start)break
  const t=s(start,stop),chip=d.board.getObjectByName(name)
  const surface=chip.position.clone()
  surface.z-=chip.geometry.parameters.depth/2
  center.lerp(surface,t)
  size=T.MathUtils.lerp(size,span,t)+16*t*(1-t)
  start=stop
 }
 d.root.position.copy(center.applyQuaternion(d.root.quaternion)).negate()
 return {size,open:door}
}
