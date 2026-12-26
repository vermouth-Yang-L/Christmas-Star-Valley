import {T,V,group,ball,box,ring,halo,star,mat,lit,brass,cream,ruby,gold,clip,mix,PI,Q,warm} from './kit'
import {team,bake} from './team'
const {sin,cos,hypot}=Math
export function mail(scene,fx,notify){
 const root=group(scene),sledge=team();sledge.root.scale.setScalar(.46);root.add(sledge.root)
 const paths=Array.from({length:4},(_,k)=>new T.CatmullRomCurve3(Array.from({length:72},(_,i)=>{
 let a=i*Q/72
 if(k===0)return V(sin(a)*9,9.4+4.4*sin(2*a),9*cos(a))
 if(k===1)return V(sin(a)*28,11-3*cos(3*a),25*cos(a)-2)
 if(k===2)return V(23*sin(a),10.4+1.7*sin(2*a),11*sin(2*a)-9)
 return V(20*cos(a),19+4*sin(3*a),26*sin(a))
 }),true))
 let slots=[],drops=[],course=0,u=0,speed=1,last=-1,score=0
 const parcel=group()
 box(parcel,ruby,0,0,0,.54,.5,.54,.025);box(parcel,gold,0,0,0,.11,.51,.552);box(parcel,gold,0,0,0,.552,.508,.11)
 for(let s of [-1,1]){const bow=ring(parcel,.087,.021,gold,s*.083,.306,0);bow.scale.y=.61;bow.rotation.z=s*.55}
 bake(parcel)
 for(let i=0;i<8;i++){
 const obj=group(root)
 const rim=ring(obj,1.73,.053,warm,0,0,0)
 ring(obj,1.86,.018,gold,0,0,0);star(obj,0,1.766,0,.207)
 for(let n=0;n<8;n++)halo(obj,1.74*cos(n*Q/8),1.74*sin(n*Q/8),0,1.33,0xffbf43)
 slots.push(obj)
 }
 function reset(k){
 u=0;course=k;score=0;last=-1;root.visible=true
 for(let d of drops)d.obj.removeFromParent();drops=[]
 slots.forEach((o,i)=>{let v=(i+.74)/8,c=paths[k];o.position.copy(c.getPointAt(v));o.position.y+=.57;o.quaternion.setFromUnitVectors(V(0,0,1),c.getTangentAt(v));o.visible=true})
 }
 function deliver(t){
 let target=slots.findIndex(o=>o.visible)
 if(target<0)return
 let diff=(target+.74)/8-u
 if(diff>.048){notify('再靠近一点，金环亮起时按 G');return}
 if(last===target)return
 last=target;score++
 const obj=parcel.clone();obj.position.copy(sledge.root.position);root.add(obj)
 drops.push({obj,t,from:obj.position.clone(),goal:V(slots[target].position.x,.39,slots[target].position.z)})
 fx.burstAt(t,slots[target].position,0xffd272,.58)
 if(score===8){fx.spectacle(t);notify('八份礼物全部送达！')}
 }
 return {root,reset,deliver,update(t,dt,cam,yaw,pitch,fast){
 const c=paths[course];speed=mix(speed,fast?1.86:1,dt*4);u+=dt*speed/34
 if(u>=1){const n=score;reset(course);notify('本圈投递 '+n+' / 8　·　新一圈开始')}
 const here=c.getPointAt(u),dir=c.getTangentAt(u),a=Math.atan2(-dir.x,-dir.z)
 sledge.root.position.copy(here)
 sledge.root.rotation.set(Math.asin(dir.y),a,-.089*sin(u*Q*2),'YXZ');sledge.update(t,dt,14*speed,0,1)
 let next=-1
 slots.forEach((o,i)=>{let delta=(i+.74)/8-u
 o.visible=delta>-.008
 if(o.visible&&next<0)next=i
 o.rotation.z+=dt*.56;o.scale.setScalar(delta<.048&&delta>-.008?1.09+.055*sin(t*12):1)
 })
 drops=drops.filter(d=>{
 const k=clip((t-d.t)/1.41,0,1);d.obj.position.lerpVectors(d.from,d.goal,k);d.obj.position.y=mix(d.from.y,d.goal.y,k*k)
 d.obj.rotation.y=k*Q*2
 if(t-d.t>6){d.obj.removeFromParent();return false}return true})
 const b=a-yaw
 cam.position.copy(here).add(V(5.5*sin(b),2.3+pitch*4,5.5*cos(b)));cam.lookAt(here.clone().addScaledVector(dir,1.6))
 return '已投递 '+score+' / 8　'+(next<0?'准备下一圈':last===next?'送达！':(next+.74)/8-u<.048?'按 G 投礼物':'靠近金环')
 }}
}
