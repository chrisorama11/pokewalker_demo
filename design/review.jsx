import {Pokewalker} from '../src/Pokewalker.jsx'
import {Wheel} from './Wheel.jsx'
import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {studio} from './studio.js'
import {companions} from './companions.js'
import {entries} from './index.js'
import {readCollection,addFiles,paths} from '../src/collection.js'
import {Mems} from '../src/Mems.jsx'
import {Control} from '../src/Controls.jsx'
import css from './review.css?inline'

const Sprite=React.memo(function Sprite({item}){
 return <svg aria-hidden="true" viewBox="0 0 64 48" shapeRendering="crispEdges">
  {paths(item.bytes).map((d,i)=><path key={i} d={d} fill={['#949880','#656852','#282a20'][i]}/>)}
 </svg>
})
function Library({item,select,items,update}){
 const dialog=useRef(),file=useRef()
 const [q,query]=useState(''),[ready,only]=useState(false),[status,set]=useState('')
 const [index,change]=useState(0),[session,reset]=useState(0)
 React.useLayoutEffect(()=>{if(session)dialog.current.querySelector(".wheel")?.focus({preventScroll:true})},[session])
 const list=React.useMemo(()=>entries(items,q,ready).filter(row=>ready||row.number),[items,q,ready])
 const start=q?0:Math.max(0,list.findIndex(s=>s.bytes===item.bytes))
 const row=list[index]
 async function load(e){
  const files=Array.from(e.target.files);e.target.value=''
  if(!files.length)return
  const batch=await addFiles(items,files,(i,n)=>set('Reading '+i+' of '+n))
  update(batch.items);query('');only(true)
  set(batch.added+' added · '+batch.duplicate+' duplicates · '+batch.failed.length+' skipped')
 }
 function choose(s){
  if(!s?.bytes)return
  select(s);dialog.current.close()
 }
 function open(){
  query('');only(!item.number);set('');reset(n=>n+1)
  dialog.current.showModal()

 }
 return <>
  <button className="dex" aria-label="Open Pokédex" onClick={open} aria-haspopup="dialog"><Sprite item={item}/><b>{item.name}</b> <span>Pokédex ⌄</span></button>
  <dialog ref={dialog} aria-label="Pokédex" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <section className="catalog">
    <header><h2>Pokédex</h2><button aria-label="Close" onClick={()=>dialog.current.close()}>×</button></header>
    <div className="lcd">
     {row?.bytes?<Sprite item={row}/>:<span className="missing">?</span>}
     <div><small>{row?.number?'No. '+row.number:row?'EXTRA':'—'}</small><strong>{row?.name||'—'}</strong>
     <span>{row?.bytes?row.bytes===item.bytes?'On Pokéwalker':'Ready to walk':row?'Sprite missing':''}</span></div>
    </div>
    <div className="filters">
     <input type="search" placeholder="Name or №" aria-label="Name or number" value={q} onKeyDown={e=>{if(e.key==='Enter')choose(row);if(e.key==='ArrowDown'){e.preventDefault();dialog.current.querySelector('.wheel')?.focus()}}} onChange={e=>query(e.target.value)}/>
     <button aria-pressed={!ready} onClick={()=>only(false)}>All</button><button aria-pressed={ready} onClick={()=>only(true)}>Ready</button>
    </div>
    <Wheel key={session} rows={list} start={start} change={change} confirm={choose}/>
    <footer>
     <input hidden multiple ref={file} type="file" accept=".png,.apng,.bin" onChange={load}/>
     <button onClick={()=>file.current.click()}>Add sprites</button>
     <button disabled={!row?.bytes} onClick={()=>choose(row)}>Walk together</button>
    </footer>
    {status&&<div role="status">{status}</div>}
   </section>
  </dialog>
 </>
}
const steps=[
 ['The footstep','As your foot lands, the case speeds up and slows down. The chip inside moves with it.',0],
 ['The accelerometer','The Bosch BMA150 measures acceleration along three axes. Its tiny sensing structures shift relative to the case.',1],
 ['The signal','Move the slider. As the mass shifts, the gap on one side narrows and the other widens. The electronics measure that difference.',null],
 ['The count','A single jolt can come from a bump. A step counter looks for a repeating pattern. Try a short walk in this simplified example.',null]
]
function Count(){
 const [walk,add]=useState(0)
 return <div className="sample">
  <output>{867+Math.max(0,walk-2)} <small>steps</small></output>
  <svg viewBox="0 0 320 98" role="img" aria-label="Illustrative acceleration pulses">
   <path d="M0 54H320" stroke="#d0cec6"/>
   <path d={'M0 54 '+Array.from({length:8},(_,i)=>i<walk?'l8 0 4 -13 5 48 6 -76 5 41 12 0':'h40').join(' ')} fill="none" stroke="#bd4232" strokeWidth="2"/>
  </svg>
  <button onClick={()=>add(walk===8?0:walk+1)}>{walk===8?'Start again':'Add footstep'}</button>
  <p>In this example, counting starts on the third pulse. The threshold is illustrative, not a claim about the firmware.</p>
 </div>
}
function Model({item,stage,api}){
 const ref=useRef(),[failed,fail]=useState(false)
 useEffect(()=>{
  try{api.current=studio(ref.current,item.bytes)}catch(e){fail(true);console.error(e)}
  return ()=>{api.current?.dispose();api.current=null}
 },[])
 useEffect(()=>{api.current?.select(item.bytes)},[item])
 useEffect(()=>{if(stage!=null)api.current?.stage(stage)},[stage])
 return failed?<p>This preview requires WebGL 2.</p>:<canvas ref={ref} tabIndex={stage==null?0:-1} aria-label={stage==null?'Pokéwalker. Left arrow, Enter and right arrow operate the buttons.':'Pokéwalker assembly'}/>
}
function Story({item}){
 const [i,go]=useState(0),api=useRef()
 const [title,body,stage]=steps[i]
 return <article>
  <small>INSIDE THE POKÉWALKER　/　01</small>
  <h1>What counts as a step?</h1>
  <p>A pedometer can’t see your feet. All it knows is how its own case moves.</p>
  <section className="excerpt">
   {stage!=null?<Model stage={stage} item={item} api={api}/>:i===2?<Mems/>:<Count/>}
   <div className="storytext" aria-live="polite"><small>0{i+1} / 04</small><h2>{title}</h2><p>{body}</p></div>
   <footer><button disabled={!i} onClick={()=>go(i-1)}>← Back</button>
   <button onClick={()=>go((i+1)%4)}>{['Find the sensor','Move the mass','Count steps','Replay'][i]} →</button></footer>
  </section>
 </article>
}
function Review(){
 const [items,update]=useState(()=>[...readCollection().items,...companions.slice(1)])
 const [routeName,page]=useState(location.hash||document.body.dataset.start||''),[item,select]=useState(companions[0])
 const teardown=['#teardown','#pcb'].includes(routeName)
 const api=useRef(),[clip,setClip]=useState(false)
 useEffect(()=>{
  function route(){page(location.hash||document.body.dataset.start||'');window.scrollTo(0,0);if(location.hash==='#article'||location.hash==='#teardown')setClip(false)}
  window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 return <><style>{css}</style><nav><a href="#device"><b>Pokéwalker</b> <small>NTR-032</small></a>
 <div className="views">
  <a href={teardown?'#device':'#teardown'}>{teardown?'← Device':'Teardown'}</a>
  <a href={routeName==='#article'?'#device':'#article'}>{routeName==='#article'?'← Device':'Step counter'}</a>
 </div></nav>
 {teardown?<Pokewalker viewer embed initialStage={routeName==='#pcb'?9:0} art={item.bytes}/>:routeName==='#article'?<Story item={item}/>:<main>
  <Model api={api} item={item}/>
  <div className="dock">
   <div className="tools"><Library item={item} select={select} items={items} update={update}/>
    <Control name="Flip device" onClick={()=>api.current?.flip()}/>
    <button className="clip" aria-pressed={clip} onClick={()=>{api.current?.setClip(!clip);setClip(!clip)}} title={clip?'Use flat cover':'Fit belt clip'}>Clip</button>
    <Control name="Zoom in" aria-label="Toggle magnification" title="Toggle magnification" onClick={()=>api.current?.zoom()}/>
    <Control name="Reset" onClick={()=>api.current?.reset()}/>
   </div>
  </div>
 </main>}</>
}
createRoot(document.getElementById('root')).render(<Review/>)
