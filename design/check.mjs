import assert from 'node:assert/strict'
import * as T from 'three'
import {turn,orient,coast,limit} from './turn.js'
import {beltClip} from './clip.js'

const root=new T.Group()
for(const yaw of [0,Math.PI]){
 const [x,y]=turn(0,yaw,40,40,400)
 orient(root,x,y)
 const face=new T.Vector3(0,0,Math.cos(yaw)).applyQuaternion(root.quaternion)
 assert(face.x>0&&face.y<0,'visible face follows a down-right drag')
}
assert.deepEqual(turn(0,0,30,-60,300),turn(0,0,60,-120,600))
assert.equal(turn(0,0,0,999,300)[0],limit)
const [a,v]=coast(.004,16)
const [b]=coast(v,16)
assert(Math.abs(a+b-coast(.004,32)[0])<1e-12)
const clip=beltClip()
clip.updateMatrixWorld(true)
function through(z){
 return new T.Raycaster(new T.Vector3(25,0,z),new T.Vector3(-1,0,0)).intersectObject(clip)
}
assert.equal(through(-10).length,0,'belt opening remains clear')
assert.equal(through(-14)[0].object.name,'Hook')
console.log('Rotation, release damping and belt clearance passed')

import {stretch,landing,ease} from './wheel.js'
import {entries} from './index.js'
import {companions} from './companions.js'
const all=entries(companions).filter(s=>s.number)
assert.equal(all.length,493)
assert.equal(all[154].bytes,companions[0].bytes)
for(const term of ['#155','cynd','CYNDAQUIL']){
 const results=entries(companions,term)
 assert.equal(results.length,1)
 assert.equal(results[0].bytes,companions[0].bytes)
}
assert.equal(entries(companions,'',true).length,3)
assert.equal(entries(companions,'zzzzz').length,0)
for(const p of [-500,0,.25,20.25,154.75,492,690]){
 assert(stretch(p,492)>=-.62&&stretch(p,492)<=492.62)
 for(const v of [-1,-.01,0,.01,1]){
  const {target,duration}=landing(p,v,492)
  assert(Number.isInteger(target)&&target>=0&&target<=492)
  assert(duration<=585)
  for(const hz of [60,90,120]){
   let distance=Math.abs(p-target)
   for(let t=0;t<duration;t+=1000/hz){
    const next=Math.abs(ease(p,target,t/duration)-target)
    assert(next<=distance+1e-10)
    distance=next
   }
   assert.equal(ease(p,target,1),target)
  }
 }
}
assert.equal(landing(154.4,0,492).target,154)
assert.equal(landing(154.6,0,492).target,155)
assert.equal(landing(10,1,0).target,0)
console.log('Pokédex lookup, sprite mapping, wheel limits and easing passed')

import {existsSync,readFileSync} from 'node:fs'
import {decodePack} from './index.js'
import {previewLCD} from '../src/lcd.js'
const rosterFile=new URL('./roster.json',import.meta.url)
if(existsSync(rosterFile)){
 const decoded=decodePack(JSON.parse(readFileSync(rosterFile,'utf8')))
 const rows=entries(decoded)
 assert.equal(rows.length,493)
 assert.equal(decoded.length,664)
 assert.equal(rows.filter(r=>r.variants.length===2).length,93)
 assert.equal(rows.filter(r=>r.variants.length>2).length,13)
 assert.deepEqual(rows[154].bytes,companions[0].bytes)
 assert.deepEqual(entries(decoded,'nidoran').map(r=>r.number),['029','032'])
 assert.deepEqual(entries(decoded,'025')[0].variants.map(v=>v.variant),['Male','Female'])
 assert.equal(rows[200].variants.length,29)
 assert(rows[478].variants.some(v=>v.variant==='Wash'))
 const seen=new Set()
 for(const [i,row] of rows.entries()){
  assert.equal(+row.number,i+1)
  assert(row.bytes)
  for(const v of row.variants){
   assert.equal(v.name,row.name)
   assert.equal(v.id.slice(3,6),row.number)
   seen.add(v.id)
   const lcd=previewLCD(v.bytes)
   for(let frame=0;frame<2;frame++){
    const pixels=lcd.render().pixels
    let ink=0
    for(let y=0;y<46;y++)for(let x=0;x<64;x++){
     const offset=frame*768+2*((y>>3)*64+x)
     const shade=((v.bytes[offset]>>(y%8)&1)<<1)|(v.bytes[offset+1]>>(y%8)&1)
     assert.equal(pixels[y*96+32+x],shade)
     ink+=shade
    }
    assert(ink>0,v.id)
    assert(lcd.advance())
   }
  }
 }
 assert.equal(seen.size,decoded.length)
 console.log('493 numbered entries, 664 selectable sprites and 1,328 LCD frames verified')
}

import {exactSecret,secret,topPulls} from './secret.js'
assert(!all.some(s=>s.number===secret.number))
for(const q of ['missingno','MissingNo.',' Missing No. '])assert(exactSecret(q))
for(const q of ['','mis','missing','000','missingnope'])assert(!exactSecret(q))
const gesture=topPulls()
for(let t=0;t<650;t+=10)assert(!gesture(t,7,false))
assert(!gesture(900,40,false))
assert(gesture(1200,40,false))
const slow=topPulls()
assert(!slow(0,30)&&!slow(500,30)&&!slow(4100,30))
assert(!slow(4350,30)&&slow(4650,30))
const lcdSecret=previewLCD(secret.bytes)
assert(lcdSecret.render().pixels.slice(0,96*45).some((v,i)=>v&&i%96>45))
console.log('Hidden entry lookup, pull threshold, timeout and LCD passed')

import {pinch,magnify,rearVisible} from './turn.js'
const fingers=pinch()
const point=(pointerId,clientX,clientY=0)=>({pointerId,clientX,clientY})
assert.equal(fingers.down(point(1,10),1),false)
assert.equal(fingers.move(point(1,20),1),undefined)
assert(fingers.down(point(2,120),1))
assert.equal(fingers.move(point(2,170),1),1.5)
assert.equal(fingers.move(point(2,400),1.5),magnify(10))
assert.equal(fingers.move(point(2,30),1.5),magnify(0))
assert(fingers.up(point(1,20)))
assert.equal(fingers.move(point(2,35),1.2),1.2)
assert(fingers.up(point(2,35)))
assert(!fingers.down(point(3,40),1))
assert(!fingers.up(point(3,40)))
assert(!rearVisible(-.17,-.22))
assert(!rearVisible(0,Math.PI/2))
assert(rearVisible(.13,-Math.PI+.56))
console.log('Pinch handoff, zoom bounds and rear control visibility passed')
