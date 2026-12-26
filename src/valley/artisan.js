import {T,V,Q,PI,group,mesh,mat,lit,cream,gold,brass,warm,eye,box,ball,cyl,ring,tube,halo,star,texture,clip,shadow,pine,ruby} from './kit'
import {bake} from './team'
const {sin,cos}=Math
function mug(g,x,y,z,r){
 const cup=group(g,x,y,z)
 cup.scale.setScalar(r)
 cyl(cup,ruby,0,0,0,.3,.5,.254)
 ring(cup,.3,.016,gold,0,.25,0).rotation.x=PI/2
 ring(cup,.26,.016,gold,0,-.23,0).rotation.x=PI/2
 ring(cup,.153,.043,ruby,.324,.019,0)
 cyl(cup,0x482131,0,.251,0,.275,.01)
 star(cup,0,0,.294,.144,cream)
 for(let i=0;i<6;i++){
 const a=i*Q/6
 box(cup,cream,.161*cos(a),.274,.146*sin(a),.114,.112,.117,.022).rotation.y=a
 }
 tube(cup,[[-.1,.24,.1],[-.122,.53,.1],[-.17,.64,.1],[-.256,.625,.1],[-.285,.55,.1]],.029,cream)
 for(let i=0;i<5;i++)cyl(cup,ruby,-.1-i*.006,.285+i*.062,.101,.032,.026)
 return cup
}
export function artisan(scene,world,fauna){
 const trims=group(world.carouselRotor)
 for(let i=0;i<16;i++){
 let a=Q*i/16,u=group(trims);u.rotation.y=a
 box(u,ruby,0,2.28,.712,.172,3.66,.069)
 cyl(u,gold,0,2.28,.757,.022,3.66,.022,7)
 for(let h of [1.06,2.36,3.56])star(u,0,h,.771,.123,warm)
 for(let h of [.468,3.86])mesh(u,new T.IcosahedronGeometry(.079),warm,0,h,3.32)
 }
 for(let r of [.81,2.1,3.21,3.35])ring(trims,r,.034,gold,0,.439,0).rotation.x=PI/2
 bake(trims)
 let cafe=group(scene)
 cafe.position.set(17.25,.06,4.14);cafe.rotation.y=-1.16
 world.stalls.forEach((stall,n)=>{
 const u=group(stall)
 const panel=texture(768,160,c=>{
 c.fillStyle=n?'#094238':'#83162a';c.fillRect(0,0,768,160)
 c.strokeStyle='#e6b879';c.lineWidth=6;c.strokeRect(8,8,752,144)
 c.textAlign='center';c.font='bold 83px Microsoft YaHei';c.fillStyle='#ffe9af';c.fillText(n?'姜 饼 甜 点 铺':'热 可 可 小 屋',384,111)
 })
 mesh(u,new T.PlaneGeometry(2.42,.504),new T.MeshBasicMaterial({map:panel}),0,2.588,1.08)
 for(let i=-10;i<=10;i++){
 const x=i*.129,h=1.972-.085*cos(i*.63)
 mesh(u,new T.IcosahedronGeometry(.116,0),pine,x,h,1.06)
 mesh(u,new T.IcosahedronGeometry(.048,1),i%2?warm:ruby,x,h-.052,1.14)
 if(i%5===0)halo(u,x,h,1.16,.937,0xffba44,.74)
 }
 for(let s of [-1,1]){
 star(u,s*1.24,2.61,1.14,.178,warm)
 for(let j=0;j<9;j++)cyl(u,j%2?cream:ruby,1.227*s,1.07+j*.101,.74,.094,.103,.094,8)
 }
 for(let j=-1;j<=1;j++)mug(u,j*.58,1.19,.448,.526)
 for(let i=0;i<13;i++)box(u,mat(i%2?0x97421c:0x8f3d21),.195*(i-6),.542,.784,.182,.987,.03)
 for(let h of [.146,.942])box(u,brass,0,h,.812,2.62,.036,.055)
 for(let i=-3;i<=3;i++)star(u,i*.341,.56,.822,i%2?.087:.114,gold)
 bake(u);u.traverse(o=>o.userData.interactive='market')
 shadow(stall,0,.001,0,6,4)
 })
 for(let [x,z,r] of [[-15.8,-9.2,15],[17.5,-15.5,17],[8.6,13.4,6],[-12.2,8.6,5],[-11.5,-21.8,10],[-7.6,6.4,10]])shadow(scene,x,.042,z,r,r*.89,.78)
 for(let a of [fauna.foxes,fauna.bunnies,fauna.penguins,fauna.reindeer])for(let s of a)shadow(s,0,.051-s.position.y,0,2.65,2.1,.67)
 const treat=group(scene);mug(treat,0,0,0,1);bake(treat);treat.visible=false
 const sparks=Array.from({length:13},()=>star(treat,0,0,0,.04,warm))
 let served=-20
 return {serve(t){served=t},update(cam,t,mode){
 let age=t-served;treat.visible=age<3.5&&mode==='market'
 if(!treat.visible)return
 treat.position.copy(cam.localToWorld(V(0,-.17-Math.max(0,.49-age,age-3)**2*5,-2)))
 treat.quaternion.copy(cam.quaternion);treat.rotateX(.26);treat.rotateY(.25*sin(3*age))
 sparks.forEach((s,i)=>{let a=Q*i/13+age;s.position.set(.671*cos(a),.59*sin(a),0);s.scale.setScalar(.037+.02*sin(t*6+i))})
 }}
}
