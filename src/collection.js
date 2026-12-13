import {cyndaquil} from './cyndaquil.js'
import {loadSprite} from './sprite.js'

export const starter={id:'starter',name:'Cyndaquil',number:'155',bytes:cyndaquil}
const key='pw.collection.v1',legacy='pw.cyndaquil.override'
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const encode=bytes=>btoa(String.fromCharCode(...bytes))

export function describe(filename){
 const stem=filename.replace(/\.(?:a?png|bin)$/i,'').replace(/^spr[_ -]4pw[_ -]/i,'')
 const match=stem.match(/^#?(\d{1,4})(.*)$/)
 const number=match?match[1].padStart(3,'0'):''
 const label=(match?match[2]:stem).replace(/[_-]+/g,' ').trim()
 const name=label||('Sprite '+number).trim()
 return {id:'local:'+stem.toLowerCase(),name,number}
}

export function readCollection(storage){
 const fallback={items:[starter],active:starter.id}
 try{
  storage??=window.localStorage
  const saved=storage.getItem(key)
  if(saved){
   const {items,active}=JSON.parse(saved)
   const restored=[starter]
   for(const item of items){
    if(typeof item.name!=='string'||typeof item.number!=='string'||!item.id?.startsWith('local:'))continue
    try{
     const bytes=decode(item.data)
     if([768,1536].includes(bytes.length))restored.push({id:item.id,name:item.name,number:item.number,bytes})
    }catch{}
   }
   return {items:restored,active:restored.some(s=>s.id===active)?active:starter.id}
  }
  const old=storage.getItem(legacy)
  if(old){
   const bytes=decode(old)
   if([768,1536].includes(bytes.length)){
    const entry={...describe('Previous sprite'),bytes}
    return {items:[starter,entry],active:entry.id}
   }
  }
 }catch{}
 return fallback
}

export function saveCollection({items,active},storage){
 try{
  storage??=window.localStorage
  const data=items.filter(i=>i.id!==starter.id).map(({bytes,...i})=>({...i,data:encode(bytes)}))
  storage.setItem(key,JSON.stringify({items:data,active}))
  storage.removeItem(legacy)
  return true
 }catch{return false}
}

export function filterItems(items,term){
 const q=term.trim().toLowerCase().replace(/^#/,'')
 return items.filter(i=>i.name.toLowerCase().includes(q)||i.number.includes(q))
}

// Decode sequentially so importing a whole directory uses only one bitmap at a time.
export async function addFiles(items,files,onProgress=()=>{}){
 const entries=new Map(items.map(s=>[s.id,s]))
 const seen=new Map(items.map(s=>[encode(s.bytes),s.id]))
 const failed=[]
 let added=0,duplicate=0,last
 for(const [i,file] of files.entries()){
  try{
   if(!/\.(?:a?png|bin)$/i.test(file.name))throw Error('Use PNG, APNG or BIN')
   const bytes=await loadSprite(file),hash=encode(bytes)
   if(seen.has(hash)){
    duplicate++
    last=seen.get(hash)
   }else{
    const item={...describe(file.name),bytes}
    const {id,name}=item
    for(let n=2;entries.has(item.id);n++){
     item.id=id+'-'+n
     item.name=name+' ('+n+')'
    }
    entries.set(item.id,item)
    seen.set(hash,item.id)
    last=item.id
    added++
   }
  }catch(e){failed.push(file.name+' — '+e.message)}
  onProgress(i+1,files.length)
 }
 const sorted=[...entries.values()].slice(1).sort((a,b)=>(Number(a.number)||Infinity)-(Number(b.number)||Infinity)||a.name.localeCompare(b.name,undefined,{numeric:true}))
 return {items:[starter,...sorted],last,added,duplicate,failed}
}

// Compact horizontal runs keep thumbnails sharp without a canvas per sprite.
export function paths(bytes,frame=0){
 const rows=['','','','']
 for(let y=0;y<48;y++){
  let start=0,shade=0
  for(let x=0;x<=64;x++){
   const i=frame*768+(y>>3)*128+x*2,bit=y&7
   const next=x===64?0:((bytes[i]>>bit&1)*2+(bytes[i+1]>>bit&1))
   if(shade!==next){
    if(shade)rows[shade]+='M'+start+' '+y+'h'+(x-start)+'v1H'+start+'Z'
    start=x;shade=next
   }
  }
 }
 return rows.slice(1)
}
