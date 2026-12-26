import {T,V,PI,Q,group,mesh,box,ball,cyl,mat,lit,brass,warm,gold,ring,halo,clip,mix,texture,star} from './kit'
import {route,ground} from './snowland'
import {bake} from './team'
const {sin,cos,abs,sqrt,hypot,max,min}=Math
export const gates=route.map(([x,z,y],i)=>{
 const prev=route[i-1]||[0,160],next=route[i+1]||[42,162],angle=i===0?0:Math.atan2(next[0]-prev[0],prev[1]-next[1])
 return {x,y:y||ground(x,z),z,air:y>0,angle}
})
function gate(scene,primary){
 const g=group(scene),c=lit(primary?0xffb83e:0x73e9ff),color=primary?0xffa637:0x8ffbff,rotate=group(g)
 ring(g,5,.091,c,0,0,0);ring(g,4.89,.043,warm,0,0,0)
 ring(g,5.27,.028,c,0,0,0)
 for(let j=1;j<=5;j++)ring(g,5,.12+j*.132,new T.MeshBasicMaterial({color,transparent:true,opacity:.148/j,depthWrite:false,blending:T.AdditiveBlending}),0,0,0)
 for(let i=0;i<36;i++){
 let a=i*Q/36,x=5.22*sin(a),y=5.22*cos(a)
 let m=mesh(rotate,new T.OctahedronGeometry(i%3?.085:.231),warm,x,y,0)
 m.rotation.z=-a;m.scale.y=1.6
 if(i%3===0)halo(rotate,x,y,0,2.5,color,.98)
 }
 bake(rotate)
 let emblem=star(g,0,5.11,.16,.811,c)
 star(g,0,5.11,.31,.515,warm);halo(g,0,5.11,.46,5.5,color,.85)
 return (i,t)=>{
 const p=gates[i]
 g.visible=!!p;if(!p)return
 g.position.set(p.x,p.y+(p.air?1.4:2.16),p.z);g.rotation.y=-p.angle
 rotate.rotation.z=t*.31;emblem.rotation.z=.15*sin(t*2)
 }
}
function dust(scene,n){
 const geom=new T.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3),alpha=new Float32Array(n),velocity=new Float32Array(n*3),life=new Float32Array(n)
 for(let [k,a,size] of [['position',pos,3],['tone',col,3],['power',alpha,1]])geom.setAttribute(k,new T.BufferAttribute(a,size))
 const pts=new T.Points(geom,new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 tone;attribute float power;varying vec4 tint;
 void main(){vec4 v=modelViewMatrix*vec4(position,1.);tint=vec4(tone,min(1.,power*1.5)*smoothstep(.3,2.,-v.z));
 gl_PointSize=clamp((34.+power*43.)/max(.1,-v.z),1.,21.);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying vec4 tint;void main(){vec2 p=abs(gl_PointCoord-.5);float v=max(0.,1.-2.*length(p));
 gl_FragColor=vec4(tint.rgb,tint.a*(v*v+pow(max(1.-12.*min(p.x,p.y),0.),3.)*v));}`
 }))
 scene.add(pts);pts.frustumCulled=false
 let k=0
 return {
 add(x,y,z,dx,dy,dz,c,ttl){k=(k+1)%n;let j=k*3;pos[j]=x;pos[j+1]=y;pos[j+2]=z;velocity[j]=dx;velocity[j+1]=dy;velocity[j+2]=dz;col.set(c,j);alpha[k]=1;life[k]=ttl},
 tick(dt,reset){
 for(let i=0;i<n;i++)if(alpha[i]>0){
 const j=i*3;alpha[i]=reset?0:max(0,alpha[i]-dt/life[i])
 for(let s=0;s<3;s++)pos[j+s]+=velocity[j+s]*dt
 velocity[j+1]-=dt*2.6
 }
 for(let at of Object.values(geom.attributes))at.needsUpdate=true
 }}
}
export function trails(scene){
 const primary=gate(scene,true),second=gate(scene,false),fx=dust(scene,1900)
 const N=140,lines=[],history=[]
 for(let s of [-1,1])for(let f of [true,false]){
 const geo=new T.BufferGeometry(),idx=[]
 for(let i=0;i<N-1;i++){let j=i*2;idx.push(j,j+1,j+2,j+2,j+1,j+3)}
 geo.setIndex(idx)
 const pos=new Float32Array(N*6),rgba=new Float32Array(N*8)
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(rgba,4))
 let line=mesh(scene,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,blending:f?T.AdditiveBlending:T.NormalBlending}))
 line.frustumCulled=false;lines.push({s,f,geo,pos,rgba})
 }
 const R=Math.random,amber=[1,.67,.18],ice=[.36,.81,1],white=[1,1,.94],rose=[1,.19,.38]
 let party=0,burstTime=0
 function burst(x,y,z,c,n,m){
 for(let i=0;i<n;i++){
 let a=Q*R(),r=1-2*R(),v=m*(.42+.58*R()),l=v*sqrt(1-r*r)
 fx.add(x,y,z,l*sin(a),v*r+1.7,l*cos(a),i%6?c:white,.6+R()*1.31)
 }}
 let prior=V(9e3,0,0)
 return {
 clear(){history.length=0;party=0;prior.x=9e3;fx.tick(0,true)},
 hit(p,finish){burst(p.x,p.y+2,p.z,amber,180,7);if(finish)party=5},
 tick(p,t,dt,heading,speed,flying,index,boost){
 primary(index,t);second(index+1,t)
 const a=sin(heading),b=cos(heading),x=p.x-a*1.21,y=p.y+.022,z=p.z+b*1.21
 if(party>0){
 party-=dt;burstTime-=dt
 if(burstTime<=0){burstTime=.18;let forward=R()<.53;burst(p.x+(forward?34*a:0)+rnd(46),p.y+6+R()*12,p.z+(forward?-34*b:-34)+rnd(15),[amber,ice,white,rose][Math.floor(R()*4)],196,12)}
 }
 function rnd(n){return n*(R()-.5)}
 if(prior.distanceTo(p)>.246){
 history.unshift({x,y,z,a,b,t,flying})
 if(history.length>N)history.pop();prior.copy(p)
 }
 for(let {s,f,geo,pos,rgba} of lines){
 const n=history.length
 for(let i=0;i<n;i++){
 let h=history[i],j=6*i,k=8*i,opacity=(1-i/N)*max(0,1-(t-h.t)/(f?1.3:11)),size=f?.093*opacity:.092
 for(let q of [-1,1]){
 let d=s*.726+q*size
 pos[j++]=h.x+h.b*d;pos[j++]=h.y+(f?.164:.064);pos[j++]=h.z+h.a*d
 rgba[k++]=f?1:.19;rgba[k++]=f?.67:.227;rgba[k++]=f?.25:.49;rgba[k++]=opacity*(f?h.flying*.92:(1-h.flying)*.41)
 }}
 geo.setDrawRange(0,max(0,n-1)*6);geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true
 }
 for(let i=0;i<Math.floor(dt*min(540,abs(speed)*19)+R());i++){
 let s=R()<.5?-1:1,r=.74*s+rnd(.17),u=(.2+R()*1.7)*s
 fx.add(x+b*r,y+.164,z+a*r,u*b+rnd(1),.42+R()*1.7,u*a+rnd(1),boost?amber:flying>.1?(i%2?white:amber):ice,(flying>.4?1.03:.55)*(.4+R()))
 }
 fx.tick(dt,false)
 }}
}
