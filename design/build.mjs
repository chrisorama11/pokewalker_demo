// Run from the project root with node design/build.mjs. No production output is touched.
import {build} from 'vite'
import {writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const entry=fileURLToPath(new URL('./review.jsx',import.meta.url))
const {output}=await build({configFile:false,publicDir:false,build:{
 write:false,rollupOptions:{input:entry,output:{inlineDynamicImports:true}}
}})
const code=output.find(chunk=>chunk.isEntry).code.replaceAll('</script','<\\/script')
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pokéwalker · Design review</title><body><div id="root"></div><script type="module">'+code+'</script></body></html>'
await writeFile(new URL('./Review.html',import.meta.url),html)
await writeFile(new URL('./Board.html',import.meta.url),html.replace('<body>','<body data-start="#pcb">'))
