import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,mesh,tube,texture,ring} from './origin/shapes'
import {seedRandom} from './pine'
export {T,group,mesh,tube,texture,ring}
export const R=seedRandom(72137),PI=Math.PI,Q=2*PI, V=(...p)=>new T.Vector3(...p),clip=(a,b,c)=>Math.max(b,Math.min(c,a)),mix=(a,b,t)=>a+(b-a)*t;
const mats=new Map(),geos=new Map()
export function mat(color,metalness=.04,roughness=.63){if(color.isMaterial)return color;const k=[color,metalness,roughness].join();if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,metalness,roughness}));return mats.get(k)}
export const lit=c=>new T.MeshBasicMaterial({color:c}),gold=mat(0xfbc15c,.56,.25),brass=mat(0xbb7029,.48,.36),cream=mat(0xfff1cf),ruby=mat(0xb51122),pine=mat(0x07553b),warm=lit(0xffefb0),snow=mat(0xfaf6f2),eye=mat(0x221522,.15,.18)
const sphere=new T.SphereGeometry(1,24,16),dot=new T.SphereGeometry(1,8,6),cube=new T.BoxGeometry()
export function ball(g,c,x,y,z,a,b=a,d=a){const m=mesh(g,a<.031?dot:sphere,mat(c),x,y,z);m.scale.set(a,b,d);return m}
export function box(g,c,x,y,z,a,b,d,bevel=0){let geo=cube;if(bevel){const k=[a,b,d,bevel].join();if(!geos.has(k))geos.set(k,new RoundedBoxGeometry(a,b,d,2,bevel));geo=geos.get(k)}
const m=mesh(g,geo,mat(c),x,y,z);if(!bevel)m.scale.set(a,b,d);return m}
export function cyl(g,c,x,y,z,r,h,r2=r,n=28){const k=[r,h,r2,n].join();if(!geos.has(k))geos.set(k,new T.CylinderGeometry(r,r2,h,n));return mesh(g,geos.get(k),mat(c),x,y,z)}
const grad=texture(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);for(let [s,b]of [[0,1],[.12,.72],[.36,.29],[.68,.067],[1,0]])a.addColorStop(s,'rgba(255,255,255,'+b+')');c.fillStyle=a;c.fillRect(0,0,128,128)})
const glows=new Map()
export function halo(g,x,y,z,size,color=0xffad43,opacity=.7){let key=[color,opacity].join();if(!glows.has(key))glows.set(key,new T.SpriteMaterial({map:grad,color,transparent:true,depthWrite:false,opacity,blending:T.AdditiveBlending}));let s=new T.Sprite(glows.get(key));s.scale.setScalar(size);s.position.set(x,y,z);g.add(s);return s}
export function shadow(g,x,y,z,a,d,alpha=.92){let m=mesh(g,new T.PlaneGeometry(a,d),new T.MeshBasicMaterial({map:grad,color:0x130815,transparent:true,depthWrite:false,opacity:alpha}),x,y,z);m.rotation.x=-PI/2;return m}
export function point(g,x,y,z,col,power,length){let p=new T.PointLight(col,power,length,1.65);p.position.set(x,y,z);g.add(p);return p}
export function batch(obj){
 obj.updateWorldMatrix(true,true);let inv=obj.matrixWorld.clone().invert(),sets=new Map()
 obj.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent){let k=o.geometry.uuid+o.material.uuid;if(!sets.has(k))sets.set(k,[]);sets.get(k).push(o)}})
 for(let list of sets.values())if(list.length>1){let a=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);list.forEach((o,j)=>{a.setMatrixAt(j,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()});obj.add(a)}
}
export function star(g,x,y,z,r,c=warm){
 const a=new T.Shape()
 for(let i=0;i<10;i++){let rad=i%2?.44:1;a[i?'lineTo':'moveTo'](Math.sin(i*PI/5)*rad,Math.cos(i*PI/5)*rad)}
 a.closePath()
 let geo=new T.ExtrudeGeometry(a,{depth:.13,bevelThickness:.09,bevelSize:.049,bevelSegments:2})
 const m=mesh(g,geo,c,x,y,z);m.scale.setScalar(r);return m
}
export function fabric(color,kind='plaid'){
 const m=mat(color).clone()
 m.map=texture(512,512,(c,w,h)=>{
 c.fillStyle='#fff';c.fillRect(0,0,w,h);
 for(let a=0;a<2;a++){
 if(kind==='plaid'){c.fillStyle='#2711245a';c.fillRect(0,32,w,144);c.fillRect(0,230,w,21);c.fillRect(0,260,w,10);c.fillStyle='#fff6bb9e';for(let y of [68,77,384,404])c.fillRect(0,y,w,6)}
 else if(kind==='stars'){
 c.fillStyle='#31122472';for(let n=0;n<8;n++){for(let j=0;j<8;j++){let x=n*64+j%2*32,y=j*64;c.beginPath();c.arc(x,y,(n+j)%2?6:11,0,Q);c.fill()}}}
 c.translate(w,0);c.rotate(PI/2)}
 for(let i=0;i<512;i+=3){c.fillStyle='#12061220';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}
 });m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(3,3);m.map.anisotropy=4;return m
}
export function garland(g,path,dense=8){
 let curve=new T.CatmullRomCurve3(path.map(p=>V(...p))),n=Math.ceil(curve.getLength()*dense);
 tube(g,path,.065,pine);
 for(let i=0;i<=n;i++){
 let p=curve.getPointAt(i/n),a=R()*Q;
 for(let s of [-1,1]){let m=ball(g,i%3?0x0e5334:0x1a6945,p.x+.09*s,p.y+.05*Math.cos(a)*s,p.z+.037,.08,.19,.092);m.rotation.z=a+s*.79}
 let b=i%5===2;ball(g,b?gold:i%3?warm:ruby,p.x,p.y-.094,p.z+.136,b?.107:.054);
 if(i%6===1)halo(g,p.x,p.y-.098,p.z+.184,.82,0xff9937,.72)
 }}
export function lights(g){const sun=new T.DirectionalLight(0xffe6c1,1.86),moon=new T.DirectionalLight(0xb2ceff,1.87);sun.position.set(4,10,6);moon.position.set(-6,9,-7);g.add(sun,moon,new T.HemisphereLight(0xfff0eb,0x917995,1.25))}
