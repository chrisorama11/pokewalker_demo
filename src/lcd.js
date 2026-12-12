// NT7508-style page layout. Each adjacent pair stores eight vertical pixels.
export function unpack(frame){
 if(frame.length!==1536)throw RangeError('96 x 64 x 2 bpp')
 const data=new Uint8Array(6144)
 for(let i=0;i<data.length;i++){
  const y=i/96|0, offset=2*((y>>3)*96+i%96), shift=y%8
  data[i]=((frame[offset]>>shift&1)<<1)|(frame[offset+1]>>shift&1)
 }
 return data
}
export function previewLCD(art){
 let phase=0
 let view=0,choice=0,steps=867,contrast=0
 const frame=new Uint8Array(1536)
 function press(k){
  if(view===0)view=1
  else if(view===1){
   if(k)choice=(choice+k+4)%4
   else view=[2,3,4,0][choice]
  }else if(!k)view=1
  else if(view===2)steps=Math.max(0,steps+k)
  else if(view===4)contrast=(contrast+k+3)%3
  else view=1
 }
 function render(){
  frame.fill(0)
  function rect(x,y,w,h,c=3){
   for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
    let p=((j>>3)*96+i)*2,mask=1<<(j%8)
    for(let n=0;n<2;n++)frame[p+n]=(frame[p+n]&~mask)|((c>>(1-n)&1)?mask:0)
   }
  }
  function sprite(x,y,rows,s=1,c=3){
   rows.split('/').forEach((row,j)=>[...row].forEach((v,i)=>{if(v!=='-')rect(x+i*s,y+j*s,s,s,v==='x'?c:+v)}))
  }
  function number(str,y,s){
   let x=95-str.length*s*4
   for(let ch of str){
    let code=[31599,11415,29671,29647,23497,31183,31215,29257,31727,31695,1040][ch===':'?10:+ch]
    for(let i=0;i<15;i++)if(code&(1<<(14-i)))rect(x+i%3*s,y+Math.floor(i/3)*s,s,s)
    x+=s*4
   }
  }
  const icons=['--x--x-/--xx-xx/-xxx-xx/-xx----/----xx-/-xx-xx-/-xx----','--xxx--/-x---x-/x--x--x/x--xx-x/x-----x/-x---x-/--xxx--','---x---/-xxxxx-/-x---x-/xx-x-xx/-x---x-/-xxxxx-/---x---','---x---/--xx---/-xxxxxx/--xx--x/---x--x/------x/----xxx']
  if(!view){
   rect(0,46,96,1);rect(0,40,40,6,1)
   for(let x of [4,17,29])sprite(x,x===17?27:30,'--x--/-xxx-/xxxxx/xxxxx/--x--/--x--',2,2)
   if(art){
    for(let page=0;page<6;page++){
     const offset=phase*768+page*128
     frame.set(art.subarray(offset,offset+128),page*192+64)
    }
    rect(0,46,96,1)
   }else sprite(49,8,'-----xxxx------/----x1111x-----/---x100001x----/--x100x000xxx--/--x1000000x----/--x2100000x----/-x22100000x----/xx21221000x----/-x21110001x----/--x111111x-----/---xxxxxx------/----x--x-------/---xx--xx------',3)
   sprite(3,51,icons[0]);number(String(steps),50,2)
  }else if(view===1){
   icons.forEach((icon,i)=>{sprite(5+i*24,24,icon,2);if(i===choice)rect(4+i*24,44,17,2)})
  }else{
   sprite(5,7,icons[view-2],2)
   if(view===4){for(let j=0;j<3;j++)rect(6+j*30,31,24,21,j+1);rect(6+contrast*30,55,24,2)}
   else number(view===2?String(steps):new Date().toTimeString().slice(0,5),31,4)
  }
  return {pixels:unpack(frame),contrast,view,choice}
 }
 return {press,render,advance(){if(view||art?.length!==1536)return false;phase^=1;return true}}
}
