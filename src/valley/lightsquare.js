import {T,V,Q,PI,group,mesh,mat,lit,cream,gold,brass,warm,eye,box,ball,cyl,ring,tube,halo,star,texture,clip,shadow} from './kit'
import {woods,sky,flurry,worldTime} from './snowland'
import {lightTree} from './evergreen'
import {bake,team} from './team'
import {kingdom} from './origin/alpine'
import {traveler} from './traveler'
import {seedRandom} from './pine'
const {sin,cos}=Math
const red=mat(0xa80723,.32,.3),brown=mat(0x502331)
function trainDetails(train){
 const wheels=[],iron=mat(0x242036,.22,.3),ruby=mat(0x8c1826,.21,.28)
 train.cars.forEach(({mesh:m},n)=>{
 const g=group(m)
 for(let s of [-1,1]){
 const x=s*.397
 for(let z of n?[-.68,.68]:[-.825,-.39,.09,.58,.904]){
 let wheel=group(m,x,.19,z),r=n?.18:z>.35?.147:.218
 cyl(g,iron,x,.19,z,r,.09,r,20).rotation.z=PI/2
 ring(g,r*.84,.017,brass,s*.452,.19,z).rotation.y=PI/2
 for(let i=0;i<4;i++)box(wheel,ruby,s*.061,0,0,.024,.029,r*1.59).rotation.x=i*PI/4
 ball(wheel,gold,s*.074,0,0,.034,.047,.047)
 bake(wheel);wheels.push(wheel)
 }
 if(n!==1)for(let z of n?[-.54,0,.54]:[-.68]){
 for(let f of [-1,1])box(g,brass,s*.45,n?.82:.96,z+f*(n?.17:.212),.036,.367,.025)
 box(g,brass,s*.45,n?.82:.96,z,.037,.352,.017)
 }
 for(let i=0;i<13;i++)ball(g,i%2?warm:gold,s*.453,n===1?.604:n?1.115:1.268,n?i*.15-.9:i*.056-1.02,.025)
 if(n===1){
 box(g,ruby,0,.49,-.15,.687,.234,.57,.04)
 box(g,red,0,.726,-.424,.708,.483,.113,.063)
 for(let z of [-.915,.915])box(g,brass,0,.779,z,.86,.045,.132)
 box(g,gold,s*.404,.621,0,.089,.027,1.92)
 }else if(n){
 box(g,cream,0,1.23,0,.944,.083,1.986,.038)
 for(let z of [-.28,.28])star(g,s*.437,.741,z,.081,gold).rotation.y=s*PI/2
 }else{
 box(g,cream,0,1.408,-.679,1.01,.092,.86,.04)
 box(g,brass,x,.413,.34,.045,.04,1.34)
 ball(g,ruby,s*.304,.36,1.168,.088,.088,.044)
 }}
 if(!n){ring(g,.283,.029,brass,0,.74,1.036);star(g,0,.645,1.055,.097,gold);halo(g,0,.864,1.136,1.37,0xffc064,.84)}
 bake(g);g.traverse(o=>o.userData.interactive='train')
 })
 let prev=train.getAngle()
 return ()=>{let a=train.getAngle();for(let w of wheels)w.rotation.x+=(a-prev)*69;prev=a}
}
export function square(scene,world,tex,train){
 const roll=trainDetails(train)
  const frost=new T.MeshStandardMaterial({color:0x7dadd4,metalness:.33,roughness:.18})
 mesh(scene,new T.CircleGeometry(12.2,120),frost,0,.032,0).rotation.x=-PI/2
 cyl(scene,mat(0x285071,.32,.49),0,.049,0,4.32,.174,4.39,72)
 for(let r of [4.24,4.41,11.88,12.02])ring(scene,r,.026,gold,0,r<4.4?.127:.046,0).rotation.x=PI/2
 const g=group(scene),icicle=lit(0xbaf1ff)
 for(let i=0;i<72;i++){
 let a=i*Q/72
 if(i%6===0)for(let d of [1,-1]){const b=box(g,icicle,11.38*cos(a),.05,11.38*sin(a),.689,.012,.019);b.rotation.y=-a+.49*d}
 const q=group(g);q.rotation.y=a
 mesh(q,new T.OctahedronGeometry(.118),warm,0,.099,4.43)
 if(i%4===0)halo(scene,4.41*cos(a),.168,4.41*sin(a),1.55,0xffae4a)
 }
 bake(g)
 const tree=lightTree(scene);tree.root.position.set(0,.08,0);tree.root.scale.setScalar(1.497)
 const light=new T.PointLight(0xffeff5,5,13)
 light.position.set(0,5,3);scene.add(light)
  const model=world.carouselHorses[0].mesh
 world.carouselHorses.forEach(({mesh:m},j)=>{
 const u=group(m),coat=j%2?gold:cream
 for(let s of [-1,1]){
 ball(u,coat,s*.086,.704,.435,.048,.118,.055).rotation.z=-s*.32
 ball(u,eye,s*.092,.555,.584,.023)
 for(let f of [-1,1]){
 let l=group(u,s*.128,-.116,f*.245);l.rotation.x=f>0?-.87:.45
 cyl(l,coat,0,-.176,0,.068,.39,.052,8);ball(l,brown,0,-.399,.042,.071,.065,.104)
 }}
 ball(u,coat,0,.49,.531,.127,.139,.219)
 ball(u,brown,0,.427,.706,.107,.088,.089)
 ball(u,red,0,.019,-.57,.114,.121,.343).rotation.x=-.45
 for(let i=0;i<7;i++)ball(u,red,0,.164+.07*i,.117+i*.045,.071,.093,.071)
 ring(u,.163,.023,red,0,.273,.337).rotation.x=PI*.38
 bake(u)
 })
 const rider=traveler(model)
 rider.root.scale.setScalar(.737);rider.root.position.set(0,-.153,-.058);rider.root.rotation.y=PI;rider.root.visible=false
 const pulse=Array.from({length:4},()=>ring(scene,1,.013,icicle,0,.054,0));pulse.forEach(o=>o.rotation.x=PI/2)
 return {tree,model,rider,light,update(t,dt,cam,mode,view){
 roll()
 rider.root.visible=mode==='horse'&&!view;if(rider.root.visible)rider.pose(t,dt,0,1)
 pulse.forEach((m,i)=>{let s=((t*.15+i/4)%1)*7.4+4.55;m.scale.set(s,s,1)})
 }}
}
export function lanterns(scene){
 let stack=[]
 return {launch(message,t){
 let lamp=group(scene,0,1.8,6)
 const shade=texture(768,512,c=>{
 const grad=c.createLinearGradient(0,0,0,512)
 grad.addColorStop(0,'#fb6434');grad.addColorStop(.54,'#fff1ac');grad.addColorStop(1,'#ff852c')
 c.fillStyle=grad;c.fillRect(0,0,768,512)
 c.fillStyle='#9b2719';c.font='bold 43px Microsoft YaHei';c.textAlign='center'
 let words=Array.from(message)
 for(let i=0;i<words.length;i+=10)c.fillText(words.slice(i,i+10).join(''),384,218+Math.floor(i/10)*63)
 })
 let face=new T.MeshBasicMaterial({map:shade})
 box(lamp,face,0,0,0,2.26,1.58,1.036,.14)
 for(let s of [-1,1]){box(lamp,gold,0,.742*s,0,2.25,.06,1.055,.022);ball(lamp,warm,.626*s,-.799,0,.091)}
 halo(lamp,0,0,-.46,7.8,0xff6723,.89)
 stack.push({lamp,t,face,shade})
 },update(t,show){
 stack=stack.filter(o=>{
 o.lamp.visible=show;let age=t-o.t
 o.lamp.position.set(sin(age*.7)*.59,1.95+age*1.08,6-age*.14);o.lamp.rotation.z=.063*sin(age*1.26)
 if(age<34)return true
 o.lamp.removeFromParent();o.face.dispose();o.shade.dispose();return false
 })
 }}
}
