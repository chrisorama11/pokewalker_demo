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
