import {T,V,PI,Q,clip,mix,group,shadow} from './kit'
import {X,Z,radius} from './district'
import {promenade} from './promenade'
import {roam} from './roam'
import {team} from './team'
import {snowland,ground,course,route} from './snowland'
import {trails,gates} from './trails'
const {sin,cos,hypot,abs,min,max,atan2,exp,round}=Math
const $=id=>document.getElementById(id),ang=a=>atan2(sin(a),cos(a)),damp=(x,y,r,dt)=>mix(x,y,1-exp(-dt*r))
const text=(id,s)=>{let e=$(id);if(e.textContent!==''+s)e.textContent=s}
const fmt=time=>Math.floor(time/60)+':'+(time%60).toFixed(2).padStart(5,'0')
const bestKey='winter-crown-25-v1'
function chart(homes){
 const c=$('map').getContext('2d'),base=document.createElement('canvas');base.width=base.height=320
 const b=base.getContext('2d'),s=.62
 function spot(c,x,z,r,color){c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,Q);c.fill()}
 b.translate(160,160);spot(b,0,0,155,'#0a1b38cf');b.strokeStyle='#ffe6a5ac';b.lineWidth=2;b.stroke()
 b.strokeStyle='#fff6d468'
 for(let i=0;i<60;i++){b.rotate(Q/60);b.beginPath();b.moveTo(0,-147);b.lineTo(0,i%5?-143:-138);b.stroke()}
 b.scale(s,s);b.fillStyle='#61d5ee75';b.beginPath();b.ellipse(124,6,30,36,0,0,Q);b.fill()
 for(let [x,,z] of homes)b.fillRect(x-3,z-3,6,6)
 b.strokeStyle='#78d8fa98';b.lineWidth=2.7;b.setLineDash([5,6]);b.beginPath()
 for(let p of course.getSpacedPoints(164))b.lineTo(p.x,p.z)
 b.stroke()
 b.fillStyle='#ffdfa3';b.beginPath()
 for(let v of [[-27,14],[-27,-16],[-18,-7],[-11,0],[0,-25],[14,0],[27,-16],[27,14]])b.lineTo(...v);b.fill()
 b.fillStyle='#fffce6';b.font='bold 23px Georgia';b.textAlign='center';b.fillText('N',0,-190)
 spot(b,X,Z,27,'#27e8db60');spot(b,X,Z,9,'#6dfff5')
 return (p,yaw,index,sled,station)=>{
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,320,320);c.drawImage(base,0,0)
 c.translate(160,160)
 gates.forEach((g,i)=>spot(c,g.x*s,g.z*s,i===index?9:3,i===index?'#ffcd56':i<index?'#8b9ac3':'#f2f6ff'))
 if(sled){spot(c,sled.x*s,sled.z*s,8,'#ff6a56');spot(c,station.x*s,station.z*s,10,'#ffc149');c.strokeStyle='#fff';c.stroke()}
 c.translate(s*p.x,s*p.z);c.rotate(yaw)
 c.strokeStyle='#061530';c.lineWidth=4;c.fillStyle='white';c.beginPath();c.moveTo(0,-17);c.lineTo(12,11);c.lineTo(0,6);c.lineTo(-12,11);c.closePath();c.stroke();c.fill()
 }
}
export function ride({renderer,camera,low},keys,axis,say,exit,resetInput){
 const world=snowland(low),{scene,clearance}=world,rig=team(),fx=trails(scene),map=chart(world.homes)
 world.palace=promenade(world,low);scene.add(rig.root)
 rig.root.traverse(m=>{if(m.isMesh)m.castShadow=true})
 const marks=group(scene)
 for(let [x,z,w,h] of [[0,0,4.4,6],[-1,-4,2.6,4.3],[1,-4,2.6,4.3]])shadow(marks,x,.055,z,w,h,.72)
 const p=V(),canvas=renderer.domElement,length=course.getLength(),touch=()=>document.body.classList.contains('pocket')||matchMedia('(pointer:coarse)').matches||innerWidth<760
 let enabled=false,speed,heading,height,vertical,fuel,boost,steer,drift,air,cruise,index,elapsed,best=0,done,auto,assisted,along,curView=0,drag=null,orbit,tilt,camYaw,bank,manual,cut,landing,flyBlend=0,tip=0,settle=null
 try{best=+localStorage.getItem(bestKey)||0}catch{}
 const held=(a,b)=>keys.has(a)||keys.has(b)?1:0
 function start(tour=false){
 after=null;parking=false;journey=null
 resetInput();fx.clear();speed=heading=vertical=steer=drift=height=index=elapsed=along=tilt=camYaw=bank=manual=landing=flyBlend=tip=0;settle=null
 auto=tour;assisted=tour;air=done=boost=false;cruise=0;curView=0;fuel=1;orbit=tour?0:innerWidth<730?-.053:-.45;drag=null;cut=true
 p.set(0,ground(0,162),162)
 $('msg').style.opacity=0
 if(tour)say('巡游已开始，按方向键随时接管')
 }
 function cancel(){if(journey){journey=null;manual=5;say('已接管雪橇')}if(auto){auto=false;manual=0;say('已接管雪橇')}}
 function fly(){
 if(parking)return
 cancel();air=!air;cruise=air?max(30,p.y):0;manual=4
 if(air){vertical=max(5,vertical);say(touch()?'轻按升降，调整飞行高度':'按 Q 爬升，按 E 降低高度')}
 else say('正在降落，遇到障碍会自动避让')
 }
 function view(){curView=(curView+1)%3;orbit=tilt=0;cut=true}
 let aimed=0,parking=false,journey=null
 const foot=roam({world,rig,camera,renderer,keys,axis,say,resetInput,map,p,exit,mount(){cut=true;orbit=tilt=0;manual=3;resetInput()}})
 function dismount(){
 cancel();resetInput();manual=999;drag=null;air=false;cruise=0;boost=false
 parking=!parking;if(!parking)after=null
 if(parking&&(height>.18||abs(speed)>1.4))say('正在停稳雪橇，着陆后自动下车')
 if(!parking){manual=2;$('msg').style.opacity=0}
 }
 $('unseat').onclick=dismount
 function input(code){
 if(foot.onFoot){foot.key(code);return}
 if(code==='KeyF'){dismount();return}
 if(parking)return
 if(code==='Space')fly()
 if(code==='KeyV')view()
 if(code==='KeyR')start()
 if(code==='KeyT')auto?cancel():start(true)
 }
 const hot=['Escape','KeyX','KeyA','KeyS','KeyW','KeyD','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','ShiftLeft','ShiftRight','KeyQ','KeyE','KeyV','KeyR','KeyT','KeyF','Space']
 addEventListener('keydown',e=>{
 if(!enabled||world.busy?.()||document.body.classList.contains('fair')||e.altKey||e.metaKey||e.ctrlKey||!hot.includes(e.code))return
 e.preventDefault();keys.add(e.code);if(!e.repeat)input(e.code)
 })
 $('reset').onclick=()=>start();$('take').onclick=fly;$('view').onclick=view;$('tour').onclick=()=>auto?cancel():start(true)
 for(let [id,code] of [['faster','ShiftLeft'],['rise','KeyQ'],['drop','KeyE']]){
 let b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(code);b.classList.add('down')}
 b.onlostpointercapture=()=>{keys.delete(code);b.classList.remove('down')}
 }
 canvas.addEventListener('pointerdown',e=>{if(document.body.classList.contains('pocket')||!enabled||document.body.classList.contains('fair')||drag||foot.onFoot)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,orbit,tilt,id:e.pointerId}})
 canvas.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId){
 orbit=drag.orbit+(e.clientX-drag.x)*5.3/innerWidth;tilt=clip(drag.tilt+(drag.y-e.clientY)*2.6/innerHeight,-.31,1.1)
 }})
 canvas.addEventListener('lostpointercapture',()=>drag=null);addEventListener('blur',()=>drag=null)
 function hit(g){
 fx.hit(g,index+1===gates.length);index++;fuel=min(1,fuel+.29)
 if(index===1&&!auto)say('穿越金环，挑战开始！')
 if(index===6&&!auto)say('进入飞行段，跟随金环自动爬升')
 if(index===17&&!auto)say('准备回到雪道，冲向终点')
 if(index===gates.length){
 done=true;auto=false
 if(!assisted&&(!best||elapsed<best)){best=elapsed;try{localStorage.setItem(bestKey,best)}catch{}}
 say(assisted?'星河巡游完成，试试自己驾驶吧！':(best===elapsed?'刷新纪录！  ':'挑战成功！  ')+fmt(elapsed))
 }
 }
 function update(dt){
 if(parking){keys.clear();axis.fill(0);speed*=Math.exp(-dt*5.24)}
 let turn=clip(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+axis[0],-1,1),push=clip(held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+axis[1],-1,1)
 let up=held('KeyQ')-held('KeyE'),dash=held('ShiftLeft','ShiftRight')
 if((auto||journey)&&(turn||push||up||dash))cancel()
 if(journey){
 const {x,z}=journey,dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
 const delta=ang(atan2(dx,-dz)-heading)
 turn=clip(delta*2.18,-1,1);push=abs(delta)>.58?0:clip(d*.054,0,1)
 manual=3;air=true;cruise=min(41,6+d*.77)
 if(speed>0&&speed*speed>22*d)speed=max(0,speed-20*dt)
 if(d<1.22){let next=journey.dest;journey=null;speed=0;dismount();after=next}
 }
 if(index&&!done)elapsed+=dt
 const g=gates[index],old=p.y
 if(auto){
 speed=damp(speed,along/length<.05?17:along/length>.969?13:22,1.36,dt)
 along=min(length,along+speed*dt)
 const u=along/length,v=course.getPointAt(u),d=course.getTangentAt(u)
 p.x=v.x;p.z=v.z
 let delta=ang(atan2(d.x,-d.z)-heading)
 heading+=delta;steer=damp(steer,clip(delta/(dt*1.1),-1,1),3,dt)
 air=v.y>1.4;cruise=max(0,v.y)
 if(u===1&&index<gates.length-1){auto=false;say('按 R 回到起点')}
 }else{
 manual=max(0,manual-dt)
 if(up){
 if(!air){air=true;cruise=max(4,p.y)}
 cruise=clip(cruise+up*dt*24,2,148);manual=4
 }
 boost=!!dash&&fuel>.015&&push>=0
 fuel=clip(fuel+dt*(boost?-.285:dash?0:.108),0,1)
 const throttle=boost?1:push,top=boost?38:air?26:21
 const desired=throttle>=0?throttle*top:throttle*8
 const accel=push<0&&speed>0?26:boost?20:throttle===0?6+abs(speed)*.2:12
 speed+=clip(desired-speed,-accel*dt,accel*dt)
 steer=damp(steer,turn,7.7,dt)
 let yawRate=steer*(1.69-.57*min(1,abs(speed)/34))*(speed<-.1?-1:1)
 heading+=yawRate*dt;drift=damp(drift,yawRate*min(.24,abs(speed)*.009),6,dt)
 const radius=hypot(p.x,p.z)
 if(radius>200){
 let back=atan2(-p.x,p.z)+(speed<0?PI:0)
 let diff=ang(back-heading)
 if(abs(diff)>1.37)heading+=Math.sign(diff)*min(abs(diff),dt*clip((radius-200)*.23,0,4.9))
 if(tip<=0){say('前方是风雪带，已帮你调头');tip=5}
 }
 tip-=dt
 p.x+=sin(heading-drift)*speed*dt;p.z-=cos(heading-drift)*speed*dt
 let r=hypot(p.x,p.z);if(r>231){p.x*=231/r;p.z*=231/r}
 // Automatic height guidance only engages on approach to the timed course.
 if(!journey&&g&&index&&manual<=0){
 let dx=g.x-p.x,dz=g.z-p.z,d=hypot(dx,dz)
 if(d<78&&(d<20||abs(ang(atan2(dx,-dz)-heading))<.83)){
 if(g.air){air=true;cruise=g.y}
 else if(gates[index-1].air||index>16){air=false;cruise=0}
 }}
 }
 let a=sin(heading),b=cos(heading),floor=ground(p.x,p.z)
 let safe=max(floor,clearance(p.x,p.z),clearance(p.x+a*5,p.z-b*5),clearance(p.x-a*2,p.z+b*2))
 // Drift to clear snow if the pilot releases the reins above a roof or tree.
 if(air||auto||abs(speed)>.08||turn||safe<=floor&&!settle)settle=null
 else if(!settle)settle=world.touchdown(p,heading)
 if(settle){
 let dx=settle.x-p.x,dz=settle.z-p.z,d=hypot(dx,dz)
 if(d<.06)settle=null
 else {let step=min(1,dt*min(15,3+d)/d);p.x+=dx*step;p.z+=dz*step}
 }
 let lead=0
 for(let k=1;k<=4;k++){
 let f=k*.205*speed
 lead=max(lead,clearance(p.x+f*a,p.z-f*b)-k*1.52)
 }
 let goal=max(safe,air?cruise:floor,lead>0?lead:floor)
 const diff=goal-p.y
 vertical=damp(vertical,clip(diff*(auto?6:3),-23,26),auto?18:7.8,dt)
 p.y=max(safe,p.y+vertical*dt)
 height=p.y-floor
 if(height<.05&&!air&&goal<=floor+.05){p.y=floor;height=0;vertical=0}
 flyBlend=damp(flyBlend,clip(height*.6,0,1),7,dt)
 landing=damp(landing,clip((p.y-old)/dt,-20,22),4.8,dt)
 if(g&&!journey){
 const horizontal=hypot(p.x-g.x,p.z-g.z),dy=abs(p.y-g.y)
 if(horizontal<(auto?3.5:5.68)&&dy<(auto?12:6.7))hit(g)
 }
 }
 function ui(){
 text("unseat",parking?"取消下车":touch()?"下雪橇":"下雪橇 F")
 let g=gates[index]
 text('speed',round(abs(speed)*3.6));text('height',max(0,round(height)));$('fuel').firstElementChild.style.width=(fuel*100)+'%'
 text('region',radius(p.x,p.z)<36?'极光乐园':auto?'星河城堡 · 巡游中':height>45?'星河城堡 · 云端':hypot(p.x,p.z)<76?'星河城堡 · 塔楼':hypot(p.x-124,p.z-6)<43?'月光冰湖':p.z>72?'星河城堡 · 初雪坡':p.z< -87?'极光山谷':'银铃松林')
 text('state',(height>1.5?air?'高空飞行':'滑翔降落':p.x>89&&hypot(p.x-124,p.z-6)<40?'冰湖滑行':'雪地滑行')+'  ·  '+(boost?'冲刺中':speed<0?'倒车':auto?'自动':'圣诞老人'))
 text('tour',auto?'接管驾驶':'自动巡游');$('tour').classList.toggle('active',!!auto)
 text('take',(air?'降落':'起飞')+(touch()?'':'　空格'))
 text('view',['跟随','远景','俯瞰'][curView]+(touch()?'':' V'))
 text('best',best?'最佳 '+fmt(best):'')
 text('keyhelp',auto?'按方向键接管　·　移动鼠标环顾　·　V 切换视角':air?'W S 调速　 A D 转向　 Q 升 / E 降　 Shift 冲刺　 移动鼠标环顾':'W 前进　 S 刹车 / 倒车　 A D 转向　 Shift 冲刺　 移动鼠标环顾')
 if(journey){
 text('goal','领航至'+journey.dest.name+'　'+round(hypot(journey.x-p.x,journey.z-p.z))+' m')
 text('needle','↑');$('needle').style.transform='rotate('+ang(atan2(journey.x-p.x,p.z-journey.z)-camYaw-orbit)+'rad)'
 }else if(g){
 let dx=g.x-p.x,dz=g.z-p.z,dy=g.y-p.y
 text('goal',(index?'金环 '+index+' / '+gates.length:'穿过金环开始计时')+'　'+round(hypot(dx,dz))+' m'+(abs(dy)>6?'　'+(dy>0?'升 ':'降 ')+round(abs(dy))+' m':''))
 text('needle','↑');$('needle').style.transform='rotate('+ang(atan2(dx,-dz)-camYaw-orbit)+'rad)'
 }else{
 text('goal',assisted?'巡游完成　·　回起点试驾':'挑战完成　·　R 再来一局');text('needle','✦')
 }
 text('clock',index&&!assisted?fmt(elapsed):'')
 map(p,heading,index)
 }
 let zoom=1,desiredZoom=1
 canvas.addEventListener('wheel',e=>{
 if(enabled&&!foot.onFoot&&!document.body.classList.contains('fair'))desiredZoom=clip(desiredZoom*Math.exp(clip(e.deltaY,-230,230)*.00112),.58,1.86)
 },{passive:true})
 function draw(t,dt){
 zoom=damp(zoom,desiredZoom,11,dt)
 let a=sin(heading),b=cos(heading)
 if(!drag&&abs(speed)>1&&performance.now()>aimed){orbit=damp(ang(orbit),0,1.94,dt);tilt=damp(tilt,0,2.25,dt)}
 camYaw+=ang(heading-camYaw)*(cut?1:1-exp(-dt*8.6))
 bank=damp(bank,steer*min(1,abs(speed)/10),5,dt)
 let slope=(ground(p.x+4.8*a,p.z-4.8*b)-ground(p.x,p.z))/4.8
 rig.root.position.copy(p);rig.root.position.y+=.033+flyBlend*.086*sin(t*2.61)
 rig.root.rotation.set(mix(slope,.013*landing,flyBlend),-heading,-bank*(.019+.185*flyBlend),'YXZ')
 rig.update(t,dt,speed,steer,flyBlend)
 marks.visible=height<3;marks.position.set(p.x,ground(p.x,p.z),p.z);marks.rotation.set(slope,-heading,0,'YXZ')
 fx.tick(p,t,dt,heading,speed,flyBlend,index,boost)
 const portrait=camera.aspect<.88,high=clip(height/102,0,1)
 let fov=(portrait?69:58)+abs(speed)*.117+(boost?3:0)
 if(abs(fov-camera.fov)>.02||cut){camera.fov=fov;camera.updateProjectionMatrix()}
 let down=[.061+high*.315+clip((height-93)/55,0,1)*.28,.247+high*.49,.92][curView]
 let facing=camYaw+orbit,pan=clip(down+tilt,-.16,1.37)
 let back=[8.78,14.28,38][curView]*zoom+(portrait?2.4:0)+abs(speed)*.037
 let offset=curView===0?1.68:1.84
 let base=2.64+(portrait?.65:0)
 let reach=back*cos(pan)+offset
 let cx=p.x+a*offset-sin(facing)*reach,cz=p.z-b*offset+cos(facing)*reach
 let cy=max(p.y+base+reach*Math.tan(pan),ground(cx,cz)+1.4)
 const clear=clearance(cx,cz)
 cy=max(cy,clear+.64)
 camera.position.set(cx,cy,cz)
 camera.lookAt(p.x+a*offset,p.y+base,p.z-b*offset)
 camera.rotateZ(-bank*(.018+.05*flyBlend))
 cut=false;world.update(t,camera,p,foot.wheel.phase);world.outdoor(dt,p);ui();renderer.render(scene,camera)
 }
 let after=null
 function navigate(dest){
 if(foot.onFoot){foot.guide(dest);return}
 if(parking)return
 cancel();resetInput();after=null;assisted=true
 const [x,z]=dest.landing||[dest.tx,dest.tz]
 journey={dest,x,z};orbit=0;manual=4;air=true;cruise=30;vertical=max(vertical,4)
 say('雪橇领航中　·　WASD 接管，着陆后步行带路')
 }
 return {
 world,foot,navigate,map,rig,zoomBy(scale){if(foot.onFoot)foot.zoomBy(scale);else desiredZoom=clip(desiredZoom*scale,.58,1.86)},get viewName(){return ['跟随','远景','俯瞰'][curView]},get flying(){return air},get parking(){return parking},get position(){return foot.onFoot?foot.hero.position:p},get yaw(){return foot.onFoot?foot.yaw:heading},get journey(){return journey},get at(){return p},
 lookBy(x,y){if(foot.onFoot){foot.lookBy(x,y);return}if(drag)return;aimed=performance.now()+1250;orbit+=x*.0038;tilt=clip(tilt+y*.0032,-.31,1.1)},set(value){
 enabled=value;foot.enable(value);resetInput();document.body.classList.toggle('riding',enabled);drag=null
 renderer.shadowMap.enabled=enabled;renderer.shadowMap.type=T.PCFShadowMap
 camera.far=enabled?950:260;camera.near=enabled?.092:.05;camera.updateProjectionMatrix()
 if(enabled){if(!Number.isFinite(speed))start();cut=true}else{$('msg').style.opacity=0;auto=false;speed=0}
 },
 frame(t,dt){
 world.time=t;foot.wheel.tick(dt)
 if(foot.onFoot){foot.frame(t,dt);return}
 let n=Math.ceil(dt*100);for(let i=0;i<n;i++)update(dt/n)
 draw(t,dt)
 if(parking&&height<.092&&abs(speed)<.12&&!settle){speed=0;parking=false;fx.clear();fx.tick(p,t,0,heading,0,0,99,false);foot.leaveSled(heading);if(after){const dst=after;after=null;foot.guide(dst)}}
 },
 ...(DEBUGRIDE?{fast:x=>foot.fast(x),status:()=>({foot:foot.info(),pos:p.toArray(),index,elapsed,height,air,auto,speed,heading,nav:journey?.dest.id,done,assisted,calls:renderer.info.render.calls,tri:renderer.info.render.triangles}),
 shot(s,look,angle,mode,time,delta){
 if(!time){start(true)}
 if(s>0){if(s>1)fx.clear();this.advance(s)}
 orbit=look;tilt=angle;curView=mode;cut=true;drag={id:-10};draw(time,delta);drag=null
 return canvas.toDataURL('image/jpeg',.955).split(',')[1]
 },
 gates,
 advance(s){while(s>1e-6){let d=min(.01,s);update(d);s-=d}}}:{})
 }
}
