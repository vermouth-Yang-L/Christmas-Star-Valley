import * as T from 'three'
export const tau=Math.PI*2
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export function group(parent,x=0,y=0,z=0){
  const obj=new T.Group()
  obj.position.set(x,y,z)
  parent?.add(obj)
  return obj
}
export function mesh(parent,geometry,material,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
export const metal=(color,metalness=.54,roughness=.28)=>new T.MeshStandardMaterial({color,metalness,roughness})
export const glow=(color,strength=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(strength)})
export const ring=(obj,r,w,mat,x=0,y=0,z=0)=>mesh(obj,new T.TorusGeometry(r,w,8,128),mat,x,y,z)
export function tube(obj,points,r,mat,closed=false){
  return mesh(obj,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed),Math.max(32,points.length*2),r,6,closed),mat)
}
export function texture(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  return map
}
export function sprite(parent,size,color,x=0,y=0,z=0){
  const map=texture(128,128,c=>{
    const grad=c.createRadialGradient(64,64,0,64,64,64)
    for(const [t,a] of [[0,1],[.14,.61],[.36,.23],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')')
    c.fillStyle=grad;c.fillRect(0,0,128,128)
  })
  const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  s.scale.setScalar(size)
  parent.add(s);s.position.set(x,y,z)
  return s
}
export function dispose(root){
  const assets=new Set()
  root.traverse(obj=>{
    if(obj.geometry)assets.add(obj.geometry)
    if(obj.isInstancedMesh)assets.add(obj)
    for(const mat of [obj.material].flat())if(mat){
      assets.add(mat)
      for(const value of Object.values(mat))if(value?.isTexture)assets.add(value)
    }
  })
  assets.forEach(a=>a.dispose())
  root.removeFromParent()
}
