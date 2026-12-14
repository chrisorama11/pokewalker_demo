import assert from 'node:assert/strict'
import {unpack,previewLCD} from './src/lcd.js'
import {assembly} from './src/device.js'
import * as T from 'three'
const data=new Uint8Array(1536)
data[0]=1;data[1]=2;data[1535]=128
const pixels=unpack(data)
assert.deepEqual([pixels[0],pixels[96],pixels.at(-1)],[2,1,1])
let lcd=previewLCD()
for(let i of [0,1,-1,0,1,0,-1,0])lcd.press(i)
assert.equal(lcd.render().view,0)
// Model checks need the canvas drawing API, but never read rendered pixels.
function context(){
 const noop=()=>{}
 return {createLinearGradient:()=>({addColorStop:noop}),fillRect:noop,strokeRect:noop,
  translate:noop,scale:noop,fillText:noop,save:noop,restore:noop,beginPath:noop,
  arc:noop,fill:noop,lineTo:noop,stroke:noop,moveTo:noop,quadraticCurveTo:noop,closePath:noop}
}
global.document={createElement:()=>({getContext:context})}
let d=assembly()
d.root.updateMatrixWorld()
let count=0
d.root.traverse(o=>{
 if(!o.geometry)return
 count++
 for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name)
})
const hit=(x,y,z)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,0,-Math.sign(z))).intersectObject(d.root)[0].object
assert.equal(hit(0,2,100).material.map.image.width,832)
for(let b of d.buttons)assert.equal(hit(b.position.x,b.position.y,100).userData.key??hit(b.position.x,b.position.y,100).parent.userData.key,b.userData.key)
assert.equal(hit(-5.4,14,-100).name,"Inset")
d.root.remove(d.cell,d.rear,d.lid)
assert.equal(hit(-5.4,14,-100).name,'BMA150')
console.log(count,'meshes, LCD, button hits and sensor line of sight passed')
import {packSprite} from './src/sprite.js'
const rgba=new Uint8Array(64*48*4)
rgba.set([0,0,0,255],0)
rgba.set([85,85,85,255],64*7*4)
rgba.set([170,170,170,255],64*8*4)
const packed=packSprite(rgba)
assert.deepEqual([packed[0],packed[1],packed[128],packed[129]],[129,1,0,1])
const pair=new Uint8Array(1536)
pair.set(packed)
const walker=previewLCD(pair)
assert.equal(walker.render().pixels[32],3)
assert.equal(walker.render().pixels[96*8+32],1)
assert(walker.advance())
assert.equal(walker.render().pixels[32],0)
walker.press(0)
assert(!walker.advance())
console.log('Bitplanes, frame switching and menu pause passed')
import {split} from './src/apng.js'
const u32=n=>Buffer.from([0,0,0,n])
const block=(name,body)=>Buffer.concat([u32(body.length),Buffer.from(name),body,u32(0)])
const ctl=(w,x)=>block('fcTL',Buffer.concat([u32(0),u32(w),u32(48),u32(x),Buffer.alloc(10)]))
const sample=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),block('IHDR',Buffer.concat([u32(64),u32(48),Buffer.alloc(5)])),ctl(64,0),block('IDAT',u32(1)),ctl(40,8),block('fdAT',Buffer.concat([u32(1),u32(2)]))])
const frames=split(sample)
assert.equal(frames.length,2)
assert.equal(frames[1].x,8)
assert.equal(new DataView(await frames[1].blob.arrayBuffer()).getUint32(16),40)
console.log('APNG delta frame parsing passed')
import {cyndaquil} from './src/cyndaquil.js'
const companion=previewLCD(cyndaquil)
assert.equal(cyndaquil.length,1536)
for(const histogram of [[2323,154,285,310],[2408,142,225,297]]){
 const counts=[0,0,0,0]
 const {pixels}=companion.render()
 for(let y=0;y<48;y++)for(let x=32;x<96;x++)counts[y===46?0:pixels[y*96+x]]++
 assert.deepEqual(counts,histogram)
 assert(companion.advance())
}
console.log('Cyndaquil: both LCD frames match source shade counts')
import {contactShadow} from './src/shadow.js'
const scene=new T.Scene(),device=assembly(),light=new T.DirectionalLight()
light.position.set(-5,7,6)
scene.add(device.root,light)
let passes=0,target=null
const shadow=contactShadow({getRenderTarget:()=>target,setRenderTarget(t){target=t},render(){passes++}},scene,device.root,light)
shadow.update(0)
const flat=shadow.floor.position.z
shadow.update(0)
assert.equal(passes,2)
device.root.rotation.y=Math.PI/2
shadow.update(0)
assert(shadow.floor.position.z<flat-12)
assert.equal(passes,4)
assert.equal(target,null)
assert.equal(scene.overrideMaterial,null)
shadow.update(.25)
assert(shadow.floor.material.uniforms.fade.value<1)
shadow.update(1)
assert(!shadow.floor.visible)
shadow.dispose()
assert.equal(shadow.floor.parent,null)
console.log('Shadow rotation, cache, teardown fade and cleanup passed')

