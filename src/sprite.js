import {split} from './apng.js'
// 64 columns × 6 pages × two bitplanes, most significant plane first.
export function packSprite(rgba){
 if(rgba.length!==64*48*4)throw RangeError('Expected 64 × 48 RGBA')
 const result=new Uint8Array(768)
 for(let i=0;i<3072;i++){
  const [r,g,b,a]=rgba.subarray(4*i,4*i+4)
  const ink=Math.round(3*a/255*(1-(.2126*r+.7152*g+.0722*b)/255))
  const pos=2*((i>>9)*64+i%64),shift=(i>>6)&7
  result[pos]|=(ink>>1)<<shift
  result[pos+1]|=(ink&1)<<shift
 }
 return result
}
export async function loadSprite(file){
 if(/\.bin$/i.test(file.name)){
  if(![768,1536,65536].includes(file.size))throw Error('Expected 768 or 1536 bytes, or a 64 KiB EEPROM.')
  const region=file.size===65536?file.slice(0x933e,0x993e):file
  return new Uint8Array(await region.arrayBuffer())
 }
 const frames=file.size<2000000&&split(new Uint8Array(await file.arrayBuffer()))
 if(frames){
  const canvas=document.createElement('canvas')
  canvas.width=64;canvas.height=48
  const ctx=canvas.getContext('2d'),out=new Uint8Array(1536)
  for(const [i,f] of frames.entries()){
   const image=await createImageBitmap(f.blob)
   if(!f.blend)ctx.clearRect(f.x,f.y,f.w,f.h)
   ctx.drawImage(image,f.x,f.y);image.close()
   out.set(packSprite(ctx.getImageData(0,0,64,48).data),768*i)
   if(f.dispose)ctx.clearRect(f.x,f.y,f.w,f.h)
  }
  return out
 }
 const img=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  canvas.width=64;canvas.height=48
  const ctx=canvas.getContext('2d')
  const count=img.width===128&&img.height===48?2:1
  const w=img.width/count,h=img.height,scale=Math.min(64/w,48/h)
  const dw=Math.max(1,Math.round(w*scale)),dh=Math.max(1,Math.round(h*scale))
  const out=new Uint8Array(count*768)
  ctx.imageSmoothingEnabled=false
  for(let j=0;j<count;j++){
   ctx.clearRect(0,0,64,48)
   ctx.drawImage(img,w*j,0,w,h,(64-dw)>>1,48-dh,dw,dh)
   out.set(packSprite(ctx.getImageData(0,0,64,48).data),768*j)
  }
  return out
 }finally{img.close()}
}
