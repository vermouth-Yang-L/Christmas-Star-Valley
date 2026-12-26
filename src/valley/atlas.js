import {T,V,PI,clip,lights} from './kit'
import {ride} from './sleigh'
import {engine} from './origin/engine'
import {names} from './cast'
import {freeLook} from './freelook'
import {wonder} from './wonder'
import {points,poi,X,Z,D,H,radius} from './district'
import {atlas} from './directory'
import {touchDeck} from '../pocket/controls'
const mobile=typeof HANDHELD!=='undefined'&&HANDHELD
let phone
const $=id=>document.getElementById(id),canvas=$('world'),pad=$('pad'),guide=$('guide'),chart=$('chart')
const ctx=engine(canvas)
if(!ctx){$('boot').textContent='请使用支持 WebGL 2 的 Edge 或 Chrome 并开启硬件加速';throw Error('WebGL2')}
const {camera,renderer}=ctx,keys=new Set(),axis=[0,0]
let t=0,last=performance.now(),timeout,joystick,active=null,drift=0,showcase=null,shot=false
function say(v){if(mobile)v=v.replace('按 M 查看地图','点左上角查看地图').replace('按 Q 爬升，按 E 降低高度','按住升降键调整高度').replace('WASD 接管','推动摇杆接管').replace('按方向键','推动摇杆').replace('再按 F','再点互动键').replace('按 R','点菜单').replace('按 G','点投递').replace('按 F','点按');clearTimeout(timeout);$('msg').textContent=v;$('msg').style.opacity=1;timeout=setTimeout(()=>$('msg').style.opacity=0,2300)}
function resetInput(){phone?.reset();keys.clear();axis.fill(0);joystick=null;$('knob').style.transform='none'}
const sled=ride(ctx,keys,axis,say,null,resetInput),{world,foot}=sled
const {scene,palace}=world,{gifts,inn:inside}=palace
const fair=world.fair=wonder(ctx,say,()=>follow.release(),world,leave)
const paused=()=>guide.open||chart.open||!!active||!!phone?.paused
world.busy=paused
const follow=mobile?{tick(){},release(){},locked:false}:freeLook(canvas,(dx,dy,fire,button)=>{
 if(fair.active){if(fire)fair.click({button});else fair.look(dx,dy)}
 else if(fire){if(button===0)foot.onFoot&&foot.key('KeyF')}
 else sled.lookBy(dx,dy)
},()=>paused()||fair.blocked())
function interaction(v){
 resetInput();follow.release()
 document.body.classList.toggle('fair',v);$('wonder').hidden=!v
 palace.placards.visible=!v;if(v)foot.hero.visible=false
 $('msg').style.opacity=0
}
function leave(){fair.close();interaction(false)}
world.play=(site,q)=>{if(fair.open(site,q))interaction(true)}
$('toSnow').onclick=leave
const directory=atlas(sled,()=>{follow.release();resetInput()},say)
function navigate(site){
 if(!['foot','sled'].includes(foot.mode)||fair.active)return
 follow.release();resetInput();directory.route(site)
}
$('castle').onclick=()=>navigate(foot.bridge)
$('auroraGate').onclick=()=>navigate(poi('tree'))
$('goMap').onclick=directory.toggle
$('goWheel').onclick=()=>navigate(directory.wheel)
const count=()=>gifts.filter(g=>g.gift.opened).length
world.gift=site=>{
 const g=site.gift
 if(g.opened){if(t-g.start>1.06)inspect(g);return}
 g.opened=true;g.start=t;palace.bless(t);say(site.name+'　·　再按 F 近看玩偶')
}
function giftGuide(){
 const q=sled.position
 const goal=gifts.filter(o=>!o.gift.opened).sort((a,b)=>Math.hypot(q.x-a.x,q.z-a.z)-Math.hypot(q.x-b.x,q.z-b.z))[0]
 if(goal)foot.guide(goal)
 else{for(let {gift} of gifts){gift.opened=false;gift.start=-90}say('礼盒已重新包好')}
}
$('nextGift').onclick=giftGuide
$('exitHall').onclick=()=>foot.guide({kind:'walk',name:'雪场',tx:0,tz:76})
$('hallShot').onclick=()=>shot=true
world.outdoor=(dt,q)=>{
 palace.update(t,camera,q);fair.update(dt);directory.update(q,camera)
 if(foot.inHall){
 $('nextGift').textContent=count()===5?'重新包好':'下一份礼物　'+count()+'/5'
 $('hallShot').hidden=count()<5
 }
}
const music=new Audio(SONG);music.loop=true
$('sound').onclick=async()=>{if(music.paused){try{await music.play()}catch{say('请重新点击音乐按钮')}}else music.pause();$('slash').style.display=music.paused?'':'none'}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()?.catch(()=>say('请使用浏览器全屏功能'))}
function toggleGuide(){
 if(guide.open){guide.close();return}
 if(chart.open||active||fair.blocked())return
 follow.release();resetInput();fair.clear();guide.showModal()
}
$('guideKey').onclick=toggleGuide;$('closeGuide').onclick=toggleGuide
guide.onclick=e=>{if(e.target===guide)guide.close()}
addEventListener('keydown',e=>{
 const code=e.code
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(active){if(code==='Escape')close();e.stopImmediatePropagation();return}
 if(code==='KeyH'&&!e.repeat&&!fair.blocked()){e.preventDefault();e.stopImmediatePropagation();toggleGuide();return}
 if(code==='KeyM'&&!e.repeat&&!guide.open&&!fair.active){e.preventDefault();e.stopImmediatePropagation();directory.toggle();return}
 if(paused()){e.stopImmediatePropagation();return}
 if(code==='Escape'&&document.pointerLockElement){follow.release();e.stopImmediatePropagation();return}
 if(fair.active){
 if(!fair.blocked()&&code!=='KeyZ'&&code!=='KeyC')e.preventDefault()
 fair.key(e)
 if(!fair.active)e.stopImmediatePropagation()
 }else if(foot.inHall&&code==='KeyG'&&!e.repeat)giftGuide()
},true)
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',resetInput)
if(!mobile){
pad.hidden=!matchMedia('(pointer:coarse)').matches
pad.onpointerdown=e=>{joystick=e.pointerId;pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(joystick!==e.pointerId)return;let b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,d=Math.max(33,Math.hypot(x,y));axis[0]=x/d;axis[1]=-y/d;$('knob').style.transform='translate('+axis[0]*33+'px,'+(-axis[1]*33)+'px)'}
pad.onlostpointercapture=resetInput
}
const ray=new T.Raycaster()
function giftTap(e){
 if(!foot.inHall||fair.active||follow.locked||paused())return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},camera)
 let d=Infinity,hit
 for(let o of gifts){
 const g=o.gift,a=ray.intersectObjects([g.wrap,g.base,g.top],true)[0]
 if(a&&a.distance<d){d=a.distance;hit=o}
 }
 if(hit){if(Math.hypot(hit.x-sled.position.x,hit.z-sled.position.z)<3.58)world.gift(hit);else foot.guide(hit)}
}
if(!mobile)canvas.addEventListener('click',giftTap)
function stop(){follow.release()}
function inspect(p){
 stop();resetInput();active=p
 $('album').classList.add('open');$('name').textContent=names[p.id];$('num').textContent='0'+(1+p.id)
 // Use game stills for the collectible cards.
 const [frame,center]=[[4,65],[3,51],[5,50],[6,51],[7,69]][p.id]
 const photo=$('photo')
 photo.style.backgroundImage='url('+MOMENTS[frame]+')'
 photo.style.backgroundSize='auto 100%'
 photo.style.backgroundPosition=center+'% center'
 if(!showcase){
 const display=new T.WebGLRenderer({canvas:$('model'),antialias:true,alpha:true}),room=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.01,15)
 lights(room);room.add(new T.AmbientLight(0xffffff,.67));showcase={display,room,cam}
 }
 let {room}=showcase;room.add(p.doll);p.doll.rotation.y=0;drift=0;fitModel()
}
function fitModel(){if(!active)return;const {display,cam}=showcase,c=$('model');cam.aspect=c.clientWidth/c.clientHeight;cam.updateProjectionMatrix();cam.position.set(0,.903,Math.max(3.94,2.86/cam.aspect));display.setPixelRatio(Math.min(2,devicePixelRatio));display.setSize(c.clientWidth,c.clientHeight,false)}
$('model').onpointerdown=e=>{drift=e.clientX;$('model').setPointerCapture(e.pointerId)}
$('model').onpointermove=e=>{if(e.buttons&&active){active.doll.rotation.y+=(e.clientX-drift)*.015;drift=e.clientX}}
function close(){if(active){active.wrap.add(active.doll);active.doll.rotation.y=0;active=null;$('album').classList.remove('open')}}
$('back').onclick=close;