import {pose,stages} from './src/teardown.js'
const demo=assembly()
function inspect(p,aspect=1){
 const {size}=pose(demo,p,aspect)
 demo.root.updateMatrixWorld()
 const meshes=[]
 demo.root.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
 function first(x=0,y=0){
  return new T.Raycaster(new T.Vector3(x,y,200),new T.Vector3(0,0,-1)).intersectObjects(meshes,false)[0]?.object
 }
 return {size,first,meshes}
}
for(const aspect of [.48,1,1.9])for(const [p,label] of stages){
 const {size,first,meshes}=inspect(p,aspect)
 assert(Number.isFinite(size)&&meshes.length>0,label)
 if(p===1)assert.equal(first()?.name,'BMA150')
 if(p===.76)for(const group of [demo.rear,demo.board]){
  const bounds=new T.Box3().setFromObject(group)
  assert(Math.max(-bounds.min.x,bounds.max.x)<size*Math.max(1,aspect)/2)
 }
 if(p===.56)for(const group of [demo.front,demo.board]){
  const bounds=new T.Box3().setFromObject(group)
  assert(Math.max(-bounds.min.y,bounds.max.y)<size*Math.max(1,1/aspect)/2)
 }
 if(p===.23)assert.equal(first(-4,-2)?.name,'Cap')
 if(p===.13)assert.equal(first(-4,-2)?.parent,demo.lid)
 if(p===.67||p===.65)assert.equal(first()?.parent,demo.board)
}
inspect(0)
assert(demo.lid.visible&&demo.keypad.visible&&demo.cell.visible&&demo.front.visible)
console.log('Reversible teardown, battery access, framing and final sensor focus passed')

import {swipe} from './src/swipe.js'
const reading=swipe(.23,false)
assert.equal(reading(3,7),undefined)
assert.equal(reading(12,35),undefined)
assert.equal(reading(-90,40),undefined)
assert.equal(swipe(.23,false)(-60,8).target,.31)
assert.equal(swipe(.23,true)(0,-500).target,.31)
assert.equal(swipe(.23,true)(0,70).target,.13)
assert.equal(swipe(.23,true)(-28,1).target,.23)
assert.equal(swipe(0,true)(90,0).progress,0)
assert.equal(swipe(1,true)(0,-100).progress,1)
for(const [i,[p]] of stages.entries()){
 assert.equal(swipe(p,true)(-600,0).target,stages[i+1]?.[0]??1)
 assert.equal(swipe(p,true)(600,0).target,stages[i-1]?.[0]??0)
}
console.log('Mobile swipes, page scrolling, thresholds and stage boundaries passed')

const face=d.root.getObjectByName('Face')
const plastic={...T.ShaderLib.standard,uniforms:{}}
face.material.onBeforeCompile(plastic)
assert(plastic.fragmentShader.includes('normal=normalize(mix(crown'))
const lens=hit(0,2,100),glass={...T.ShaderLib.basic}
lens.material.onBeforeCompile(glass)
assert(glass.fragmentShader.includes('float grazing='))
assert.equal(hit(13.6,2,100).name,'Window lip')
assert(lens.position.z<6)
assert.equal(d.front.children.filter(o=>o.name==='Button socket').length,3)
for(const b of d.buttons){
 const {x,y}=b.position,r=b.userData.key?2.72:3.48
 assert(Math.hypot(x,y)+r+.2<20)
 assert.equal(hit(x+r+.10,y,100).name,'Button socket')
}
console.log('Shell and LCD shader hooks, recessed display and button clearance passed')

import {fasteners} from './src/pcb.js'
const flex=demo.root.getObjectByName('LCD flex')
const wires=demo.root.children.filter(o=>o.name==='Piezo lead')
assert.equal(wires.length,2)
for(const reverse of [false,true]){
 for(const [p] of reverse?[...stages].reverse():stages){
  const {first}=inspect(p)
  assert.equal(flex.visible,p<.65)
  assert.equal(demo.retainers.visible,p<=.65)
  assert(wires.every(w=>w.visible===demo.rear.visible))
  if(p===.51)assert.equal(first(0,0),flex)
  if(p===.56){
   assert.equal(demo.keypad.parent,demo.front)
   assert.equal(demo.keypad.position.length(),0)
  }
  if(p===.65){
   for(const [x,y] of fasteners)assert.equal(first(x,y).parent,demo.retainers)
   assert.equal(first(0,-14.6).name,'Side A')
  }
  if(p===.88){
   assert.equal(first(5.4,14).name,'BMA150')
   assert.equal(first(12,4).name,'CPU')
   assert.equal(first(9,14).name,'EEPROM')
   assert.equal(first(5,-15).name,'Side B')
  }
 }
}
console.log('Front assembly, ribbon, PCB fasteners, speaker and both board faces passed')

