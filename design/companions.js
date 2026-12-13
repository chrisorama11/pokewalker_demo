import {starter} from '../src/collection.js'

// Two original stand-ins for usability testing. Each cell is two LCD pixels.
function draw(rows,feet){
 const bytes=new Uint8Array(1536)
 for(let phase=0;phase<2;phase++){
  const grid=[...rows,...feet[phase]]
  grid.forEach((line,y)=>[...line].forEach((cell,x)=>{
   const shade=Number(cell)||0
   for(let dx=0;dx<2;dx++)for(let dy=0;dy<2;dy++){
    const px=12+2*x+dx,py=44-2*grid.length+2*y+dy-(phase&&y<rows.length?1:0)
    const offset=phase*768+2*((py>>3)*64+px)
    bytes[offset]|=(shade>>1)<<(py&7)
    bytes[offset+1]|=(shade&1)<<(py&7)
   }
  }))
 }
 return bytes
}
const feet=[['....3223....3223','...33333....33333'],['.....33....3333','.....3333....33']]
export const companions=[starter,
 {name:'Tiller',bytes:draw([
 '...........3333','.....333..32223','.....322332223','......333333','.........3',
 '....33333333333','...3111111111123','..310000000000123','..310333333330123','..310303330330123',
 '..310333333330123','..310000000000123','...3333333333333','..323111111112323','..323103333012323',
 '...3321111112233','....3333333333'],feet)},
 {name:'Purl',bytes:draw([
 '......3333','.....322223','.....322223','......3333','.....33333333','....3111111113',
 '...310001111123','..33333333333333','..32212212212223','...333333333333','...3000000000123',
 '..30003003000123','333300300300012333','322230000000123223','33333000000112333',
 '...311111111223','....3222222223','.....33333333'],feet)}
]
