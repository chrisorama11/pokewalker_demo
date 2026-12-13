import * as T from 'three'

// Both pieces of the front moulding share a continuous normal at the join.
// Evaluate it per fragment so the large triangles around the cutouts stay smooth.
export function moulding(){
 const seated={value:1}
 const material=new T.MeshStandardMaterial({roughness:.33})
 material.userData.seated=seated
 material.onBeforeCompile=s=>{
  s.uniforms.seated=seated
  s.vertexShader='varying vec3 casing;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   casing=position;
  `)
  s.fragmentShader=`
   varying vec3 casing;
   uniform mat3 normalMatrix;
   uniform float seated;
   float socketDistance(vec2 p){
    float side=length(vec2(abs(p.x)-10.8,p.y+13.05))-2.72;
    return min(side,length(p-vec2(0.,-14.6))-3.48);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float radius=length(casing.xy);
   float aa=max(.008,fwidth(casing.y)*.55);
   vec3 band=vec3(.004,.004,.006);
   vec3 paint=mix(vec3(.87,.86,.82),band,smoothstep(-.95-aa,-.95+aa,casing.y));
   paint=mix(paint,vec3(.79,.012,.022),smoothstep(2.05-aa,2.05+aa,casing.y));
   // Only inward-facing surfaces are unpainted. Depth alone also
   // selects the outside shoulder where the shell curves toward the seam.
   vec3 facet=cross(dFdx(casing),dFdy(casing));
   float sidewall=step(dot(facet,casing),0.);
   paint=mix(paint,vec3(.78,.77,.74),sidewall);
   float occlusion=.78+.22*smoothstep(.05,.47,casing.z);
   if(casing.z<.02)occlusion=.55;
   if(casing.z>0.&&casing.z<2.4&&casing.y>22.5){
    float irBox=max(abs(casing.x)-5.1,abs(casing.z-1.11)-.79);
    paint=mix(paint,vec3(.026,.004,.009),1.-smoothstep(-.045,.045,irBox));
   }
   if(casing.z>5.6){
    float gap=max(0.,socketDistance(casing.xy)-.17);
    float castGap=max(0.,socketDistance(casing.xy+vec2(-.19,.30)));
    occlusion*=(1.-.56*exp(-gap*6.))*(1.-seated*.34*exp(-castGap*1.85));
    vec2 q=abs(casing.xy-vec2(0.,2.35))-vec2(13.25,9.05);
    float edge=max(0.,length(max(q,0.))-1.25);
    occlusion*=1.-.40*exp(-edge*3.5);
   }
   // Small variation in mould finish, attenuated at distance.
   vec2 grainUV=casing.xy*13.;
   float grain=fract(52.982*fract(dot(floor(grainUV),vec2(.06711,.00584))))-.5;
   float detail=1.-smoothstep(.6,1.7,length(fwidth(grainUV)));
   diffuseColor.rgb=paint*occlusion*(1.+grain*.038*detail);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor+=.08*sidewall+.06*grain*detail;
  `).replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   if(casing.z>5.16){
    float slope=.008*radius+.19*smoothstep(15.,20.,radius);
    vec3 crown=normalize(normalMatrix*vec3(casing.xy*slope/max(.001,radius),1.));
    normal=normalize(mix(crown,normal,smoothstep(20.02,21.45,radius)));
   }
  `)
 }
 return material
}

function rounded(w,h,r){
 const shape=new T.Shape()
 shape.moveTo(-w+r,-h).lineTo(w-r,-h).quadraticCurveTo(w,-h,w,-h+r)
 shape.lineTo(w,h-r).quadraticCurveTo(w,h,w-r,h)
 shape.lineTo(-w+r,h).quadraticCurveTo(-w,h,-w,h-r)
 shape.lineTo(-w,-h+r).quadraticCurveTo(-w,-h,-w+r,-h)
 return shape
}

export function display(front,mesh,texture){
 const lip=rounded(14.52,10.34,1.78)
 lip.holes.push(rounded(13.19,9.15,.94))
 const frame=new T.ExtrudeGeometry(lip,{depth:.52,bevelSize:.14,bevelThickness:.14,bevelSegments:4})
 mesh(front,frame,new T.MeshStandardMaterial({color:0x141416,roughness:.27}),0,2.35,5.57).name='Window lip'
 const gasket=rounded(13.38,9.32,1.04)
 gasket.holes.push(rounded(12.94,8.92,.75))
 mesh(front,new T.ShapeGeometry(gasket),new T.MeshStandardMaterial({color:0x514e49,roughness:.55}),0,2.35,5.89).name='LCD gasket'
 const glass=new T.MeshBasicMaterial({map:texture,toneMapped:false})
 glass.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 glassNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   glassNormal=normalMatrix*normal;
  `)
  s.fragmentShader='varying vec3 glassNormal;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 n=normalize(glassNormal);
   float tilt=vMapUv.y-.31*vMapUv.x+n.y*.89+n.x*.54;
   float sky=smoothstep(.24,1.24,tilt);
   float softbox=smoothstep(.69,.76,tilt)*(1.-smoothstep(.78,1.14,tilt));
   vec2 grid=(vMapUv*vec2(104.,72.)-4.);
   vec2 pixelWidth=fwidth(grid);
   float resolve=1.-smoothstep(.15,.49,max(pixelWidth.x,pixelWidth.y));
   vec2 cell=abs(fract(grid)-.5);
   float lines=smoothstep(.37,.5,max(cell.x,cell.y));
   float matrix=step(0.,min(grid.x,grid.y))*step(0.,min(96.-grid.x,64.-grid.y));
   diffuseColor.rgb*=1.-.083*matrix*resolve*lines;
   float grazing=pow(1.-abs(n.z),3.);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.78+.22*abs(n.z)),vec3(.94,.97,1.),.05*sky+.052*softbox+.28*grazing);
  `)
 }
 return mesh(front,new T.ShapeGeometry(rounded(13.2,9.17,1.02)),glass,0,2.35,5.84)
}

// A screen-space mask keeps the housing, wires and their hidden surfaces
// together during the cutaway. Shared materials on the circuit board stay solid.
export function cutaway(groups){
 const amount={value:1},copies=new Map()
 for(const group of groups)group.traverse(o=>{
  if(!o.isMesh)return
  if(!copies.has(o.material)){
   const copy=o.material.clone()
   copy.onBeforeCompile=s=>{
    s.uniforms.partCoverage=amount
    s.fragmentShader='uniform float partCoverage;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(partCoverage<1.){
      float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
      if(threshold>=partCoverage)discard;
     }
    `)
   }
   copies.set(o.material,copy)
  }
  o.material=copies.get(o.material)
 })
 return value=>{
  amount.value=value
  for(const group of groups)group.visible=value>0
 }
}