addEventListener('resize',fitModel)
function capture(){
 shot=false
 const photo=new T.PerspectiveCamera(49,16/9,.06,120)
 photo.position.set(0,H+2.55,D+11.55);photo.lookAt(0,H+3.52,D-2.3)
 const was=foot.hero.visible,ratio=renderer.getPixelRatio(),size=renderer.getSize(new T.Vector2())
 const saved=inside.gifts.map(g=>g.wrap.rotation.clone())
 try{
 foot.hero.visible=false;for(const g of inside.gifts)g.wrap.rotation.set(0,Math.atan2(-g.x,11.55-g.z)-g.root.rotation.y,0)
 renderer.setPixelRatio(1);renderer.setSize(2400,1350,false);renderer.render(scene,photo)
 const a=document.createElement('a');a.download='星河予你·圣诞合影.png';a.href=canvas.toDataURL('image/png');if(mobile)phone.save(a);else a.click()
 }finally{
 renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false);foot.hero.visible=was
 inside.gifts.forEach((g,i)=>g.wrap.rotation.copy(saved[i]));renderer.render(scene,camera)
 }
}
function frame(dt){
 follow.tick(dt)
 if(paused()){if(active)showcase.display.render(showcase.room,showcase.cam);return}
 t+=dt;world.time=t
 if(fair.active){foot.wheel.tick(dt);fair.update(dt)}
 else{sled.frame(t,dt);if(shot)capture()}
 phone?.refresh()
}
function loop(now){
 const dt=Math.max(.00001,(now-last)*.001);last=now
 if(!paused())ctx.measure(dt)
 frame(Math.min(.064,dt));requestAnimationFrame(loop)
}
sled.set(true)
if(mobile)phone=touchDeck({sled,canvas,axis,keys,resetInput,fair,world,foot,ctx,chart,guide,directory,leave,say,giftTap,paused})
if(DEBUGRIDE){window.game={sled,foot,world,fair,frame,keys,navigate,poi,directory,guide,go:n=>navigate(n==='castle'?foot.bridge:poi(n)),get count(){return count()}}}
if(!DEBUGRIDE||!window.freezeTime)loop(performance.now())
$('boot').style.opacity=0;setTimeout(()=>$('boot').hidden=true,600)
