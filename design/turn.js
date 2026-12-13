import * as T from 'three'

// Screen-aligned pitch keeps up and down consistent on both faces.
export const limit=1.33
export function turn(x,y,dx,dy,diameter){
 const speed=2.5/Math.max(120,diameter)
 return [T.MathUtils.clamp(x+dy*speed,-limit,limit),y+dx*speed]
}
export function orient(root,x,y){
 root.rotation.set(x,y,-.036,'XYZ')
}
export function coast(velocity,elapsed){
 const k=Math.exp(-elapsed/82)
 return [velocity*82*(1-k),velocity*k]
}
