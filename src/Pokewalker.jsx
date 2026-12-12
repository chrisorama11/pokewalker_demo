import {stages} from './teardown.js'
import {cyndaquil} from "./cyndaquil.js"
import React,{useRef,useState,useEffect} from 'react'
import {mount} from './scene'
import css from './style.css?inline'
export function Pokewalker({embed=false,viewer=false,art=cyndaquil,children}){
 const canvas=useRef(),app=useRef(),[p,set]=useState(0),[full,toggle]=useState(false),[error,fail]=useState(false)
 useEffect(()=>{
  try{app.current=mount(canvas.current,embed,set,art)}catch(e){console.error(e);fail(true)}
  const close=e=>{if(e.key==='Escape')toggle(false)}
  window.addEventListener('keydown',close)
  return ()=>{app.current?.dispose();window.removeEventListener('keydown',close)}
 },[embed,art])
 const nearest=stages.reduce((a,b)=>Math.abs(a[0]-p)<Math.abs(b[0]-p)?a:b)
 return <figure className={'pw '+(embed?'inline ':'')+(full?'full':'')}>
 <style>{css}</style>
 <canvas data-viewer={viewer||full} ref={canvas} tabIndex={0} aria-label="Pokéwalker"/>
 {error&&<output>WebGL 2 unavailable</output>}
 {embed&&<span className="sensor">{nearest[1]}</span>}
 <div className="bar">{children}
 {embed?<><button aria-label="Previous part" onClick={()=>app.current.scrub(stages.findLast(([v])=>v<p-.001)?.[0]??0)}>‹</button><input type="range" aria-valuetext={nearest[1]} min="0" max="1000" value={Math.round(p*1000)} aria-label="Teardown" onChange={e=>app.current.scrub(e.target.value/1000)}/><button aria-label="Next part" onClick={()=>app.current.scrub(stages.find(([v])=>v>p+.001)?.[0]??1)}>›</button><button aria-label="Expand / collapse" onClick={()=>toggle(!full)}>{full?'×':'⛶'}</button></>:<><button aria-label="Zoom out" onClick={()=>app.current.zoom(.86)}>−</button><button aria-label="Zoom in" onClick={()=>app.current.zoom(1.16)}>+</button></>}
 <button aria-label="Reset" onClick={()=>app.current.reset()}>↺</button></div>
 </figure>
}
