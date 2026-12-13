// Positions are fractional rows, velocities are in rows/ms.
export const clamp=(p,last)=>Math.max(0,Math.min(last,p))
export function stretch(p,last){
 const edge=clamp(p,last),delta=p-edge
 return edge+.62*Math.tanh(delta/.9)
}
export function landing(p,v,last){
 const target=clamp(Math.round(p+Math.max(-30,Math.min(30,v*195))),last)
 return {target,duration:Math.min(585,158+Math.sqrt(Math.abs(target-p))*85)}
}
export function ease(start,target,t){
 return target+(start-target)*(1-Math.min(1,Math.max(0,t)))**3
}
