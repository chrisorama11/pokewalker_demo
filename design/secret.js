// Original, static LCD interference pattern. Keep it outside the numbered roster.
const bytes=new Uint8Array(768)
for(let y=0;y<38;y++)for(let x=0;x<34;x++){
 const dx=x-17,dy=y-19
 const tile=(x>>2)*13+(y>>2)*7
 if(Math.abs(dx)+Math.abs(dy)>19+(tile%5)||Math.abs(dx)+Math.abs(dy)<5)continue
 const ink=1+((tile^(x*y)^(y>>1))%3)
 const px=15+x+(y===13||y===26?5:0),py=y+5
 const i=2*((py>>3)*64+px)
 bytes[i]|=(ink>>1)<<(py&7)
 bytes[i+1]|=(ink&1)<<(py&7)
}
export const secret={id:'signal',number:'000',name:'MissingNo.',bytes}
export const exactSecret=q=>/^missing\s*no\.?$/i.test(q.trim())

// Count distinct attempts, not the stream of momentum events after a swipe.
export function topPulls(){
 let count=0,last=-Infinity,distance=0
 return (now,amount,discrete=true)=>{
  const gap=now-last
  last=now
  if(gap>2200)count=0
  if(discrete||gap>145)distance=0
  if(distance>=26)return false
  distance+=amount
  if(distance<26)return false
  return ++count===3
 }
}
