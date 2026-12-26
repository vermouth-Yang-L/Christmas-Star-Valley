import * as C from 'cannon-es'
import {T,clip,ball,mat,shadow} from './kit'
import {ground} from './snowland'
import {X,Z,H,D,objects} from './district'
import {friends} from './winterfriends'
const {sin,cos,abs,hypot,round,max,min}=Math
const step=1/90
export function space({world:land,room=false,seats=[],rig,deck,castle,barriers}){
 const w=new C.World({gravity:new C.Vec3(0,-9.81,0),allowSleep:true})
 w.broadphase=new C.SAPBroadphase(w);w.broadphase.axisIndex=0
 w.solver.iterations=9;w.defaultContactMaterial.friction=.37
 const boots=new C.Material({friction:0,restitution:0}),wall=new C.Material({friction:.47,restitution:0})
 const size=500,id=(x,z)=>round(x)+250+size*(250+round(z)),blocks=new Uint8Array(size*size)
 function occupy(x,z,r){
 for(let j=Math.floor(z-r);j<=z+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)if((i-x)**2+(j-z)**2<=r*r)blocks[id(i,j)]=1
 }
 function solid(x,y,z,shape,yaw=0,pitch=0){
 const b=new C.Body({mass:0,material:wall,position:new C.Vec3(x,y,z),shape})
 b.quaternion.setFromEuler(pitch,yaw,0,'YXZ');w.addBody(b);return b
 }
 function box(x,y,z,a,h,d,yaw=0,pitch=0){return solid(x,y,z,new C.Box(new C.Vec3(a/2,h/2,d/2)),yaw,pitch)}
 function post(x,z,r,h=4){
 solid(x,ground(x,z)+h*.5-.4,z,new C.Cylinder(r,r,h+1,10));occupy(x,z,r+1)
 }
 const snowballs=[]
 if(castle){
 if(castle==='hall'){
 box(0,-.064,0,21,.3,31)
 for(let [x,z,r] of barriers)solid(x,1.66,z,new C.Cylinder(max(.19,r-.377),max(.19,r-.377),3.45,28))
 }else{
 box(0,-.12,21,8,.3,36)
 box(0,.415-.158,8.463,6,.3,2.83,0,Math.atan2(.77,2.7))
 box(0,.65,6.64,6,.3,1.04)
 }
 }else if(room){
 box(0,-.15,0,12,.3,11)
 for(let s of [-1,1]){
 box(5.23*s,2,0,.3,6,11);box(0,2,4.96*s,11,6,.3)
 box(4.72*s,1,-2.43,.96,2,3.88)
 }
 box(0,1.31,-4.18,4.68,3,1.23);box(-3.35,1.6,-2.73,2.04,3.3,2.3)
 box(3.41,.75,-2.84,1.78,1.5,1.92)
 box(2.21,.34,.54,1.31,.72,1.36)
 }else{
 const elevations=Array.from({length:251},(_,i)=>Array.from({length:251},(_,j)=>ground(2*i-250,250-j*2)))
 solid(-250,0,250,new C.Heightfield(elevations,{elementSize:2}),0,-Math.PI/2)
 for(let [x,z,r] of land.obs)if(r<4)post(x,z,r*.45)
 for(let [x,y,z,s,a] of land.homes){
 box(x,y+2.55,z,6*s,6.95*s,5.82*s,a)
 const r=5*s+.98
 for(let i=round(x-r);i<=x+r;i++)for(let j=round(z-r);j<=z+r;j++)
 if(abs((i-x)*cos(a)-(j-z)*sin(a))<3*s+.92&&abs((j-z)*cos(a)+(i-x)*sin(a))<2.94*s+.92)blocks[id(i,j)]=1
 }
 for(let [x,,z] of land.lamps)post(x,z,.204)
 for(let [x,z] of friends)post(x,z,1.13)
 function block(x,z,a,d){
 box(x,6,z,a,19,d)
 for(let i=Math.floor(x-a*.5-.68);i<=x+a*.5+.68;i++)for(let j=Math.floor(z-d*.5-.68);j<=z+d*.5+.68;j++)blocks[id(i,j)]=1
 }
 block(0,-23.2,100,32.4)
 for(let s of [-1,1]){
 block(s*30,10.75,40,36.5)
 block(s*6.16,24.21,7.68,8.7)
 block(s*8.89,29.47,1.2,3)
 block(s*9.18,47.22,.54,34.1)
 block(s*8.18,6.8,.82,23.5)
 }
 // Continuous walkable surfaces from snow apron to bridge, steps and hall.
 function ramp(z1,y1,z2,y2,w){
 const pitch=Math.atan2(y1-y2,z2-z1)
 box(0,(y1+y2)*.5-.148,(z1+z2)*.5,w,.30,hypot(z2-z1,y2-y1)+.062,0,pitch)
 }
 ramp(64,1.39,73,-.02,18.42);ramp(30.6,1.39,64,1.39,18.44)
 ramp(22.4,H+.036,30.6,1.39,16.21);ramp(-6.87,H+.076,22.4,H+.076,20)
 for(let [u,v,r] of land.barriers){
 solid(u,H+1.66,v+D,new C.Cylinder(max(.19,r-.377),max(.19,r-.377),3.45,28));occupy(u,v+D,r+.37)
 }
 // Cover the vertical drop under the bridge sides, including the triangular ends of the ramp.
 for(let side of [-1,1])for(let i=0;i<8;i++)block(side*9,64.75+i,.39,1.05)
 for(let [x,z,r,h] of objects)post(X+x,Z+z,r,h)
 for(let [x,y,z,a,h,d,r,p] of deck)box(x,y,z,a,h,d,r,p)
 for(let [x,z,r] of [[-1.6,156,.37],[-3.12,153,.44],[3.9,158,.38],[-48,53,.43],[39,142,.35]]){
 let b=new C.Body({mass:4,shape:new C.Sphere(r),material:wall,position:new C.Vec3(x,ground(x,z)+r+.01,z),angularDamping:.46,linearDamping:.52})
 w.addBody(b)
 const m=ball(land.scene,mat(0xf7fbff),x,b.position.y,z,r);m.castShadow=true
 const shade=shadow(land.scene,x,ground(x,z)+.042,z,2.7*r,2.7*r,.74)
 snowballs.push({m,b,shade})
 }
 }
 for(let o of seats){box(o.x,o.y+.312,o.z,2.36,.705,.88,o.angle);occupy(o.x,o.z,1.58)}
 const body=new C.Body({mass:75,fixedRotation:true,material:boots,linearDamping:0,allowSleep:false})
 for(let h of [.345,.884,1.446])body.addShape(new C.Sphere(.343),new C.Vec3(0,h,0))
 w.addBody(body)
 let accum=0,on=0,jumpDelay=0,buffer=0,parked=[],safe=body.position.clone()
 const clean=blocks.slice()
 function park(p,a){
 blocks.set(clean)
 for(let d=-1;d<=6;d+=.5)occupy(p.x+sin(a)*d,p.z-cos(a)*d,d>1.5?2.56:1.85)
 for(let b of parked)w.removeBody(b)
 parked=[]
 for(let [dx,dz,width,length] of [[0,.04,1.75,3.43],[-1,-4,.91,2.47],[1,-4,.91,2.47]]){
 parked.push(box(p.x+cos(a)*dx-sin(a)*dz,p.y+.813,p.z+sin(a)*dx+cos(a)*dz,width,1.85,length,-a))
 }}
 function warp(x,z,y=room?0:ground(x,z)){
 body.position.set(x,y+.062,z);body.velocity.setZero();body.aabbNeedsUpdate=true;safe.copy(body.position);accum=on=jumpDelay=buffer=0
 }
 function move(dx,dz,dt){
 accum+=dt
 while(accum>=step){
 let p=body.position,v=body.velocity
 const ice=!room&&hypot((p.x-124)*1.23,p.z-6)<35
 let push=castle?160:on>0?(ice?8:49):9,delta=hypot(dx-v.x,dz-v.z),k=min(1,push*step/max(.0001,delta))
 v.x+=(dx-v.x)*k;v.z+=(dz-v.z)*k
 if(on>0&&buffer>0&&jumpDelay<=0){v.y=5.04;on=buffer=0;jumpDelay=.23}
 w.step(step);accum-=step;on-=step;buffer-=step;jumpDelay-=step
 for(let c of w.contacts){
 if((c.bi===body&&c.ni.y<-.61||c.bj===body&&c.ni.y>.61)&&v.y<1.6){on=.096;safe.copy(p);break}
 }
 if(hypot(p.x,p.z)>232){let r=231.95/hypot(p.x,p.z);p.x*=r;p.z*=r}
 if(p.y< -12||!Number.isFinite(p.y))warp(safe.x,safe.z,safe.y)
 }
 for(let {m,b,shade} of snowballs){
 m.position.copy(b.position);m.quaternion.copy(b.quaternion)
 shade.position.set(b.position.x,ground(b.position.x,b.position.z)+.038,b.position.z)
 }
 return body.position
 }
 // Eight-connected A* with a clearance margin around trunks and doorframes.
 function route(x,z,tx,tz){
 const start=id(x,z),end=id(tx,tz),q=[[start,0]],cost=new Map([[start,0]]),from=new Map()
 let closest=start,best=1e9
 for(let n=0;q.length&&n<30000;n++){
 let a=q.pop()[0],u=a%size-250,v=Math.floor(a/size)-250,d=hypot(u-tx,v-tz)
 if(d<best){best=d;closest=a}
 if(a===end||d<.82)break
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 if(!i&&!j)continue
 let b=a+i+j*size,h=hypot(u+i-tx,v+j-tz),next=cost.get(a)+(i*j?1.414:1)
 if((blocks[b]&&h>1.38&&hypot(u-x,v-z)>1.58)||hypot(u+i,v+j)>231||next>=(cost.get(b)??Infinity))continue
 cost.set(b,next);from.set(b,a)
 let score=next+h*1.11,l=0,r=q.length
 while(l<r){let m=(l+r)>>1;if(q[m][1]>score)l=m+1;else r=m}
 q.splice(l,0,[b,score])
 }}
 const path=[{x:tx,z:tz}]
 for(let a=closest;a!==start;a=from.get(a))path.push({x:a%size-250,z:Math.floor(a/size)-250})
 return path.reverse()
 }
 return {park,warp,move,body,route,jump(){buffer=.18},get grounded(){return on>0}}
}
