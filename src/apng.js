// Split the two APNG images into browser-decodable PNGs, including cropped deltas.
function chunk(tag,bytes){
 const out=new Uint8Array(bytes.length+12),v=new DataView(out.buffer)
 v.setUint32(0,bytes.length)
 out.set(new TextEncoder().encode(tag),4);out.set(bytes,8)
 let crc=-1
 for(const b of out.subarray(4,-4)){
  crc^=b
  for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 v.setUint32(out.length-4,~crc)
 return out
}
export function split(bytes){
 const frames=[],common=[]
 let header,frame
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
 if(bytes.length<33||v.getUint32(0)!==0x89504e47||v.getUint32(16)!==64||v.getUint32(20)!==48)return
 for(let i=8;i+12<=bytes.length;){
  const len=v.getUint32(i),type=String.fromCharCode(...bytes.subarray(i+4,i+8))
  if(len>bytes.length-i-12)throw Error('Invalid PNG')
  const body=bytes.subarray(i+8,i+8+len)
  if(type==='IHDR')header=body
  if(type==='PLTE'||type==='tRNS')common.push(chunk(type,body))
  if(type==='fcTL'){
   if(frames.length>=2)throw Error('Expected two frames')
   const [w,h,x,y]=[12,16,20,24].map(k=>v.getUint32(i+k))
   if(!w||!h||x+w>64||y+h>48)throw Error('Frame outside 64 × 48')
   const hdr=new Uint8Array(header);hdr.set(body.subarray(4,12))
   frame={x,y,w,h,dispose:body[24],blend:body[25],chunks:[bytes.slice(0,8),chunk('IHDR',hdr)]}
   frames.push(frame)
  }
  if(frame&&(type==='IDAT'||type==='fdAT')){
   if(frame.chunks.length===2)frame.chunks.push(...common)
   frame.chunks.push(chunk('IDAT',body.subarray(type==='fdAT'?4:0)))
  }
  i+=12+len
 }
 if(frames.length===2)return frames.map(f=>({...f,blob:new Blob([...f.chunks,chunk('IEND',new Uint8Array())],{type:'image/png'})}))
}
