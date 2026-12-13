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
