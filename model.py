import bpy as b, math as m, os
b.ops.wm.read_factory_settings(use_empty=True)
root=os.path.dirname(os.path.abspath(__file__))
def part(name,bevel=0):
 o=b.context.object;o.name=name
 if bevel:
  mod=o.modifiers.new('Mould radius','BEVEL');mod.width=bevel;mod.segments=6
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def disc(n,r,z,h,x=0,y=0,e=.1):
 b.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=h,location=(x,y,z))
 return part(n,e)
def box(n,w,h,d,x,y,z,e=.08):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 b.context.object.dimensions=w,h,d
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return part(n,e)
def lathe(n,profile):
 verts=[];faces=[];N=192
 for i,(r,z) in enumerate(profile):
  for j in range(N):
   a=j*m.tau/N;verts.append((r*m.cos(a),r*m.sin(a),z))
   if i:
    k=(i-1)*N+j;l=(i-1)*N+(j+1)%N;faces.append((k,l,l+N,k+N))
 mesh=b.data.meshes.new(n);mesh.from_pydata(verts,[],faces);mesh.update()
 for p in mesh.polygons:p.use_smooth=True
 o=b.data.objects.new(n,mesh);b.context.collection.objects.link(o)
import json
for kind,name,*args in json.load(open(root+'/src/parts.json')):
 if name=='Slot':
  angle=args.pop()
  box(name,*args).rotation_euler.z=angle
 else:globals()[kind](name,*args)
b.ops.wm.save_as_mainfile(filepath=root+'/assembly.blend')
b.ops.export_scene.gltf(filepath=root+'/public/assembly.glb',export_apply=True,export_yup=False)
