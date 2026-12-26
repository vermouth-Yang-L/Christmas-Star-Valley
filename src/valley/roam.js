import {T,V,PI,Q,clip,mix,group,shadow,halo} from './kit'
import {nearest,radius,hallArea,castleFloor,H,D,X,Z,points,objects} from './district'
import {ground} from './snowland'
import {space} from './physics'
import {traveler,bench} from './traveler'
import {ferris} from './wheel'
import {cottage} from './cottage'
const {sin,cos,hypot,atan2,abs,max,min,round}=Math
const $=id=>document.getElementById(id),text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
const ang=a=>atan2(sin(a),cos(a)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function roam({world,rig,camera,renderer,keys,axis,resetInput,say,map,p,exit,mount}){
 const {scene}=world,wheel=ferris(world),avatar=traveler(scene),hero=avatar.root,shade=shadow(scene,0,0,0,1.79,1.55,.86)
 const seats=[[-5.9,159,.98],[5.85,153,-.84],[-50.3,50,2.2],[35,138,.8],[-20,86,1.5],[95,10,1.67],[10.8,103,-.84],[-81,-16,-1.4]].map(([x,z,a])=>bench(scene,x,ground(x,z),z,a))
 const doors=world.homes.flatMap(([x,y,z,s,a])=>[-1,1].map(sign=>{
 let dx=sin(a)*sign,dz=cos(a)*sign
 return {kind:'room',x:x+dx*3.03*s,z:z+dz*3.03*s,tx:x+dx*(3.03*s+1.31),tz:z+dz*(3.03*s+1.31),angle:atan2(dx,-dz)}
 }))
 const plaza={kind:'wheel',...wheel.start,tx:wheel.start.x,tz:wheel.start.z},bridge={id:'castle',name:'城堡大厅',kind:'walk',x:0,z:23,tx:0,tz:15.68},sled={kind:'mount'}
 let focusGift=null,aimed=0,outdoor,room,indoor,sim,mode='sled',sit=null,level=0,which='',sYaw=0,yaw=0,tilt=0,bodyYaw=0,first=false,look=null,nav=null,previous=null,still=0,groundTime=0,active=false
 hero.visible=shade.visible=false
 world.wheel=wheel
 const here=()=>sim.body.position
 const inHall=()=>mode==='foot'&&hallArea(here().x,here().z)
 const pos=V(),from=V(),seat=V(),status=()=>mode==='room'?'圣诞小屋':mode==='wheel'?'星愿摩天轮':sit?'雪地小憩':inHall()?'星河城堡 · 大厅':mode==='foot'&&radius(here().x,here().z)<29?'极光乐园':'雪地漫步'
 function sync(){
 document.body.dataset.place=mode
 document.body.classList.toggle('pedestrian',mode!=='sled')
 resetInput();nav=null;look=null;tilt=0;still=0;level=0;sit=null;groundTime=0
 hero.scale.setScalar(1);hero.visible=mode!=='sled';rig.driver.visible=mode==='sled'
 shade.visible=mode==='foot';$('msg').style.opacity=0
 }
 function leaveSled(a){
 if(!outdoor)outdoor=space({world,seats,deck:wheel.deck})
 sim=outdoor;mode='foot';sync();sYaw=a;first=false
 Object.assign(sled,{x:p.x,z:p.z,tx:p.x+cos(a)*2.24,tz:p.z+sin(a)*2.24})
 sim.park(p,a)
 sim.warp(sled.tx,sled.tz)
 yaw=a-.54;bodyYaw=a;hero.position.copy(sim.body.position)
 }
 function returnSled(){mode='sled';wheel.off();sync();mount()}
 function roomIn(){
 if(!room){room=cottage();indoor=space({room:true,seats:room.seats})}
 previous={x:sim.body.position.x,z:sim.body.position.z,yaw,first}
 room.room.add(hero);mode='room';sim=indoor;sync();sim.warp(0,1.68);hero.position.copy(sim.body.position)
 first=true;yaw=bodyYaw=0;tilt=-.119
 }
 function roomOut(){
 scene.add(hero);mode='foot';sim=outdoor;sync()
 first=previous.first;yaw=bodyYaw=previous.yaw+PI;hero.position.copy(sim.body.position)
 }
 function rideWheel(){
 mode='wheel';sync();wheel.boardNow();first=false;yaw=0;tilt=0
 }
 function off(){
 wheel.off();mode='foot';sync();first=false
 sim.warp(wheel.spot.x,wheel.spot.z,wheel.base+.06);yaw=bodyYaw=PI-wheel.yaw;hero.position.copy(sim.body.position)
 }
 function closest(items){
 let d=Infinity,best=null;for(let m of items){let r=dist(sim.body.position,m);if(r<d){d=r;best=m}}
 return {d,best}
 }
 function action(){
 const q=sim.body.position
 if(mode==='foot'){
 if(inHall()){
 if(focusGift&&dist(q,focusGift)<3.46&&abs(ang(yaw-atan2(focusGift.x-q.x,q.z-focusGift.z)))<.42)return focusGift
 const gift=closest(world.palace.gifts)
 if(gift.d<3.56)return gift.best
 if(q.z>17.42)return {kind:'gate',name:'走出城堡'}
 if(hypot(q.x,q.z-D+2.3)<5.3)return {kind:'bless',name:'点亮圣诞树'}
 return
 }
 if(radius(q.x,q.z)<33){
 let site=nearest(q)
 if(site)return site
 const ani=world.fair.animal(q)
 if(ani)return ani
 const d=radius(q.x,q.z)
 if(abs(d-13.4)<2.3)return {...points[1],x:q.x,z:q.z}
 if(abs(d-17.6)<2.26&&q.z<Z-1)return points.find(o=>o.id==='show')
 }
 if(dist(q,sled)<3.8)return sled
 if((dist(q,wheel.spot)<5&&q.y>2.4)||dist(q,plaza)<4.45)return plaza
 if(Math.abs(q.x)<8.6&&q.z>20&&q.z<70)return bridge
 const c=closest(doors);if(c.d<3.24)return c.best
 }
 const c=closest(mode==='room'?room.seats:seats);if(c.d<2.31)return c.best
 if(mode==='room')return {kind:'door'}
 }
 function sitDown(stool){
 if(sit){sit.up=true;return}
 if(!sim.grounded&&groundTime<.05){say('双脚着地后就能坐下');return}
 nav=null;from.copy(sim.body.position);sim.body.velocity.setZero()
 let angle=stool?PI-stool.angle:bodyYaw
 if(stool)seat.set(stool.x,stool.y,stool.z)
 else seat.set(from.x,from.y-.478,from.z)
 let watch=angle+2.24
 if(mode==='foot'&&dist(from,p)<10){
 const score=a=>{
 let room=100
 for(let d=.6;d<5;d+=.32){
 let x=seat.x-p.x-d*sin(a),z=seat.z-p.z+d*cos(a)
 let u=x*cos(sYaw)+z*sin(sYaw),v=z*cos(sYaw)-x*sin(sYaw)
 room=min(room,hypot(u,max(0,abs(v)-1.3))-.92,hypot(abs(u)-1,v+4.1)-.76)
 }
 return room
 }
 for(let a of [angle-2.24,angle-1.79,angle+1.79])if(score(watch)<.67&&score(a)>score(watch))watch=a
 }
 sit={angle,up:false,stool,watch,before:yaw}
 yaw=first?angle:watch
 }
 function interact(target=action()){
 if(sit){sit.up=true;return}
 if(nav){nav=null;return}
 if(!target){say('靠近设施按 F 互动，按 M 查看地图');return}
 switch(target.kind){
 case 'mount':returnSled();break
 case 'room':roomIn();break
 case 'door':roomOut();break
 case 'wheel':if(dist(sim.body.position,wheel.spot)>4.6||sim.body.position.y<2.4)guide('wheel');else rideWheel();break
 case 'seat':sitDown(target);break
 case 'play':world.play(target,{x:here().x,z:here().z,yaw});break
 case 'gift':world.gift(target);break
 case 'gate':guide({kind:'walk',name:'城堡桥',tx:0,tz:76});break
 case 'bless':world.palace.bless(world.time);say('愿你岁岁平安，夜夜有光');break
 case 'walk':guide(target);break
 }
 }
 function guide(kind){
 if(mode!=='foot')return
 if(sit){sit.up=true;sit.then=kind;return}
 let m=typeof kind==='object'?kind:kind==='wheel'?plaza:kind==='room'?closest(doors).best:kind==='seat'?closest(seats).best:sled
 let q=sim.body.position
 // Only the southern apron has a ramp. Never approach the elevated span from its side.
 const onBridge=abs(q.x)<9&&q.z>=-6.2&&q.z<73
 const toKeep=m.id==='castle'||m.kind==='gift'
 const via=toKeep&&!onBridge?[[0,75],[0,34],[0,23]]:onBridge&&!toKeep&&m.tz>73?[[0,24],[0,39],[0,75]].filter(([,z])=>z>q.z):onBridge&&!toKeep&&abs(m.tx)>10?[[0,24],[0,39],[0,75]].filter(([,z])=>z>q.z):[]
 const path=[]
 let sx=q.x,sz=q.z
 for(const [x,z] of [...via,[m.tx,m.tz]]){path.push(...sim.route(sx,sz,x,z));sx=x;sz=z}
 if(kind==='wheel'){
 if(dist(q,wheel.spot)<4.6&&q.y>2.4){rideWheel();return}
 if(q.y>1.6&&dist(q,wheel.spot)<13)path.length=0
 path.push(wheel.spot)
 }else if(dist(q,wheel.spot)<5.1&&q.y>2.4){
 const end=sim.route(plaza.x,plaza.z,m.tx,m.tz);path.splice(0,path.length,plaza,...end)
 }
 resetInput();nav={path,m};still=0;tilt=.04
 }
 function changeView(){
 first=!first;tilt=0
 if(mode==='wheel')yaw=first?1.59:0
 else if(sit)yaw=first?sit.angle:sit.watch
 }
 function key(code){
 if(code==='KeyV'){changeView();return}
 if(mode==='wheel'){if(['KeyF','KeyE','Escape','Space'].includes(code))wheel.leave();return}
 if(code==='KeyF'||code==='KeyE'){interact();return}
 if(code==='KeyX'){sitDown(closest(mode==='room'?room.seats:seats).d<2.3?closest(mode==='room'?room.seats:seats).best:null);return}
 if(code==='Space'){if(sit)sit.up=true;else sim.jump()}
 if(code==='Escape'){if(sit)sit.up=true;else if(mode==='room')roomOut();else nav=null}
 if(code==='KeyR'&&mode==='foot')guide('mount')
 }
 const canvas=renderer.domElement
 canvas.addEventListener('pointerdown',e=>{if(document.body.classList.contains('pocket')||!active||document.body.classList.contains('fair')||mode==='sled')return;canvas.setPointerCapture(e.pointerId);look={x:e.clientX,y:e.clientY,yaw,tilt,id:e.pointerId}})
 canvas.addEventListener('pointermove',e=>{if(!look||e.pointerId!==look.id)return
 yaw=look.yaw+(look.x-e.clientX)*5.33/innerWidth;tilt=clip(look.tilt+(e.clientY-look.y)*2.97/innerHeight,-1.06,1.2)
 })
 canvas.addEventListener('lostpointercapture',()=>look=null)
 $('pedAction').onclick=()=>key('KeyF');$('pedCam').onclick=changeView;$('pedJump').onclick=()=>key('Space')
 $('rest').onclick=()=>key('KeyX')
 $('outside').onclick=()=>roomOut()
 $('ringBells').onclick=()=>{room.jingle();say('小铃铛摇起来了，圣诞快乐！')}
 for(let [id,kind] of [['toWheel','wheel'],['toRoom','room'],['toMount','mount'],['toBench','seat']])$(id).onclick=()=>guide(kind)
 const labels={mount:'上雪橇',room:'进入小屋',door:'出门',wheel:'乘摩天轮',seat:'坐长椅',castle:'进入城堡'}
 function hud(){
 const riding=mode==='wheel',cabin=mode==='room',near=riding?null:action()
 const label=near?.kind==='gift'?(near.gift.opened?'查看'+near.name:'拆开礼盒'):near?.name||labels[near?.kind]
 document.body.classList.toggle('hallzone',inHall())
 $('pedAction').disabled=!label&&!riding&&!sit&&!nav
 text('region',status());text('pedCam',first?'第三人称':'第一人称')
 $('rest').hidden=!!sit||near?.kind==='seat'
 $('pedJump').hidden=!!sit
 text('rest','坐下')
 text('pedAction',riding?(wheel.state==='leave'?'返回站台中':'下摩天轮'):sit?'站起来':nav?'停止带路':label||'附近互动')
 text('keyhelp',riding?'移动鼠标环顾　·　V 切换视角　·　F 返回站台':sit?'X 站起　·　移动鼠标环顾　·　V 切换视角':'WASD 走动　·　Shift 跑步　·　空格跳跃　·　X 坐下　·　F 互动　·　V 视角')
 text('guideLabel',riding?wheel.state==='boarding'?'正在登舱':wheel.state==='leave'?'正在返回站台':'离地 '+max(0,round(wheel.seat.y-wheel.base))+' m　·　'+round(wheel.progress*100)+'%':sit?sit.stool?'坐在长椅上':'原地小憩':nav?'前往'+(nav.m.name||{mount:'雪橇',wheel:'摩天轮',room:'圣诞小屋',seat:'长椅'}[nav.m.kind])+'　'+round(dist(sim.body.position,nav.m))+' m':cabin?'壁炉边的圣诞夜':near?label+'　F':inHall()?'G 寻找礼盒　·　F 互动':'M 地图　·　靠近设施互动')
 if(!riding&&!cabin)map(hero.position,yaw,-1,sled,wheel.spot)
 }
 function onFoot(dt,t){
 let q=sim.body.position
 let f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)+axis[1]
 let r=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+axis[0]
 let len=hypot(f,r),run=keys.has('ShiftLeft')||keys.has('ShiftRight')
 if(len>.06){focusGift=null;nav=null;if(sit)sit.up=true}
 if(sit){
 level=clip(level+dt*(sit.up?-2.34:2.32),0,1)
 const a=level*level*(3-2*level)
 hero.position.lerpVectors(from,seat,a)
 bodyYaw+=ang(sit.angle-bodyYaw)*(1-Math.exp(-13*dt))
 avatar.pose(t,dt,0,a,0,!sit.stool)
 if(level===0&&sit.up){
 let k=sit.then;yaw=sit.before;sit=null;bodyYaw=yaw;if(k)guide(k)
 }
 }else{
 let v=(mode==='room'?(run?4:2.6):run?8.8:4.55)/max(1,len)
 let dx=(sin(yaw)*f+cos(yaw)*r)*v,dz=(-cos(yaw)*f+sin(yaw)*r)*v
 if(nav){
 const path=nav.path
 while(path.length>1&&dist(q,path[0])<.92)path.shift()
 let target=path[0],d=dist(q,target)
 const cut=nav.m.kind==='wheel'?1.15:nav.m.kind==='play'?.44:.51
 if(path.length===1&&d<cut){
 let dest=nav.m;nav=null;sim.body.velocity.setZero()
 if(dest.kind==='walk'||dest.kind==='play'||dest.kind==='gift'){
 if(dest.kind==='gift'){focusGift=dest;yaw=atan2(dest.x-q.x,q.z-dest.z);tilt=-.146;world.gift(dest);return}
 if(dest.id==='castle'){yaw=0;tilt=-.29}
 else if(dest.kind==='play'){yaw=atan2(dest.x-q.x,q.z-dest.z);tilt=-.16}
 say('已到达'+dest.name);return
 }
 if(dest.kind==='wheel'&&q.y<2.6){say('沿着斜坡走上站台');return}
 interact(dest);return
 }
 let a=atan2(target.x-q.x,q.z-target.z)
 let speed=min(10,3.12+dist(q,path.at(-1))*.37)
 dx=sin(a)*speed;dz=-cos(a)*speed
 if(!look&&performance.now()>aimed){const ahead=path[min(path.length-1,5)];yaw+=ang(atan2(ahead.x-q.x,q.z-ahead.z)-yaw)*(1-Math.exp(-dt*5))}
 }
 let ox=q.x,oz=q.z
 q=sim.move(dx,dz,dt)
 const v0=hypot(q.x-ox,q.z-oz)/dt
 if(nav){
 still=v0<.26?still+dt:0
 if(still>.86){nav=null;still=0;say('前方有障碍，换个方向再走试试')}
 }
 groundTime=sim.grounded?groundTime+dt:0
 const dir=first?yaw:hypot(dx,dz)>.05?atan2(dx,-dz):bodyYaw
 bodyYaw+=ang(dir-bodyYaw)*(1-Math.exp(-dt*14))
 hero.position.copy(q)
 avatar.pose(t,dt,v0,0,!sim.grounded&&abs(sim.body.velocity.y)>.48?1:0)
 }
 hero.rotation.set(0,-bodyYaw,0)
 }
 function lens(fov){
 if(abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
 }
 let zoom=1,desiredZoom=1
 canvas.addEventListener('wheel',e=>{
 if(active&&mode!=='sled'&&!first&&!document.body.classList.contains('fair'))desiredZoom=clip(desiredZoom*Math.exp(clip(e.deltaY,-230,230)*.00116),.58,1.67)
 },{passive:true})
 function viewFoot(){
 zoom=mix(zoom,desiredZoom,.19)
 let h=hero.position,cabin=mode==='room',a=sin(yaw),b=cos(yaw),range=(cabin?2.74:4.63)*zoom
 hero.visible=!first;const target=V(h.x,h.y+(first?1.533:1.245)-level*.084,h.z)
 lens(camera.aspect<.85?78:cabin?(first?73:72):first?68:57)
 if(first){
 camera.position.copy(target);camera.rotation.set(-tilt,-yaw,0,'YXZ')
 }else{
 const pan=clip((cabin?.051:.155)+tilt,-.32,1.18)
 let d=range*cos(pan),v=range*sin(pan)
 if(cabin){
 for(let i=1;i<=20;i++){
 let k=i/20,x=h.x-d*a*k,z=h.z+d*b*k
 if(abs(x)>4.78||z>4.36||z< -3.53){d*=max(.08,k-.054);break}
 }
 }else{
 for(let [x,,z,s] of world.homes)if(hypot(h.x-x,h.z-z)<10){
 for(let i=1;i<=12;i++)if(hypot(h.x-d*a*i/12-x,h.z+d*b*i/12-z)<3.62*s){d*=max(.1,i/12-.1);break}
 }
 }
 if(!cabin&&dist(h,p)<11){
 for(let i=1;i<=20;i++){
 let f=i/20,x=h.x-p.x-a*d*f,z=h.z-p.z+b*d*f
 let u=x*cos(sYaw)+z*sin(sYaw),w=z*cos(sYaw)-x*sin(sYaw)
 if((abs(u)<1.01&&abs(w)<1.71)||(abs(abs(u)-1.04)<.51&&abs(w+4.1)<1.38)){
 d*=max(.08,f-.06);v*=max(.08,f-.06);break
 }
 }
 }
 const platform=dist(h,wheel.spot)<8&&h.y>1.45
 if(platform){
 const front=(h.x-wheel.spot.x)*sin(wheel.yaw)+(h.z-wheel.spot.z)*cos(wheel.yaw)+2.87
 const dz=b*cos(wheel.yaw)-a*sin(wheel.yaw)
 if(dz<-.05)d=min(d,max(.14,(front-1.51)/-dz))
 if(d<2.35){hero.visible=false;camera.position.set(h.x,h.y+1.533,h.z);camera.rotation.set(-tilt,-yaw,0,'YXZ');return}
 }
 if(!cabin){
 const inside=inHall(),court=Math.abs(h.x)<10&&h.z<68&&h.z>19
 if(inside||court||radius(h.x,h.z)<32){
 for(let i=1;i<=22;i++){
 let f=i/22,x=h.x-a*d*f,z=h.z+b*d*f
 if(inside&&(abs(x)>7.97||z< -5.25||z>19.45&&abs(x)>1.95)||court&&(abs(x)>8.38||z<29&&abs(x)>2.13)||radius(x,z)<31&&objects.some(([u,w,r])=>hypot(x-X-u,z-Z-w)<r+.22)){
 d*=max(.08,f-.073);v*=max(.08,f-.073);break
 }
 }
 }}
 if(d<1.25){hero.visible=false;camera.position.copy(target);camera.rotation.set(-tilt,-yaw,0,'YXZ');return}
 const shift=cabin?0:(inHall()?1.25:.36)*clip((d-1.38)/2,0,1)
 target.x+=b*shift;target.z+=a*shift
 camera.position.set(target.x-a*d,target.y+v,target.z+b*d)
 camera.position.y=max(camera.position.y,(cabin?0:inHall()?H:ground(camera.position.x,camera.position.z))+.59)
 camera.lookAt(target)
 }
 shade.position.set(h.x,(inHall()?H+.076:abs(h.x)<9&&h.z>=20&&h.z<=73?castleFloor(h.x,h.z)+.075:ground(h.x,h.z))+.056,h.z)
 }
 function gondola(t,dt){
 if(wheel.state==='arrived'){off();return}
 const a=wheel.yaw
 hero.position.copy(wheel.seat);hero.position.x-=.57*cos(a);hero.position.z+=.57*sin(a)
 hero.scale.setScalar(.84);hero.position.y-=.038
 hero.rotation.set(0,a-PI/2,0);hero.visible=!first
 avatar.pose(t,dt,0,1);lens(first?78:56)
 if(first){
 camera.position.copy(wheel.seat);camera.position.y+=1.324
 camera.rotation.set(-tilt-.17,-yaw,0,'YXZ')
 }else{
 let r=clip(yaw,-1.27,1.27)+a,d=6.35*cos(tilt)
 camera.position.copy(wheel.seat).add(V(d*sin(r),1.66+5.4*sin(tilt),d*cos(r)))
 camera.position.y=max(camera.position.y,wheel.base+1.2)
 camera.lookAt(wheel.seat.x,wheel.seat.y+.96,wheel.seat.z)
 }
 }
 return {
 wheel,leaveSled,key,guide,bridge,interact,zoomBy(scale){if(!first)desiredZoom=clip(desiredZoom*scale,.58,1.67)},get hero(){return hero},get inHall(){return inHall()},get target(){return nav?.m},get yaw(){return yaw},get first(){return first},
 get places(){return {wheel:plaza,mount:sled,room:doors,seat:seats}},
 lookBy(x,y){if(look)return;aimed=performance.now()+1200;yaw+=x*.0038;tilt=clip(tilt+y*.0032,-1.06,1.2)},get onFoot(){return mode!=='sled'},get mode(){return mode},
 enable(v){active=v;look=null;if(v&&mode!=='sled')document.body.dataset.place=mode},
 frame(t,dt){
 if(mode==='wheel')gondola(t,dt);else onFoot(dt,t)
 if(mode==='sled'||!active||world.fair.active)return
 if(mode!=='wheel')viewFoot()
 if(mode==='room'){camera.updateMatrixWorld(true);room.update(t,dt);renderer.render(room.room,camera)}
 else{rig.update(t,dt,0,0,0);world.update(t,camera,hero.position,wheel.phase);world.outdoor(dt,hero.position);renderer.render(scene,camera)}
 hud()
 },
 fast(time){for(let i=0;i<time*60;i++){wheel.tick(1/60);if(mode==='wheel')gondola(i/60,1/60);else if(mode!=='sled')onFoot(1/60,i/60)}},info(){return {mode,p:hero.position.toArray(),first,nav:nav?.m.kind,level,seat:!!sit,wheel:wheel.state,grounded:sim?.grounded,action:mode==='foot'?(action()?.id??action()?.kind):null,yaw,site:nav?.m.id}}
 }
}
