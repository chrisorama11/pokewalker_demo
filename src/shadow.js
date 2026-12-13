import * as T from 'three'

// View the shell from below. Red stores near contact, green the broader penumbra.
const span=80
const vertexShader=`
 varying vec2 vUv;
 void main(){
   vUv=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const blur=`
 uniform sampler2D source;
 uniform vec2 axis;
 varying vec2 vUv;
 vec2 filterShadow(vec2 p){
   vec2 sum=vec2(0.);
   float total=0.;
   for(int i=-8;i<=8;i++){
     float t=float(i);
     float weight=exp(-t*t/18.);
     sum+=weight*vec2(texture2D(source,p+axis*t*.28).r,
                      texture2D(source,p+axis*t*.77).g);
     total+=weight;
   }
   return sum/total;
 }`
export function contactShadow(renderer,scene,root,light){
 const camera=new T.OrthographicCamera(-40,40,40,-40,.01,100)
 const depth=new T.WebGLRenderTarget(384,384)
 const horizontal=new T.WebGLRenderTarget(384,384,{depthBuffer:false})
 const height=new T.ShaderMaterial({
  side:T.DoubleSide,
  vertexShader:`varying float h;
   void main(){
    vec4 positionEye=modelViewMatrix*vec4(position,1.);
    h=max(0.,-positionEye.z-1.);
    gl_Position=projectionMatrix*positionEye;
   }`,
  fragmentShader:`varying float h;
   void main(){gl_FragColor=vec4(exp(-h*.35),exp(-h*.075),0.,1.);}`
 })
 function pass(source,x,y,final){
  return new T.Mesh(new T.PlaneGeometry(span,span),new T.ShaderMaterial({
   uniforms:{source:{value:source.texture},axis:{value:new T.Vector2(x/span,y/span)},fade:{value:1}},
   transparent:final,depthWrite:false,vertexShader,
   fragmentShader:blur+(final?`
    uniform float fade;
    void main(){
     vec2 s=filterShadow(vec2(1.-vUv.x,vUv.y));
     gl_FragColor=vec4(vec3(.06),fade*dot(s,vec2(.32,.19)));
    }`:`void main(){gl_FragColor=vec4(filterShadow(vUv),0.,1.);}`)
  }))
 }
 const quad=pass(depth,1,0,false),floor=pass(horizontal,0,1,true)
 const screenCam=new T.OrthographicCamera(-40,40,40,-40,.1,3)
 screenCam.position.z=1
 scene.add(floor)
 let last=''
 function update(open){
  floor.visible=open<.55
  if(!floor.visible)return
  floor.material.uniforms.fade.value=1-T.MathUtils.smoothstep(open,0,.55)
  const key=[...root.quaternion,open,...light.position].join(',')
  if(last===key)return
  const z=new T.Box3().setFromObject(root,true).min.z
  const offset=1.85/light.position.z
  floor.position.set(-light.position.x*offset,-light.position.y*offset,z-.1)
  camera.position.set(0,0,z-1)
  camera.lookAt(0,0,z)
  const oldTarget=renderer.getRenderTarget(),oldMaterial=scene.overrideMaterial
  floor.visible=false
  try{
   scene.overrideMaterial=height
   renderer.setRenderTarget(depth)
   renderer.render(scene,camera)
   renderer.setRenderTarget(horizontal)
   renderer.render(quad,screenCam)
   last=key
  }finally{
   scene.overrideMaterial=oldMaterial
   renderer.setRenderTarget(oldTarget)
   floor.visible=true
  }
 }
 return {update,floor,dispose(){
  floor.removeFromParent()
  for(const obj of [quad,floor]){obj.geometry.dispose();obj.material.dispose()}
  height.dispose();horizontal.dispose();depth.dispose()
 }}
}