// Check the moving outer rim between detents as well as the static poses.
for(let i=510;i<=560;i++){
 pose(demo,i/1000,1)
 demo.front.updateMatrix()
 const rim=demo.front.getObjectByName('Face').geometry.attributes.position
 const point=new T.Vector3()
 for(let j=0;j<rim.count;j++){
  point.fromBufferAttribute(rim,j).applyMatrix4(demo.front.matrix)
  if(Math.hypot(point.x,point.y)<22)assert(point.z>1.1,'Rim intersects populated PCB at '+i)
 }
}
console.log('Shell clearance during LCD release passed')

// Verify front/rear occlusion, ownership of the lid details and one common
// cutaway threshold for both leads and the shell, independent of the PCB.
const rearShell=demo.rear.getObjectByName('Rear')
const compiled=object=>{
 const program={...T.ShaderLib.standard,uniforms:{}}
 object.material.onBeforeCompile(program)
 return program
}
const coverage=compiled(rearShell).uniforms.partCoverage
assert(coverage)
assert.equal(compiled(demo.board.getObjectByName('CPU')).uniforms.partCoverage,undefined)
for(const wire of wires)assert.equal(compiled(wire).uniforms.partCoverage,coverage)
for(const label of ['Inset','Back cover','Cover legend'])assert.equal(demo.lid.getObjectByName(label).parent,demo.lid)
assert.equal(demo.cell.getObjectByName('Battery engraving').parent,demo.cell)
assert.equal(demo.front.getObjectByName('LCD gasket').parent,demo.front)
assert.equal(demo.rear.getObjectByName('Rear trim').parent,demo.rear)
inspect(.8)
assert(Math.abs(coverage.value-.5)<1e-8)
assert.equal(inspect(.13).first()?.name,'Inset')
assert.equal(coverage.value,1)
assert.equal(inspect(1).first()?.name,'BMA150')
assert.equal(coverage.value,0)
console.log('Lid details, front glass layers and speaker cutaway passed')

// Sample scrubbing in both directions. No part may inherit stale visibility,
// transform or flex geometry from a later pose.
function snapshot(v,aspect){
 const {size}=pose(demo,v,aspect)
 demo.root.updateMatrixWorld()
 const result=[size,coverage.value]
 for(const g of [demo.root,demo.lid,demo.cell,demo.bolts,demo.front,demo.rear,demo.board,demo.keypad,demo.retainers,flex,...wires]){
  result.push(+g.visible,...g.matrixWorld.elements)
 }
 for(const o of [flex,...wires]){
  const a=o.geometry.attributes.position
  for(let i=0;i<a.count;i+=5)result.push(a.getX(i),a.getY(i),a.getZ(i))
 }
 assert(result.every(Number.isFinite))
 return result
}
for(const aspect of [.46,1,2.24,4]){
 const forward=Array.from({length:201},(_,j)=>snapshot(j/200,aspect))
 for(let j=200;j>=0;j--)assert.deepEqual(snapshot(j/200,aspect),forward[j])
}
console.log('1,608 deterministic pose samples across four aspect ratios passed')

import {buttonAt,latestMove,wheelDelta} from './src/interaction.js'
const results=[],pending=new Map()
let nextId=0
const moves=latestMove(v=>results.push(v),fn=>{pending.set(nextId,fn);return nextId++},id=>pending.delete(id))
for(let i=0;i<100;i++)moves.push(i)
assert.equal(pending.size,1)
pending.get(0)()
moves.push(100)
moves.flush()
moves.push(101)
moves.clear()
assert.deepEqual(results,[99,100])
assert.equal(pending.size,0)
assert.equal(wheelDelta({deltaX:2,deltaY:21},true),0)
assert.equal(wheelDelta({deltaX:-35,deltaY:1},true),-35)
assert.equal(wheelDelta({deltaX:0,deltaY:10,ctrlKey:true},false),0)
assert.equal(wheelDelta({deltaX:0,deltaY:2,deltaMode:1},false),32)
inspect(0)
for(const y of [0,Math.PI]){
 demo.root.rotation.set(0,y,0)
 demo.root.updateMatrixWorld()
 for(const button of demo.buttons){
  const origin=button.getWorldPosition(new T.Vector3())
  origin.z=100
  const ray=new T.Raycaster(origin,new T.Vector3(0,0,-1))
  assert.equal(buttonAt(demo,ray)?.userData.key,y===0?button.userData.key:undefined)
 }
}
const miss=new T.Raycaster(new T.Vector3(0,0,100),new T.Vector3(0,0,-1))
miss.intersectObject=()=>assert.fail('Unnecessary assembly raycast')
assert.equal(buttonAt(demo,miss),undefined)
console.log('Frame batching, wheel direction and front/rear button picking passed')

