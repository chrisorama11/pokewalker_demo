import React,{useState} from 'react'
// Quasi-static, single-axis conceptual model. Displacement magnified.
// x = -m*a/k. Neither scale nor geometry represents a measured die.
export function Mems(){
 const [a,set]=useState(0),x=-a*13
 return <figure style={{margin:'16vh auto 0',maxWidth:680,background:'#f6f5f2',padding:'24px 0',textAlign:'center'}}>
 <svg viewBox="0 0 480 280" width="100%" role="img" aria-label="MEMS · single axis · schematic">
 <defs><linearGradient id="metal" x2="1" y2="1"><stop stopColor="#dddcd6"/><stop offset="1" stopColor="#aaa9a5"/></linearGradient></defs>
 <rect x="42" y="22" width="396" height="208" rx="6" fill="#36383b"/>
 {[-1,1].map(sign=><g key={sign} transform={'translate(240 126) scale('+sign+' 1)'}>
 <path d="M148 -86H182V86H148Z" fill="#c99857"/>
 {Array.from({length:7},(_,i)=><rect key={i} x="118" y={-77+i*24} width="32" height="10" fill="#c99857"/>)}
 {[-1,1].map(s=><path key={s} d={'M0 0 h20 v-14 h36 v28 h36 v-14 h'+(16+sign*x)} transform={'translate(0 '+s*83+')'} stroke="#d7d4cc" strokeWidth="3" fill="none"/>)}
 </g>)}
 <g transform={'translate('+(240+x)+' 126)'} fill="url(#metal)">
 <rect x="-108" y="-68" width="216" height="136" rx="2"/>
 {[-1,1].map(i=><rect key={i} x={i*106-2} y="-84" width="4" height="168"/>)}
 {Array.from({length:45},(_,i)=><circle key={i} cx={i%9*21-84} cy={Math.floor(i/9)*21-42} r="4" fill="#434448"/>)}
 </g>
 <g fill="#252628" fontFamily="monospace" fontSize="13"><text x="44" y="260">MEMS · 1D</text><text x="434" y="260" textAnchor="end">a = {a.toFixed(2)} g</text></g>
 </svg>
 <input type="range" min="-.6" max=".6" step=".01" aria-label="Acceleration (g)" value={a} onChange={e=>set(+e.target.value)} style={{width:'70%',accentColor:'#414142'}}/>
 </figure>
}
