import {Control} from './Controls'
import {Mems} from './Mems'
import React,{useRef,useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Pokewalker} from './Pokewalker'
import {loadSprite} from './sprite'
function Preview(){
 const [art,select]=useState(()=>{
  try{
   const stored=localStorage.getItem('pw.cyndaquil.override')
   if(stored&&[1024,2048].includes(stored.length))return Uint8Array.from(atob(stored),v=>v.charCodeAt(0))
  }catch{}
 })
 const file=useRef()
 async function choose(e){
  const source=e.target.files[0]
  e.target.value=''
  if(!source)return
  try{
   const bytes=await loadSprite(source)
   select(bytes)
   try{localStorage.setItem('pw.cyndaquil.override',btoa(String.fromCharCode(...bytes)))}catch{}
  }catch(error){alert(error.message)}
 }
 function reset(){
  select(undefined)
  try{localStorage.removeItem('pw.cyndaquil.override')}catch{}
 }
 const [hash,update]=useState(location.hash)
 useEffect(()=>{window.onhashchange=()=>update(location.hash)},[])
 const mode=hash.slice(1)||(location.pathname.endsWith('Pokewalker-teardown.html')?'teardown':location.pathname.slice(1))
 const article=mode==='article',embed=article||mode==='teardown'
 useEffect(()=>{window.scrollTo(0,0)},[mode])
 return <main className={article?'article':''}>
 <nav className="pw-nav" aria-label="Views">
  <a className="pw-title" href="#device">Pokéwalker <small>NTR-032</small></a>
  <div>{[['device','Device'],['teardown','Teardown'],['article','Embed']].map(([key,label])=>
   <a href={'#'+key} key={key} aria-current={key===(embed?mode:'device')?'page':undefined}>{label}</a>)}</div>
 </nav>
 {article&&<header><h1>Inside the Pokéwalker</h1>
  <p>How does a pocket-sized pedometer sense a step? Follow the teardown to the tiny chip that measures motion, then try the sensor model below.</p>
 </header>}
 <Pokewalker key={mode} viewer={mode==="teardown"} embed={embed} art={art}>{!embed&&<>
 <input ref={file} type="file" hidden accept="image/png,image/apng,.bin" onChange={choose}/>
 <Control name="Change sprite" onClick={()=>file.current.click()}><span>Change sprite</span></Control>
 {art&&<Control name="Reset sprite" onClick={reset}/>}
 </>}</Pokewalker>
 {article&&<section><h2>Measuring motion</h2>
 <p>Inside the accelerometer, a suspended mass shifts slightly as the case accelerates. That changes the capacitance between the moving and fixed electrodes. Move the slider to see the effect along one axis.</p>
 <Mems/>
 <p className="note">The motion is exaggerated. The board layout and traces are illustrative.</p></section>}
 </main>
}
createRoot(document.getElementById('root')).render(<Preview/>)
