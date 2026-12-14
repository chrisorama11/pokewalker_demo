import {stages,fromDial,toDial,lastStop} from './teardown.js'
import {cyndaquil} from './cyndaquil.js'
import React,{useRef,useState,useEffect} from 'react'
import {mount} from './scene'
import {Control} from './Controls'
import css from './style.css?inline'

export function Pokewalker({embed=false,viewer=false,initialStage=0,art=cyndaquil,children}){
 const canvas=useRef(),app=useRef(),[p,set]=useState(0),[full,toggle]=useState(false),[error,fail]=useState(false)
 useEffect(()=>{
  fail(false)
  set(0)
  try{
   app.current=mount(canvas.current,embed,set,art)
   if(embed&&initialStage)app.current.scrub(fromDial(initialStage))
  }catch(e){console.error(e);fail(true)}
  const close=e=>{if(e.key==='Escape')toggle(false)}
  window.addEventListener('keydown',close)
  return ()=>{app.current?.dispose();app.current=null;window.removeEventListener('keydown',close)}
 },[embed,initialStage])
 useEffect(()=>{app.current?.changeSprite(art)},[art])
 const dial=toDial(p),index=Math.round(dial),nearest=stages[index]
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
     <div className="pw-caption">{nearest[2]}</div>
    </div>:<div className="pw-hint">Drag to rotate <i/> Press the buttons to explore</div>}
    <div className="bar">
     {embed?<><Control name="Previous part" disabled={p===0} onClick={()=>app.current.advance(-1)}/>
      <div className="pw-track" style={{'--value':dial/lastStop*100+'%'}}>
       {stages.map(([v],i)=><i key={v} style={{left:i/lastStop*100+'%'}} data-active={p>=v}/>)}
       <input type="range" aria-valuetext={nearest[1]} min="0" max={100*lastStop} value={Math.round(dial*100)} aria-label="Teardown" onKeyDown={e=>{
        const direction={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
        if(direction){e.preventDefault();app.current.advance(direction)}
       }} onChange={e=>app.current.scrub(fromDial(e.target.value/100))}/>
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
