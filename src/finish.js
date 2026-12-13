import * as T from 'three'

// Both pieces of the front moulding share a continuous normal at the join.
// Evaluate it per fragment so the large triangles around the cutouts stay smooth.
export function moulding(){
 const seated={value:1}
 const material=new T.MeshStandardMaterial({roughness:.47})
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
   vec3 band=vec3(.006,.006,.008);
   vec3 paint=mix(vec3(.84,.83,.80),band,smoothstep(-.95-aa,-.95+aa,casing.y));
   paint=mix(paint,vec3(.68,.009,.022),smoothstep(2.05-aa,2.05+aa,casing.y));
   float occlusion=1.;
   if(casing.z>5.6){
    float gap=max(0.,socketDistance(casing.xy)-.17);
    float castGap=max(0.,socketDistance(casing.xy+vec2(-.19,.30)));
    occlusion*=(1.-.56*exp(-gap*6.))*(1.-seated*.34*exp(-castGap*1.85));
    vec2 q=abs(casing.xy-vec2(0.,2.35))-vec2(12.8,8.75);
    float edge=max(0.,length(max(q,0.))-1.25);
    occlusion*=1.-.31*exp(-edge*4.);
   }
   diffuseColor.rgb=paint*occlusion;
  `).replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   if(casing.z>5.16){
    float slope=.005*radius+.11*smoothstep(17.,20.,radius);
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
 const lip=rounded(13.94,9.9,1.36)
 lip.holes.push(rounded(13.19,9.15,.94))
 const frame=new T.ExtrudeGeometry(lip,{depth:.45,bevelSize:.11,bevelThickness:.11,bevelSegments:4})
 mesh(front,frame,new T.MeshStandardMaterial({color:0x242427,roughness:.39}),0,2.35,5.57).name='Window lip'
 const glass=new T.MeshBasicMaterial({map:texture,toneMapped:false})
 glass.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 glassNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   glassNormal=normalMatrix*normal;
  `)
  s.fragmentShader='varying vec3 glassNormal;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 n=normalize(glassNormal);
   float sky=smoothstep(.32,1.1,vMapUv.y-.23*vMapUv.x+n.y*.65+n.x*.4);
   float grazing=pow(1.-abs(n.z),3.);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.78+.22*abs(n.z)),vec3(.94,.97,1.),.038*sky+.22*grazing);
  `)
 }
 return mesh(front,new T.ShapeGeometry(rounded(13.2,9.17,1.02)),glass,0,2.35,5.84)
}
