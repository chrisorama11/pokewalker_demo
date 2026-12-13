import React,{memo,useRef,useState} from 'react'
import {addFiles,filterItems,paths,starter} from './collection'
import css from './picker.css?inline'

const Thumbnail=memo(function Thumbnail({bytes}){
 return <svg className="sprite-thumb" aria-hidden="true" viewBox="0 0 64 48" shapeRendering="crispEdges">
  {Array.from({length:bytes.length/768},(_,frame)=><g key={frame}>
   {paths(bytes,frame).map((d,i)=><path key={i} d={d} fill={['#929484','#616357','#292925'][i]}/>)}
  </g>)}
 </svg>
})

export function Picker({collection,change,temporary}){
 const {items,active}=collection
 const current=items.find(i=>i.id===active)??starter
 const dialog=useRef(),input=useRef(),folder=useRef(),search=useRef()
 const [query,filter]=useState(''),[message,report]=useState(''),[busy,loading]=useState(false)
 const [drag,highlight]=useState(false),[removing,remove]=useState(false),[open,show]=useState(false)
 const filtered=filterItems(items,query)
 function launch(){
  filter('');remove(false);show(true);dialog.current.showModal()
  if(window.matchMedia('(pointer:fine)').matches)search.current.focus()
 }
 function select(item){
  if(busy)return
  change({items,active:item.id})
  dialog.current.close()
 }
 async function importAll(files){
  if(busy||!files.length)return
  remove(false);loading(true)
  try{
   const result=await addFiles(items,files,(done,total)=>report('Reading '+done+' / '+total))
   const {added,duplicate,failed,last}=result
   change({items:result.items,active:files.length===1&&last?last:active})
   filter('')
   report([added+' added',duplicate&&duplicate+' already saved',failed.length&&failed.length+' skipped · '+failed[0]].filter(Boolean).join(' · '))
  }finally{loading(false)}
 }
 function browse(e){
  const files=Array.from(e.target.files)
  e.target.value=''
  importAll(files)
 }
 function forget(){
  change({items:items.filter(i=>i.id!==active),active:starter.id})
  remove(false);report(current.name+' removed');filter('')
 }
 return <>
  <style>{css}</style>
  <button type="button" className="pw-choose" title="Choose Pokémon" aria-label={'Choose Pokémon, current selection '+current.name} aria-haspopup="dialog" onClick={launch}>
   <Thumbnail bytes={current.bytes}/><span>{current.name}</span>
   <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>
  </button>
  <dialog ref={dialog} aria-label="Choose Pokémon" className="pw-picker" data-drag={drag}
   onClose={()=>{show(false);highlight(false)}} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
   onDragOver={e=>{e.preventDefault();highlight(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))highlight(false)}}
   onDrop={e=>{e.preventDefault();highlight(false);importAll(Array.from(e.dataTransfer.files))}}>
   <section>
    <header><div><small>POKÉWALKER　/　{String(items.length).padStart(3,'0')}</small><h2>Choose Pokémon</h2></div>
     <button type="button" aria-label="Close picker" onClick={()=>dialog.current.close()}>×</button>
    </header>
    <input type="search" ref={search} value={query} onChange={e=>filter(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&filtered.length===1)select(filtered[0])}} placeholder="Search by name or number" aria-label="Search by name or number"/>
    <div className="pw-grid" key={query}>
     {open&&filtered.map(item=><button type="button" key={item.id} aria-pressed={active===item.id} disabled={busy} onClick={()=>select(item)} title={item.name}>
      <small>{item.number?'#'+item.number:'LOCAL'}</small><Thumbnail bytes={item.bytes}/><span>{item.name}</span>
     </button>)}
     {!filtered.length&&<p>No matches in your collection.</p>}
    </div>
    <footer>
     <input ref={input} hidden type="file" multiple accept=".png,.apng,.bin" onChange={browse}/>
     <input ref={folder} hidden type="file" multiple webkitdirectory="" onChange={browse}/>
     <div className="pw-actions">
      <button type="button" disabled={busy} onClick={()=>input.current.click()}>+ Add files</button>
      <button type="button" disabled={busy} onClick={()=>folder.current.click()}>Add folder</button>
      {active!==starter.id&&<button type="button" disabled={busy} onClick={()=>removing?forget():remove(true)}>{removing?'Confirm removal':'Remove current'}</button>}
     </div>
     <p role="status">{drag?'Drop sprites here':message||'Drop PNG, APNG or BIN files here. Sprites stay in this browser.'}</p>
     {temporary&&<p role="alert">Browser storage unavailable or full. Changes will last for this session.</p>}
    </footer>
   </section>
  </dialog>
 </>
}
