// Exercise the actual React components without requiring a browser or a server.
import assert from 'node:assert/strict'
import {build} from 'vite'
import {createElement as h} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {mkdtemp,rm} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {stages} from './src/teardown.js'

const outDir=await mkdtemp('node_modules/.pw-check-')
try{
 await build({
  logLevel:'error',
  build:{ssr:true,outDir,rollupOptions:{
   input:{device:'src/Pokewalker.jsx',mems:'src/Mems.jsx'},
   output:{entryFileNames:'[name].mjs'}
  }}
 })
 const {Pokewalker}=await import(pathToFileURL(outDir+'/device.mjs'))
 const {Mems}=await import(pathToFileURL(outDir+'/mems.mjs'))
 for(const props of [{},{embed:true,viewer:true},{embed:true}]){
  const html=renderToStaticMarkup(h(Pokewalker,props))
  assert(html.includes('data-viewer="'+!!props.viewer+'"'))
  assert(!html.includes('NaN'))
  const controls=props.embed?['Expand','Teardown','Previous part','Next part']:['Flip device','Zoom in','Zoom out']
  for(const label of [...controls,'Reset'])assert(html.includes('aria-label="'+label+'"'),label)
  if(props.embed){
   assert(html.includes('01 / '+stages.length))
   assert.equal(html.match(/<i [^>]*data-active=/g)?.length,stages.length)
  }
 }
 const mems=renderToStaticMarkup(h(Mems))
 assert(mems.includes('Return to rest')&&mems.includes('0.00 g'))
 console.log('Device, standalone teardown, embed and MEMS markup passed')
}finally{
 await rm(outDir,{recursive:true,force:true})
}
