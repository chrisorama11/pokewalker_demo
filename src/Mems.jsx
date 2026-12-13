import React,{useState} from 'react'

// Single-axis static approximation, x = -ma/k. The gaps and displacement
// are deliberately enlarged. The drawing is not a BMA150 die layout.
export function Mems(){
 const [a,set]=useState(0),x=-a*13
 return <figure className="pw-mems">
  <figcaption>Single-axis model <output>{a>0?'+':''}{a.toFixed(2)} g</output></figcaption>
  <svg viewBox="0 0 480 246" width="100%" role="img" aria-label="Suspended mass between two fixed gold electrodes">
   <defs>
    <linearGradient id="metal" x2=".7" y2="1"><stop stopColor="#efefe9"/><stop offset="1" stopColor="#abaeaa"/></linearGradient>
    <linearGradient id="gold" x2="0" y2="1"><stop stopColor="#f7ce8f"/><stop offset="1" stopColor="#b28141"/></linearGradient>
   </defs>
   <rect x="28" y="9" width="424" height="228" rx="12" fill="#272927"/>
   <rect x="37" y="18" width="406" height="210" rx="7" fill="#393c3b" stroke="#535551"/>
   {[-1,1].map(sign=><g key={sign} transform={'translate(240 123) scale('+sign+' 1)'}>
    <path d="M148 -86H182V86H148Z" fill="url(#gold)"/>
    {Array.from({length:7},(_,i)=><rect key={i} x="118" y={-77+i*24} width="32" height="10" fill="#dfb272"/>)}
    {[-1,1].map(s=><g key={s} transform={'translate(0 '+s*85+')'}>
     <path d={'M0 0 h20 v-11 h36 v22 h36 v-11 h'+(14+sign*x)} stroke="#d7d4cc" strokeWidth="3" fill="none"/>
     <rect x="-7" y="-7" width="14" height="14" rx="2" fill="#a5a7a1"/>
    </g>)}
   </g>)}
   <g transform={'translate('+(240+x)+' 123)'} fill="url(#metal)">
    <rect x="-108" y="-65" width="216" height="130" rx="2"/>
    {[-1,1].map(i=><rect key={i} x={i*106-2} y="-86" width="4" height="172"/>)}
    {Array.from({length:45},(_,i)=><circle key={i} cx={i%9*21-84} cy={Math.floor(i/9)*21-42} r="4" fill="#434448"/>)}
   </g>
  </svg>
  <div><span>−0.6 g</span><input type="range" min="-.6" max=".6" step=".01" aria-label="Acceleration (g)" value={a} onChange={e=>set(+e.target.value)}/><span>+0.6 g</span></div>
  <button type="button" onClick={()=>set(0)}>Return to rest</button>
 </figure>
}
