import * as T from 'three'

// Local coordinates are millimetres, increasing down the printed face.
export function decal(group,mesh,name,x,y,z,w,h,draw,back=true){
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(w*40);canvas.height=Math.ceil(h*40)
 const ctx=canvas.getContext('2d')
 ctx.scale(canvas.width/w,canvas.height/h)
 ctx.translate(w/2,h/2)
 ctx.textAlign='center';ctx.textBaseline='middle'
 draw(ctx)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.64})
 const item=mesh(group,new T.PlaneGeometry(w,h),mat,x,y,z)
 if(back)item.rotation.y=Math.PI
 item.name=name
 item.raycast=()=>{}
 return item
}

export function backCover({lid,rear,cell,mesh,mat,plate,circle,screw,box,steel,black,ink}){
 const graphite=mat(0x303034,.49)
 const screwX=17.45
 // A shallow stepped lid, a lip that catches the light, and a recessed screw.
 const vents=()=>Array.from({length:8},(_,i)=>{
  const a=i*Math.PI/4
  return circle(-7+2*Math.cos(a),11+2*Math.sin(a),.46)
 }).concat(circle(-7,11,.5))
 const opening=()=>circle(screwX,0,1.93)
 plate(lid,graphite,circle(0,0,20.88),-7.52,.42,[opening(),...vents()]).name='Back cover'
 plate(lid,graphite,circle(0,0,19.98),-7.66,.15,[opening(),...vents()]).name='Inset'
 const ring=(parent,x,y,z,r,t,m)=>{
  mesh(parent,new T.TorusGeometry(r,t,10,144),m,x,y,z)
 }
 ring(lid,0,0,-7.45,20.86,.16,graphite)
 ring(lid,0,0,-7.62,19.97,.092,graphite)
 ring(lid,screwX,0,-7.65,1.97,.11,ink)
 plate(lid,black,circle(screwX,0,1.96),-7.36,.23,[circle(screwX,0,.7)])
 screw(lid,screwX,0,-7.48,-1)
 // Moulded finger grip and strap channel at the opposite edge.
 for(const y of [-1.5,1.5]){
  box(lid,black,-17.6,y,-7.68,3.25,1.16,.12,.06)
  box(lid,ink,-17.6,y+.55,-7.73,3.08,.19,.16,.07)
 }
 for(const x of [-1.4,0,1.4])box(lid,graphite,x,-16.6,-7.78,.7,3.3,.35,.17)
 decal(lid,mesh,'Cover legend',0,0,-7.677,26,19,c=>{
  const line=(text,y,size)=>{
   c.font='bold '+size+'px Helvetica, Arial, sans-serif'
   c.fillStyle='#505055';c.fillText(text,0,y+.075)
   c.fillStyle='#17171a';c.fillText(text,0,y)
  }
  line('Pokéwalker',-3.6,2.05)
  line('MODEL NO. NTR-032',-.8,1.14)
  line('CR2032   3V',1.2,1.2)
  line('Nintendo',5.3,1.78)
 })
 // The outer trim stays with the inner housing when the door lifts.
 const section=[[20.99,-6.52],[21.13,-6.95],[21.32,-7.04],[21.59,-6.97],
  [22.12,-6.56],[22.85,-5.38],[22.25,-5.43],[20.99,-6.52]]
 const rim=new T.LatheGeometry(section.map(v=>new T.Vector2(...v)),160).rotateX(Math.PI/2)
 mesh(rear,rim,mat(0xe7e6de,.35)).name='Rear trim'
 ring(rear,0,0,-6.67,21,.17,black)
 ring(cell,4.6,-2.1,-5.409,9.56,.083,steel)
 ring(cell,4.6,-2.1,-5.459,8.73,.042,steel)
 decal(cell,mesh,'Battery engraving',4.6,-1.1,-5.474,16,11,c=>{
  c.fillStyle='#49494a'
  c.font='bold 1.28px Helvetica, Arial, sans-serif';c.fillText('LITHIUM CELL',0,-3.7)
  c.font='bold 2.58px Helvetica, Arial, sans-serif';c.fillText('CR2032',0,-.95)
  c.font='bold 1.48px Helvetica, Arial, sans-serif';c.fillText('3V',0,1.2)
 })
}
