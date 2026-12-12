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
 return <main className={article?'article':''}>
 <nav><a href="#device">Pokéwalker</a><a href="#teardown">Teardown</a><a href="#article">Embed</a></nav>
 <Pokewalker key={mode} viewer={mode==="teardown"} embed={embed} art={art}>{!embed&&<>
 <input ref={file} type="file" hidden accept="image/png,image/apng,.bin" onChange={choose}/>
 <button style={{background:'none',border:0,font:'14px Helvetica,Arial',width:'auto',textDecoration:'underline',color:'#65635e',padding:0,cursor:'pointer'}} onClick={()=>file.current.click()}>Change sprite</button>
 {art&&<button aria-label="Reset sprite" style={{background:'none',border:0,cursor:'pointer'}} onClick={reset}>×</button>}
 </>}</Pokewalker>
 {article&&<Mems/>}
 </main>
}
createRoot(document.getElementById('root')).render(<Preview/>)