import {starter,paths,addFiles,filterItems,readCollection,saveCollection} from './src/collection.js'
const file=(name,bytes)=>({name,size:bytes.length,arrayBuffer:async()=>bytes.slice().buffer})
const batch=await addFiles([starter],[
 file('Spr_4pw_155.png.bin',starter.bytes),
 file('008-test.bin',packed),file('008-test.bin',pair),
 file('invalid.bin',new Uint8Array(12)),file('notes.txt',packed)
])
assert.deepEqual([batch.added,batch.duplicate,batch.failed.length],[2,1,2])
assert.equal(filterItems(batch.items,'#008').length,2)
assert.equal(filterItems(batch.items,'TEST').length,2)
assert.equal(filterItems(batch.items,'cynd')[0],starter)
assert.equal(new Set(batch.items.map(i=>i.id)).size,3)
assert.notDeepEqual(paths(starter.bytes,0),paths(starter.bytes,1))
assert.equal(paths(packed)[2],'M0 0h1v1H0Z')
const saved=new Map()
const store={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)}
saved.set('pw.cyndaquil.override',btoa(String.fromCharCode(...packed)))
assert.deepEqual(readCollection(store).items[1].bytes,packed)
const collection={items:batch.items,active:batch.last}
assert(saveCollection(collection,store))
assert.deepEqual(readCollection(store),collection)
assert(!saved.has('pw.cyndaquil.override'))
assert(!saveCollection(collection,{setItem(){throw Error('full')}}))
const many=await addFiles([starter],Array.from({length:493},(_,n)=>{
 const data=new Uint8Array(1536)
 data[0]=n&255;data[1]=n>>8
 return file('Spr_4pw_'+String(n+1).padStart(3,'0')+'.bin',data)
}))
assert.equal(many.added,493)
assert(saveCollection({items:many.items,active:many.last},store))
assert.equal(readCollection(store).items.length,494)
assert.equal(readCollection(store).active,many.last)
const rootBefore=demo.root
demo.press(0)
assert.deepEqual(demo.changeSprite(packed),[0,0])
assert.equal(demo.root,rootBefore)
assert.equal(demo.tick(),false)
demo.changeSprite(starter.bytes)
assert.equal(demo.tick(),true)
console.log('Sprite thumbnails, batch import, migration, deduplication, 493 synthetic files and live swap passed')

import {toDial,fromDial,lastStop} from './src/teardown.js'
for(let n=0;n<=lastStop*100;n++){
 const dial=n/100
 assert(Math.abs(toDial(fromDial(dial))-dial)<1e-10)
}
for(const [i,[p,label,caption,chip]] of stages.entries()){
 assert.equal(fromDial(i),p)
 assert(caption.length>0)
 if(!chip)continue
 for(const aspect of [.46,1,2.24,4]){
  const {first,size}=inspect(p,aspect)
  assert.equal(first()?.name,chip,label)
  const o=demo.board.getObjectByName(chip)
  const surface=o.localToWorld(new T.Vector3(0,0,-o.geometry.parameters.depth/2))
  assert(surface.length()<1e-6,label)
  const bounds=new T.Box3().setFromObject(o,true)
  for(const v of [bounds.min,bounds.max]){
   assert(Math.abs(v.x)<size*Math.max(1,aspect)/2,label)
   assert(Math.abs(v.y)<size*Math.max(1,1/aspect)/2,label)
  }
 }
}
console.log('Even slider spacing and four PCB close-ups passed')

import {testPads} from './src/contacts.js'
const fork=demo.board.getObjectByName('Fork contact')
fork.geometry.computeBoundingBox()
assert(Math.abs(fork.geometry.boundingBox.min.z-(-3.82+3.2/2))<.001)
for(const p of [.31,.88]){
 const {first}=inspect(p)
 for(const x of [1.57,6.75])assert.equal(first(-x,1),fork)
 assert.equal(first(-4.16,1).name,'Side B','fork slot must stay open')
 if(p===.88){
  assert.equal(testPads.length,17)
  for(const [x,y] of testPads)assert.equal(first(-x,y).name,'Test pad','blocked pad at '+[x,y])
 }
}
console.log('Fork height, battery well, open slot and 17 exposed test pads passed')
