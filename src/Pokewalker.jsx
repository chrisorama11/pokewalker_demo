import {stages} from './teardown.js'
import {cyndaquil} from './cyndaquil.js'
import React,{useRef,useState,useEffect} from 'react'
import {mount} from './scene'
import {Control} from './Controls'
import css from './style.css?inline'

export function Pokewalker({embed=false,viewer=false,art=cyndaquil,children}){
 const canvas=useRef(),app=useRef(),[p,set]=useState(0),[full,toggle]=useState(false),[error,fail]=useState(false)
 useEffect(()=>{
  fail(false)
  set(0)
  try{app.current=mount(canvas.current,embed,set,art)}catch(e){console.error(e);fail(true)}
  const close=e=>{if(e.key==='Escape')toggle(false)}
  window.addEventListener('keydown',close)
  return ()=>{app.current?.dispose();app.current=null;window.removeEventListener('keydown',close)}
 },[embed])
 useEffect(()=>{app.current?.changeSprite(art)},[art])
 const nearest=stages.reduce((a,b)=>Math.abs(a[0]-p)<Math.abs(b[0]-p)?a:b)
 const index=stages.indexOf(nearest)
 const format=n=>String(n).padStart(2,'0')
 return <figure className={'pw '+(embed?'inline ':'')+(full?'full':'')} data-viewer={viewer||full}>
  <style>{css}</style>
  <canvas data-viewer={viewer||full} ref={canvas} tabIndex={0}
   aria-label={embed?'Pokéwalker teardown. Use left and right arrows to change stages.':'Pokéwalker. Drag to rotate. Use left, Enter and right to press the buttons.'}/>
  {error?<output>WebGL 2 is unavailable. Enable hardware acceleration to view the model.</output>:
   <figcaption className="pw-controls">
    {embed?<div className="pw-stage" aria-live="polite">
     <span>{format(index+1)} / {format(stages.length)}</span>
     <strong>{nearest[1]}</strong>
    </div>:<div className="pw-hint">Drag to rotate <i/> Press the buttons to explore</div>}
    <div className="bar">
     {embed?<><Control name="Previous part" disabled={p===0} onClick={()=>app.current.advance(-1)}/>
      <div className="pw-track" style={{'--value':p*100+'%'}}>
       {stages.map(([v])=><i key={v} style={{left:v*100+'%'}} data-active={p>=v}/>)}
       <input type="range" aria-valuetext={nearest[1]} min="0" max="1000" value={Math.round(p*1000)} aria-label="Teardown" onChange={e=>app.current.scrub(e.target.value/1000)}/>
      </div>
      <Control name="Next part" disabled={p===1} onClick={()=>app.current.advance(1)}/>
      <span className="pw-divider"/>
      <Control name={full?'Collapse':'Expand'} onClick={()=>toggle(!full)}/>
     </>:<>
      {children}
      {children&&<span className="pw-divider"/>}
      <Control name="Zoom out" onClick={()=>app.current.zoom(.86)}/>
      <Control name="Zoom in" onClick={()=>app.current.zoom(1.16)}/>
      <span className="pw-divider"/>
      <Control name="Flip device" onClick={()=>app.current.flip()}/>
     </>}
     <Control name="Reset" onClick={()=>app.current.reset()}/>
    </div>
   </figcaption>}
 </figure>
}
