import {T,V,PI,Q,clip,group,mesh,box,mat,cyl,ball,star,texture,halo,brass,gold,warm,cream,ruby,pine,ring,tube,garland} from './kit'
import {X,Z,H,D,points,castleFloor} from './district'
import {ground} from './snowland'
import {bake} from './team'
import {hall} from './hall'
import {names} from './cast'
const {sin,cos,abs,hypot}=Math
const oak=mat(0x672534),green=mat(0x0d3742),red=mat(0xa40e29)
function board(parent,x,y,z,caption,w=3.5,a=0){
 let u=group(parent,x,y,z);u.rotation.y=a
 let sign=texture(768,176,c=>{
 c.fillStyle='#0d3040';c.fillRect(0,0,768,176);c.lineWidth=5;c.strokeStyle='#eac080';c.strokeRect(8,8,752,160)
 c.fillStyle='#ffedbf';c.font='bold 77px Microsoft YaHei';c.textAlign='center';c.fillText(caption,384,114,720)
 })
 const h=w*176/768
 box(u,brass,0,0,0,w+.07,h+.08,.099,.046)
 mesh(u,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:sign}),0,0,.053)
 box(u,cream,0,h*.5+.052,0,w+.09,.091,.153,.042)
 return u
}
export function promenade(world,low){
 const {scene}=world,inn=hall(low),inside=inn.root
 inside.position.set(0,H,D);scene.add(inside)
 const gifts=inn.gifts.map((gift,i)=>({kind:'gift',gift,id:i,name:names[i],x:gift.x,z:gift.z+D,tx:gift.x*.94,tz:gift.z+D+2.55}))
 world.barriers=[[0,-2.3,3.51],[-5.25,1.6,.84],[-6.91,-.26,1.65],...inn.gifts.map(o=>[o.x,o.z,.98])]
 for(let a of [-1.93,-1.36,-.83,.83,1.36,1.93])world.barriers.push([7.86*sin(a),-2.3-7.86*cos(a),.61])
 let floor=group(scene),leaves=[]
 for(let s of [-1,1]){
 box(floor,green,2.5*s,H+2.78,21.37,.16,5.62,2.74)
 box(floor,gold,2.47*s,H+2.78,22.79,.18,5.64,.23)
 const u=group(scene,s*2.39,H,22.77);leaves.push(u)
 box(u,oak,-s*1.195,2.68,0,2.39,5.36,.14,.054)
 for(let x of [.12,2.26])box(u,gold,-s*x,2.71,.098,.076,5.29,.057)
 for(let y of [.14,1.6,5.21])box(u,brass,-s*1.19,y,.095,2.27,.094,.049)
 ring(u,.77,.129,pine,-s*1.18,3.33,.14);star(u,-s*1.18,3.33,.14,.42,gold);ball(u,gold,-s*2.09,1.39,.163,.097)
 bake(u)
 for(let z=31;z<61;z+=6){
 const g=group(floor,8.65*s,1.32,z+3);g.rotation.y=PI/2
 garland(g,[[-3,1.84,0],[0,1.13,0],[3,1.84,0]],5)
 }
 for(let z of [30.8,44,57,64]){cyl(floor,brass,s*8.83,2.51,z,.105,2.36);ball(floor,warm,s*8.83,3.84,z,.257);halo(floor,s*8.83,3.84,z,3.08,0xffab55)}
 }
 box(floor,oak,0,H+5.65,21.29,5,.18,2.83)
 box(floor,ruby,0,H+.047,21.12,4.81,.052,2.83)
 for(let [a,b] of [[22.4,30.6],[30.6,64],[64,73]]){
 let h=castleFloor(0,a),dh=castleFloor(0,b)-h,d=hypot(b-a,dh),pitch=-Math.atan2(dh,b-a)
 if(a===64)box(floor,oak,0,h+dh*.5-.156,(a+b)/2,18.4,.31,d).rotation.x=pitch
 for(let [x,c,w] of [[0,red,4.8],[-2.24,gold,.064],[2.24,gold,.064]]){
 box(floor,c,x,h+dh*.5+(x?.083:.069),(a+b)/2,w,.03,d+.043).rotation.x=pitch
 }}
 // A lit walk between the start, station and drawbridge.
 const post=(x,z,h=1)=>{
 const y=ground(x,z)
 cyl(floor,green,x,y+h*.6,z,.071,1.2*h,.102,8)
 cyl(floor,brass,x,y+.19,z,.134,.41,.223,8)
 ball(floor,warm,x,y+h*1.22,z,.154,.202,.154);halo(floor,x,y+h*1.22,z,2.1,0xffba51,.72)
 }
 for(let [x,z,u,v] of [[-3,156,-39,119],[0,80,-23,95],[-44,75,-46,53]]){
 const d=hypot(x-u,z-v)
 for(let i=3;i<d;i+=6.2)for(let s of [-1,1]){
 const a=x+(u-x)*i/d+s*(v-z)*3.37/d,b=z+(v-z)*i/d-s*(u-x)*3.37/d
 if(hypot(a+6,b-159)>6&&hypot(a+10,b-145)>2.4)post(a,b,.81)
 }}
 for(let [x,z,a] of [[-5.1,148,.31],[-6,85,.32]]){
 let y=ground(x,z)
 cyl(floor,oak,x,y+1.66,z,.111,3.35)
 board(scene,x,y+2.47,z,'↑  星河城堡',3.74,a);board(scene,x,y+1.46,z,'←  极光乐园',3.74,a)
 star(floor,x,y+3.39,z,.411,warm);halo(floor,x,y+3.39,z,2.64)
 }
 for(let s of [-1,1]){
 const x=X+4.01*s,z=Z+18.7
 cyl(floor,green,x,2.22,z,.155,4.56,.208);ball(floor,warm,x,4.65,z,.222);halo(floor,x,4.65,z,3)
 for(let k=0;k<8;k++)cyl(floor,k%2?cream:ruby,x,.41+.3*k,z,.194,.305)
 }
 tube(floor,[[-4,4.56],[-2.4,5.1],[0,5.39],[2.4,5.1],[4,4.56]].map(([x,y])=>[X+x,y,Z+18.7]),.12,gold)
 board(scene,X,4.71,Z+18.7,'极 光 乐 园',5.43);star(floor,X,5.82,Z+18.7,.55,warm);halo(floor,X,5.82,Z+18.7,3)
 const placards=group(scene)
 for(let [x,z,title] of [[-2.5,15.4,'极地列车'],[-4.98,-22,'雪地挑战'],[.1,-17.64,'六大秘术'],[8.7,7.67,'星光相册'],[8.6,13.4,'星空邮差']]){
 board(placards,X+x,2.34,Z+z,title,2.36);cyl(placards,brass,X+x,1.17,Z+z,.061,2.39)
 }
 bake(floor)
 const lights=[];inside.traverse(o=>{if(o.isPointLight)lights.push(o)})
 let wish=-100,spin=0
 return {inn,inside,gifts,placards,bless(t){wish=t;spin+=.35},update(t,cam,player){
 let d=hypot(player.x,player.z-22.72)
 let k=clip((9-d)*.235,0,1);leaves.forEach((m,i)=>m.rotation.y=(i?1:-1)*-k*1.55)
 inside.visible=hypot(cam.position.x,cam.position.z-10)<56
 if(inside.visible){
 inn.update(t,t-wish,spin)
 for(let {gift:g,x,z} of gifts)g.update(t,Math.atan2(cam.position.x-x,cam.position.z-z))
 }
 }}
}
