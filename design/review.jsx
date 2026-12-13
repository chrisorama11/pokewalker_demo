import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {studio} from './studio.js'
import {companions} from './companions.js'
import {entries} from './index.js'
import {readCollection,addFiles,paths} from '../src/collection.js'
import {Mems} from '../src/Mems.jsx'
import {Control} from '../src/Controls.jsx'
import css from './review.css?inline'

function Sprite({item}){
 return <svg aria-hidden="true" viewBox="0 0 64 48" shapeRendering="crispEdges">
  {paths(item.bytes).map((d,i)=><path key={i} d={d} fill={['#949880','#656852','#282a20'][i]}/>)}
 </svg>
}
function Library({item,select,items,update}){
 const dialog=useRef(),file=useRef()
 const [q,query]=useState(''),[ready,only]=useState(true),[status,set]=useState('')
 const list=entries(items,q,ready).filter(row=>ready||q||row.number)
 async function load(e){
  const files=Array.from(e.target.files);e.target.value=''
  const batch=await addFiles(items,files,(i,n)=>set('Reading '+i+' of '+n))
  update(batch.items);query('');only(true)
  set(batch.added+' added for this preview · '+batch.failed.length+' skipped')
 }
 function choose(row){select(row);dialog.current.close()}
 return <>
  <button className="dex" aria-label="Open Pokédex" onClick={()=>dialog.current.showModal()} aria-haspopup="dialog"><Sprite item={item}/><b>{item.name}</b> <span>Pokédex ⌄</span></button>
  <dialog ref={dialog} aria-label="Pokédex">
   <header><h2>Pokédex</h2><button aria-label="Close" onClick={()=>dialog.current.close()}>×</button></header>
   <input type="search" placeholder="Name or number" aria-label="Name or number" value={q} onChange={e=>{query(e.target.value);if(e.target.value)only(false)}}/>
   <div className="switch"><button aria-pressed={ready} onClick={()=>only(true)}>Ready to walk</button><button aria-pressed={!ready} onClick={()=>only(false)}>All 493</button></div>
   <div className="list" key={q+ready}>
    {list.map(row=><button key={row.id||row.number} disabled={!row.bytes} aria-pressed={row.bytes===item.bytes} onClick={()=>choose(row)}>
     <small>{row.number?'#'+row.number:'TEST'}</small>{row.bytes?<Sprite item={row}/>:<i/>}<b>{row.name}</b>
     <span>{!row.bytes?'No artwork':row.bytes===item.bytes?'Selected':'Select'}</span>
    </button>)}
    {!list.length&&<p>No match. Try a name or three-digit number.</p>}
   </div>
   <p>Two original test companions join the supplied Cyndaquil. Other entries need matching artwork.</p>
   <input hidden multiple ref={file} type="file" accept=".png,.apng,.bin" onChange={load}/>
   <button className="import" onClick={()=>file.current.click()}>Add local sprites</button> <small role="status">{status}</small>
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
function Model({item,stage,api,report}){
 const ref=useRef(),[failed,fail]=useState(false)
 useEffect(()=>{
  try{api.current=studio(ref.current,item.bytes,report)}catch(e){fail(true);console.error(e)}
  return ()=>{api.current?.dispose();api.current=null}
 },[])
 useEffect(()=>{api.current?.select(item.bytes)},[item])
 useEffect(()=>{if(stage!=null)api.current?.stage(stage)},[stage])
 return failed?<p>This preview requires WebGL 2.</p>:<canvas ref={ref} tabIndex={stage==null?0:-1} aria-label={stage==null?'Drag to rotate. Press left, Enter or right.':'Pokéwalker assembly'}/>
}
function Story({item}){
 const [i,go]=useState(0),api=useRef()
 const [title,body,stage]=steps[i]
 return <article>
  <small>INSIDE THE POKÉWALKER　/　01</small>
  <h1>What counts as a step?</h1>
  <p>A pedometer can’t see your feet. All it knows is how its own case moves.</p>
  <section className="excerpt">
   {stage!=null?<Model stage={stage} item={item} api={api} report={()=>{}}/>:i===2?<Mems/>:<Count/>}
   <div className="storytext" aria-live="polite"><small>0{i+1} / 04</small><h2>{title}</h2><p>{body}</p></div>
   <footer><button disabled={!i} onClick={()=>go(i-1)}>← Back</button>
   <button onClick={()=>go((i+1)%4)}>{['Find the sensor','Move the mass','Count steps','Replay'][i]} →</button></footer>
  </section>
 </article>
}
function Review(){
 const [items,update]=useState(()=>[...readCollection().items,...companions.slice(1)])
 const [story,page]=useState(location.hash==='#article'),[item,select]=useState(companions[0])
 const api=useRef(),[[view,choice],report]=useState([0,0])
 useEffect(()=>{
  function route(){page(location.hash==='#article');window.scrollTo(0,0);report([0,0])}
  window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 const hint=['Drag to rotate · Press the three buttons',['Steps','Clock','Contrast','Back to walk'][choice]+' · Center to select','Left or right to change steps · Center to return','Center to return','Left or right to adjust · Center to return'][view]
 return <><style>{css}</style><nav><a href="#device"><b>Pokéwalker</b> <small>NTR-032</small></a>
 <a href={story?'#device':'#article'}>{story?'← Device':'How it counts steps →'}</a></nav>
 {story?<Story item={item}/>:<main>
  <Model api={api} item={item} report={report}/>
  <div className="dock"><p aria-live="polite">{hint}</p>
   <div className="tools"><Library item={item} select={select} items={items} update={update}/>
    <Control name="Flip device" onClick={()=>api.current?.flip()}/>
    <Control name="Zoom in" aria-label="Toggle magnification" title="Toggle magnification" onClick={()=>api.current?.zoom()}/>
    <Control name="Reset" onClick={()=>api.current?.reset()}/>
   </div>
  </div>
 </main>}</>
}
createRoot(document.getElementById('root')).render(<Review/>)
