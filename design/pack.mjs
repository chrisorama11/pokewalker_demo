// node design/pack.mjs <sprite directory>  (Python 3 + Pillow for APNG decoding)
import {execFileSync} from 'node:child_process'
import {readdirSync,writeFileSync} from 'node:fs'
import {packSprite} from '../src/sprite.js'
import {dex,entries,decodePack} from './index.js'
const dir=process.argv[2]
if(!dir)throw Error('Pass the folder containing Spr_4pw_001.png and friends')
const files=readdirSync(dir).filter(n=>/^Spr_4pw_\d{3}[-_a-z]*\.png$/i.test(n)).sort()
if(!files.length)throw Error('No Pokéwalker sprites found')
// Pillow composites delta rectangles, including their disposal and blend modes.
// Feed raw frames through the same bitplane encoder used by browser imports.
const raw=execFileSync('python3',['-c',`
import sys,json
from PIL import Image
from pathlib import Path
for name in json.load(sys.stdin):
 with Image.open(Path(sys.argv[1])/name) as im:
  if im.size!=(64,48) or im.n_frames!=2: raise ValueError(name)
  for n in range(2):
   im.seek(n)
   sys.stdout.buffer.write(im.convert('RGBA').tobytes())
`,dir],{input:JSON.stringify(files),maxBuffer:files.length*64*48*8+1024})
const frameSize=64*48*4
if(raw.length!==files.length*2*frameSize)throw Error('Incomplete decode')
const data=files.map((file,i)=>{
 const start=i*2*frameSize
 const frames=[0,1].map(n=>packSprite(raw.subarray(start+n*frameSize,start+(n+1)*frameSize)))
 if(!frames[0].some(Boolean))throw Error('Empty first frame in '+file)
 if(!frames[1].some(Boolean)){
  console.log('Holding the first frame for',file)
  frames[1]=frames[0]
 }
 return [file.slice(8,-4),Buffer.concat(frames).toString('base64')]
})
const rows=entries(decodePack(data))
if(rows.length!==dex.length||rows.some(row=>!row.bytes))throw Error('Expected a complete National Pokédex')
writeFileSync(new URL('./roster.json',import.meta.url),JSON.stringify(data))
console.log(files.length,'sprites,',rows.length,'species')
