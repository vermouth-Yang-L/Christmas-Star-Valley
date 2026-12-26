import {T,V,PI,Q,group,ball,box,cyl,mesh,ring,mat,lit,brass,gold,warm,ruby,cream,halo,star,clip,mix} from './kit'
import {ground} from './snowland'
import {bake} from './team'
const {sin,cos,atan2,hypot}=Math
export function ferris({scene,land}){
 const yaw=.27,x=-51.2+1.568*sin(yaw),z=28.8+1.568*cos(yaw),base=4.62,deck=[]
 const local=(u,v)=>({x:x+cos(yaw)*u+sin(yaw)*v,z:z+cos(yaw)*v-sin(yaw)*u})
 const station=group(scene,x,0,z);station.rotation.y=yaw
 const wood=mat(0x773939),blue=mat(0x0a334d),edge=mat(0xffc966,.43,.26)
 function board(u,h,v,w,d,length,tilt=0,c=wood){
 const a=local(u,v);deck.push([a.x,h,a.z,w,d,length,yaw,tilt])
 box(station,c,u,h,v,w,d,length).rotation.x=tilt
 }
 board(0,base-.17,1.83,7.6,.34,5.52)
 const foot=local(0,18),landing=ground(foot.x,foot.z)-.18,rise=base-landing,angle=atan2(rise,13.5),length=hypot(13.5,rise)
 board(0,(base+landing)*.5-.17,11.25,4.6,.34,length,angle)
 for(let s of [-1,1]){
 for(let j=0;j<4;j++){
 let d=4.5+j*4.5,h=base-rise*j/3
 cyl(station,blue,s*2.24,h-1.8,d,.098,5.9,.118);ball(station,warm,s*2.24,h+1.21,d,.167);halo(station,s*2.24,h+1.21,d,2.2,0xff9834)
 }
 board(s*2.25,(base+landing)*.5+.44,11.25,.101,1,length,angle,blue)
 box(station,gold,s*2.25,(base+landing)*.5+.985,11.25,.143,.134,length).rotation.x=angle
 for(let k=0;k<24;k++){
 let f=k/24;ball(station,k%3?warm:ruby,s*2.25,base+.93-rise*f,4.5+13.5*f,.069)
 }
 cyl(station,blue,s*3.42,base*.5,2,.194,base+1.77,.262)
 cyl(station,blue,s*1.98,base+1.56,3.68,.111,3.38,.144)
 star(station,s*1.98,base+3.5,3.68,.49,warm);halo(station,s*1.98,base+3.5,3.76,3)
 }
 for(let k=0;k<23;k++)box(station,brass,0,base-rise*k/23+.012,4.5+13.5*k/23,4.36,.027,.04).rotation.x=angle
 bake(station)
 const car=group(),r=1.024
 cyl(car,blue,0,-2.258,0,r,.153,r*.842,12);cyl(car,wood,0,-2.169,0,.97,.042,.97,12)
 for(let s of [-1,1]){
 box(car,ruby,s*.596,-1.897,0,.542,.348,1.29,.056)
 box(car,blue,s*.85,-1.618,0,.139,.817,1.15,.038)
 }
 for(let j=0;j<12;j++){
 let u=j*Q/12
 if(j%2)cyl(car,edge,r*.956*sin(u),-1.255,r*.956*cos(u),.034,1.754,.039,8)
 ball(car,warm,1.024*sin(u),-.412,1.024*cos(u),.065)
 }
 for(let h of [-2.231,-1.478,-1.37,-.449])ring(car,1.004,.041,edge,0,h,0).rotation.x=PI/2
 cyl(car,ruby,0,-.252,0,.163,.366,1.13,12);cyl(car,edge,0,-.045,0,.118,.135,.214,8)
 star(car,0,-1.817,.992,.22,warm)
 bake(car)
 land.axis.visible=false
 const fleet=group(scene,x,23.75,z);fleet.rotation.y=yaw
 const parts=car.children.filter(m=>m.isMesh).map(m=>{const a=new T.InstancedMesh(m.geometry,m.material,18);a.frustumCulled=false;fleet.add(a);return a})
 const matrix=new T.Matrix4(),gap=Q/18,radius=16.864
 let phase=0,chosen=0,origin=0,state='',clock=0,finish=0,progress=0,initial=0
 const spot=local(0,2.87),start=local(0,18.9),seat=V()
 function boardNow(){
 const n=Math.round((phase+PI/2)/gap)
 chosen=((18-n%18)%18);origin=n*gap-PI/2;initial=phase;clock=0;progress=0;state='boarding'
 }
 const smooth=a=>a*a*(3-2*a)
 function tick(dt){
 if(!state)phase+=dt*.081
 else{
 clock+=dt
 if(state==='boarding'){
 phase=mix(initial,origin,smooth(clip(clock/1.12,0,1)))
 if(clock>=1.13){state='ride';clock=0}
 }else if(state==='ride'){
 progress=clip(clock/35,0,1)
 phase=origin+Q*(progress-sin(Q*progress)*.086)
 if(progress===1){state='arrived';clock=0}
 }else if(state==='leave'){
 phase=mix(initial,finish,smooth(clip(clock/3,0,1)))
 if(clock>=3)state='arrived'
 }}
 for(let i=0;i<18;i++){
 const a=phase+i*gap,u=radius*cos(a),v=radius*sin(a)
 matrix.makeTranslation(u,v,0)
 for(let m of parts)m.setMatrixAt(i,matrix)
 if(i===chosen)seat.set(x+u*cos(yaw),23.75+v-2.148,z-u*sin(yaw))
 }
 for(let m of parts)m.instanceMatrix.needsUpdate=true
 }
 return {deck,spot,start,seat,yaw,base,boardNow,tick,get phase(){return phase},get state(){return state},get progress(){return progress},leave(){
 if(state==='ride'){initial=phase;finish=progress>.5?origin+Q:origin;clock=0;state='leave'}
 else if(state==='boarding')state='arrived'
 },off(){state=''}}
}
