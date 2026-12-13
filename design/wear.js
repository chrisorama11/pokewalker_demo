import * as T from 'three'

// Fine paired dark and light strokes stay in local millimetres as the case turns.
export function wear(d){
 let seed=155
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1536
 const c=canvas.getContext('2d')
 c.fillStyle='#808080';c.fillRect(0,0,1536,1536)
 c.translate(768,768);c.scale(32,-32)
 function scratch(x,y,a,length,opacity){
  c.save();c.translate(x,y);c.rotate(a)
  for(const side of [-1,1]){
   c.strokeStyle=side<0?'black':'white';c.globalAlpha=opacity
   c.lineWidth=.025+random()*.038
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.48,.08,length,0);c.stroke()
   c.translate(0,.047)
  }
  c.restore()
 }
 for(let i=0;i<430;i++){
  const t=random()*Math.PI*2,r=20+random()*3.2
  scratch(Math.cos(t)*r,Math.sin(t)*r,t+1.3+random()*.6,.1+random()*1.6,.08+random()*.54)
 }
 for(const [x,y,a] of [[-16,9,-.7],[5,17,.45],[13,-15,1.27],[-9,-18,.25],[16,1,1.3],[-4,20,.65]]){
  for(let i=0;i<26;i++)scratch(x+random()*4-2,y+random()*3-1.5,a+random()*.42,.28+random()*2.8,.1+random()*.42)
 }
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 const mat=d.front.getObjectByName('Face').material
 const base=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  base(s)
  s.uniforms.scuffs={value:map}
  s.fragmentShader='uniform sampler2D scuffs;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    float nick=texture2D(scuffs,casing.xy/48.+.5).r-.502;
    float rub=1.-smoothstep(0.,1.9,abs(socketDistance(casing.xy)));
    if(casing.z>3.){
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.82,.72),max(nick,0.)*.81);
      diffuseColor.rgb*=1.+min(nick,0.)*.85-.042*rub;
    }
    #include <roughnessmap_fragment>
    roughnessFactor+=abs(nick)*.6-rub*.09;
  `)
 }
 for(const b of d.buttons)b.material.roughness=.28
 return map
}
