// Integrated gameplay modules and effects under the MIT license in fair/LICENSE.
import {T,V,PI,Q,clip,mix,group,mesh,box,cyl,ball,ring,cream,warm,gold,star,halo} from './kit'
import {createMagicShow} from './fair/magic-show'
import {createFireworks} from './fair/fireworks'
import {createFiveElementsSpell} from './fair/five-elements-spell'
import {SPELL_MODES} from './fair/spell-modes'
import {createTreePhotos} from './fair/tree-photos'
import {createWinterFestival} from './fair/winter-festival'
import {createWorldLandmarks} from './fair/world-landmarks'
import {createWorldExpansion} from './fair/world-expansion'
import {createWorldFauna} from './fair/world-fauna'
import {createOpenWorldPlayer,WEAPONS} from './fair/open-world-player'
import {createSkySpectacle} from './fair/sky-spectacle'
import {createProceduralTextures} from './fair/textures'
import {createPointerMagic} from './fair/pointer-magic'
import {createStaticBatcher} from './fair/static-batcher'
import {square,lanterns} from './lightsquare'
import {X,Z,points,radius} from './district'
import {traveler} from './traveler'
import {equipment} from './equipment'
import {artisan} from './artisan'
import {mail} from './flymail'
import {bake} from './team'
const {sin,cos,hypot,abs,max,min,atan2}=Math
const $=id=>document.getElementById(id)
const text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const names=['翡翠','银霜','金辉','樱粉','幻彩']
const routes=['星树环线','全景巡航','乐园八字','极光云海']
const palettes=[0xffffff,0x8ecbff,0xffc365,0xff8cd6,0xab83ff]
const rowNames=['星河散开','万星归树','摘星','风雪','礼花','月光','旋转','星光画廊','许愿','派对']
export function wonder(ctx,say,release,world,leave){
 const {renderer,low}=ctx,canvas=renderer.domElement,phone=document.body.classList.contains('pocket')
 const scene=group(world.scene,X,0,Z),cam=new T.PerspectiveCamera(51,innerWidth/innerHeight,.08,900)
 const tex=createProceduralTextures(),fx=createFireworks(scene),magic=createMagicShow(scene)
 const expansion=createWorldExpansion(scene,tex),places=createWorldLandmarks(scene,tex),fauna=createWorldFauna(scene),festival=createWinterFestival(scene)
 const sky=createSkySpectacle(scene),plaza=square(scene,expansion,tex,places.train),paper=lanterns(scene)
 const decor=artisan(scene,expansion,fauna)
 const wand=createPointerMagic(scene,cam,canvas,()=>Math.min(8,cam.position.length()*.68))
 const batcher=createStaticBatcher([expansion.root,fauna.foxes[0].parent,places.colonnade.root],{sampleTimes:[.1,.3,.48,.7,.91]})
 const flight=mail(scene,fx,say);flight.root.visible=false
 fx.setViewer(cam);wand.setEnabled(false)
 let entry,cycleCar,modeTitle='',focusWheel=false
 const globalCam=new T.PerspectiveCamera(),offset=V(X,0,Z)
 const passenger=traveler(places.train.cars[1].mesh),rideSanta=passenger.root
 rideSanta.visible=false;rideSanta.position.set(0,.341,-.111);rideSanta.rotation.y=PI;rideSanta.scale.setScalar(.64)
 const wheelSeat=group(scene,0,-.67,1.08),wheelRider=traveler(wheelSeat)
 wheelSeat.visible=false;wheelRider.root.position.set(0,-.609,.016);wheelRider.root.rotation.y=PI;wheelRider.root.scale.setScalar(.521)
 for(let s of [-1,1]){
 cyl(wheelSeat,gold,s*.398,.12,0,.024,1.23)
 cyl(wheelSeat,gold,s*.398,.698,-.52,.032,1.12).rotation.x=PI/2
 }
 cyl(wheelSeat,0xb41d34,0,-.654,0,.471,.546,.396)
 ring(wheelSeat,.426,.024,gold,0,-.91,0).rotation.x=PI/2
 star(wheelSeat,0,-.663,.453,.14,warm)
 cyl(wheelSeat,0xb41d34,0,.729,0,.084,.235,.553)
 ring(wheelSeat,.54,.018,gold,0,.607,0).rotation.x=PI/2
 box(wheelSeat,0x8b1226,0,-.36,-.105,.659,.21,.295,.042)
 ring(wheelSeat,.479,.037,gold,0,-.378,0).rotation.x=PI/2
  for(let m of [fx,magic,festival])m.setQuality(low?'low':'medium')
 let items=MOMENTS.map((src,n)=>({src,id:'card'+n})),serial=0
 const photos=createTreePhotos(scene,items,{textures:tex,maxAnisotropy:4})
 let player=null,active=false,mode='tree',tab='tree',spell=null,index=0,layout='heart',palette=0,t=0,birth=0,pulse=0,spin=false,spinY=-.12,angle=0,pitch=0,range=22,scatter=0,targetScatter=0,frost=0,charge=0,route=0,fast=false,drag=null,muteLook=0,autoSlide=false,shot=false,view=0
 let firing=false
 const wheel=equipment(WEAPONS,()=>player,i=>{player.setWeapon(i);buttons()})
 const goals=new Set(),loot=[],released=()=>!$('viewer').hidden||!$('wishBox').hidden
 for(let [x,z] of [[1.45,5.7],[-7.8,7.6],[9.1,2],[-8.2,-6.4],[1.4,-10]]){
 const gift=group(scene,x,.52,z);box(gift,0x9f1431,0,0,0,.73,.68,.73,.056)
 box(gift,gold,0,0,0,.129,.688,.753);box(gift,gold,0,0,0,.753,.694,.129)
 star(gift,0,.67,0,.212,warm);halo(gift,0,.67,0,1.67,0xffba32,.96)
 bake(gift);gift.visible=false;loot.push(gift)
 }
 function event(e){
 if(e.type==='score'&&e.points)say((e.label||'命中')+'　+'+e.points)
 if(e.type==='stars')say('获得 '+e.stars+' 颗星')
 }
 const ray=new T.Raycaster(),cursor=new T.Vector2()
 function click(e){
 if(wheel.opened)return
 const locked=document.pointerLockElement===canvas
 cursor.set(locked?0:e.clientX/innerWidth*2-1,locked?0:1-e.clientY/innerHeight*2);ray.setFromCamera(cursor,cam)
 const r=ray.ray.clone();ray.ray.origin.add(offset)
 if(mode==='quest'){if(e.button===2)player.setAiming(true);else{firing=true;player.attack(t,cam)};return}
 if(mode==='show'&&spell?.isActive()){spell.tap(r.at(23,V()));return}
 if(phone&&mode==='show'){switchMode('show','show',index);return}
 if(mode==='gallery'||mode==='tree'){
 let pick=ray.intersectObjects(photos.frames,true).find(p=>p.object.userData.photoId)
 if(pick){if(mode==='tree')switchMode('gallery');index=max(0,items.findIndex(it=>it.id===pick.object.userData.photoId));large();return}
 }
 let hits=ray.intersectObjects(scene.children,true)
 for(let {object,point} of hits){
 const {interactive:id,animalIndex:n,worldLabel:label}=object.userData
 if(!id)continue
 point.sub(offset)
 if(n!=null){fauna.interact(id,n);magic.cast('pinch',t,point);return}
 if(id==='market'){decor.serve(t);return}
 if(id==='astrolabe')places.pulseAstrolabe(object.userData.astrolabeIndex)
 if(id==='sleighprop')return spark(4)
 if(id==='train'){places.train.boost();return}
 if(id==='gazebo'){places.gazebo.pulse();wish();return}
 expansion.trigger(id);if(label)say(label)
 fx.burstAt(t,point.clone().add(V(0,2,0)),0xffc653,.58);return
 }
 fx.burstAt(t,r.at(16,V()),[0xffb436,0x87f5ff,0xff8fc3][Math.floor(t)%3],.95)
 }
 function color(){
 return palette===4?new T.Color().setHSL((t*.11)%1,.82,.72):palettes[palette]
 }
 function spark(which){
 pulse=1
 const kind=['scatter','gather','pinch','wind','fireworks','moon','rotate','photo','lantern','wish'][which]
 magic.cast(kind,t)
 if(which<2)targetScatter=which===0?1:0
 if(which===2)fx.burstAt(t,V(0,11,0),0xffe47f,1.1)
 if(which===3)frost=5
 if(which===4)fx.spectacle(t)
 if(which===5){plaza.light.color.set(0x7bb7ff);frost=8}
 if(which===6)spin=!spin
 if(which===7)switchMode('gallery')
 if(which===8)wish()
 if(which===9){places.triggerParty();expansion.trigger('carousel');expansion.trigger('ferris');fx.spectacle(t);palette=4}
 }
 function wish(){
 release();$('wishBox').hidden=false;$('wishText').focus();clear()
 }
 $('noWish').onclick=()=>$('wishBox').hidden=true
 $('wishPaper').onsubmit=e=>{e.preventDefault();let msg=$('wishText').value.trim();if(!msg)return
 $('wishBox').hidden=true;$('wishText').blur();switchMode('wish','tree');paper.launch(msg,t);magic.cast('lantern',t);pulse=1}
 function cast(i){
 index=i
 if(spell&&spell.mode.id!==SPELL_MODES[i].id){spell.dispose();spell=null}
 if(!spell)spell=createFiveElementsSpell(scene,{fireworks:fx,mode:SPELL_MODES[i].id})
 spell.setPhotos(items,{anisotropy:4});spell.cast(t);pulse=1
 }
 function clear(){if(phone)wand.reset();wheel.close();firing=false;if(player){player.clearKeys();player.setAiming(false)}fast=false;drag=null;charge=0}
 function selectPhoto(n){index=(n+items.length)%items.length;photos.setSelected(items[index].id);if(!$('viewer').hidden)$('largePic').src=items[index].src}
 function large(){release();$('largePic').src=items[index].src;$('viewer').hidden=false}
 $('closePic').onclick=()=>$('viewer').hidden=true
 $('ownPics').onchange=async e=>{
 const files=Array.from(e.target.files).slice(0,10)
 if(!files.length)return
 const cards=[]
 for(let f of files)try{
 let b=await createImageBitmap(f)
 let c=document.createElement('canvas'),s=Math.min(1,1500/Math.max(b.width,b.height))
 c.width=Math.max(1,Math.round(b.width*s));c.height=Math.max(1,Math.round(b.height*s));c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close()
 cards.push({id:'mine'+(++serial),src:c.toDataURL('image/jpeg',.91)})
 }catch{}
 if(cards.length){items=Array.from({length:10},(_,i)=>({...cards[i%cards.length],id:'wall'+(++serial)}));photos.setItems(items);selectPhoto(0);say('照片只在当前页面展示，关闭后清除')}
 else say('请选取 JPG、PNG 或 WebP 照片')
 e.target.value=''
 }
 function switchMode(next,category=next,n=0){
 clear();release();$("msg").style.opacity=0
 if(mode==='quest'&&player){player.setExploreActive(false);player.hero.parent.visible=false}
 if(spell)spell.stop()
 mode=next;wand.setEnabled(['tree','show','wish'].includes(mode));tab=category;birth=t;angle=pitch=0;index=0;spin=false;view=0;autoSlide=false;range=22;targetScatter=0
 muteLook=performance.now()+360
 photos.setGalleryMode(false);photos.setHeartWallMode(false);photos.setSelected(null)
 rideSanta.visible=mode==='train';flight.root.visible=mode==='fly'
 document.body.classList.toggle('shooting',mode==='quest')
 if(mode==='quest'){
 if(!player)player=createOpenWorldPlayer(scene,tex,{fireworks:fx,magicShow:magic,onEvent:event})
 player.hero.parent.visible=true;player.spawn(entry.x-X,entry.z-Z,atan2(X-entry.x,entry.z-Z));player.setExploreActive(true);player.setWeapon(1)
 }
 if(mode==='gallery'){
 layout='heart';photos.setHeartWallMode(true);selectPhoto(0)
 }
 if(mode==='fly'){route=n;flight.reset(n)}
 if(mode==='show')cast(n)
 if(mode==='horse')expansion.trigger('carousel')
 if(mode==='train')places.train.boost()
 if(mode==='ferris'){expansion.trigger('ferris');cycleCar=expansion.gondolas.reduce((a,b)=>a.getWorldPosition(V()).y<b.getWorldPosition(V()).y?a:b)
 for(let child of cycleCar.children.slice(1,5)){child.userData.shutter=true;child.visible=false}
 cycleCar.add(wheelSeat);wheelSeat.visible=true
 }
 if(mode==='market')decor.serve(t)
 for(let o of loot)o.visible=mode==='quest'&&!goals.has(loot.indexOf(o))
 buttons()
 }
 function interact(){
 let lm=player.getNearestInteractable()
 if(!lm){player.attack(t,cam);return}
 const k=lm.id
 expansion.trigger(k);pulse=1
 if(k==='carousel')return switchMode('horse','park')
 if(k==='gazebo')return wish()
 if(k==='campfire'||k==='market')player.boostStamina(65)
 if(k==='tree'||k==='palace'||k==='ferris')fx.spectacle(t)
 magic.cast('gift',t,player.hero.position);say(lm.name+' · '+lm.action)
 }
 function buttons(){
 const row=$('options');row.replaceChildren()
 const add=(name,fn,on=false,id='')=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{muteLook=performance.now()+330;fn()};b.classList.toggle('selected',on);if(id)b.id=id;row.appendChild(b);return b}
 for(let btn of $('modes').children){btn.classList.toggle('selected',tab===btn.dataset.tab);btn.onclick=()=>switchMode(btn.dataset.tab)}
 let hint='移动鼠标环顾　·　C 锁定　·　Z 暂停跟随　·　F 结束互动'
 if(tab==='tree'){
 if(mode==='wish')add('回到星树',()=>switchMode('tree'))
 add('换装 · '+names[palette],()=>{palette=(palette+1)%5;pulse=1;buttons()})
 add('星河散开',()=>spark(0));add('万星归树',()=>spark(1));add('许愿灯',wish)
 add('放烟花',()=>spark(4));add('极光派对',()=>spark(9));add('六大秘术',()=>switchMode('show'))
 hint='数字键 1–0 施法　·　长按聚星，松开放烟花　·　滚轮缩放　·　C 锁定鼠标　·　Z 暂停跟随'
 }
 if(tab==='show'){
 SPELL_MODES.forEach((s,i)=>add(s.name,()=>switchMode('show','show',i),index===i))
 hint='选择秘术或按 1–6 播放　·　点击画面追加星光　·　可使用相册里的个人照片'
 }
 if(tab==='park'){
 if(mode==='fly'){
 add('航线 · '+routes[route],()=>switchMode('fly','park',(route+1)%4))
 add('投礼物 G',()=>flight.deliver(t))
 hint='1–4 切换航线　·　接近金环按 G 投递　·　Shift 加速'
 }else if(mode==='market'){add('领取热可可',()=>{decor.serve(t);expansion.trigger('market');magic.cast('gift',t,V(16,1.76,6));say('热可可送到，星能已补满');player?.boostStamina(100)})}
 else if(mode!=='park'){
 add('换视角 V',()=>view=1-view)
 add('加速',()=>mode==='horse'?expansion.trigger('carousel'):mode==='ferris'?expansion.trigger('ferris'):places.train.boost())
 hint='V 切换观景视角　·　移动鼠标环顾　·　点击加速'
 }
 }
 if(tab==='quest'){
 WEAPONS.forEach((w,i)=>add((i+1)+' '+w.name,()=>{player.setWeapon(i);buttons()},i===player.getWeaponIndex()))
 add('跳跃',()=>player.jump());add('攻击 J',()=>player.attack(t,cam));add('互动 E',interact)
 hint='WASD 走动　Shift 冲刺　空格二段跳　右键瞄准　左键攻击　按住 Q 选择装备　靠近星礼自动拾取'
 }
 if(tab==='gallery'){
 add('导入照片',()=>{release();$('ownPics').click()})
 add('爱心墙',()=>{layout='heart';photos.setHeartWallMode(true);buttons()},layout==='heart')
 add('弧形画廊',()=>{layout='arc';photos.setGalleryMode(true);buttons()},layout==='arc')
 add('上一张',()=>selectPhoto(index-1));add('放大',large);add('下一张',()=>selectPhoto(index+1))
 add(autoSlide?'暂停':'放映',()=>{autoSlide=!autoSlide;if(autoSlide){layout='arc';photos.setGalleryMode(true)}birth=t;buttons()})
 hint='照片只在本机当前页面展示　·　← → 切换　·　Enter 放大　·　Esc 关闭'
 }
 text('fairTip',hint)
 }
 function look(dx,dy){
 if(!active||wheel.opened||released()||(!phone&&performance.now()<muteLook))return
 if(mode==='quest')player.addLookDelta(dx,dy)
 else{angle+=dx*.0032;pitch=clip(pitch+dy*.0026,-.46,.88)}
 }
 function key(e){
 if(!active)return
 if(released()){
 if(e.code==='Escape'){$('viewer').hidden=$('wishBox').hidden=true;$('wishText').blur()}
 if(!$('viewer').hidden&&e.code.startsWith('Arrow'))selectPhoto(index+(e.code==='ArrowRight'?1:-1))
 return
 }
 const code=e.code,n=Number(code.at(-1))
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(code==='ShiftLeft'||code==='ShiftRight')fast=true
 if(mode==='quest'){
 const k=code.startsWith('Shift')?'shift':code.slice(3).toLowerCase();player.setKey(k,true)
 if(!e.repeat&&code==='Space')player.jump()
 if(code==='KeyJ')player.attack(t,cam)
 if(code==='KeyE'&&!e.repeat)interact()
 if(code==='KeyQ'&&!e.repeat)wheel.open()
 }
 if(e.repeat)return
 if(code.startsWith('Digit')){
 if(mode==='quest'&&n>0&&n<=4){player.setWeapon(n-1);buttons()}
 else if(mode==='fly'&&n>0&&n<=4)switchMode('fly','park',n-1)
 else if(mode==='show'&&n>0&&n<=6)switchMode('show','show',n-1)
 else if(tab==='tree'){spark((n+9)%10);if(tab==='tree')say(rowNames[(n+9)%10])}
 }
 if(code==='KeyG'&&mode==='fly')flight.deliver(t)
 else if(code==='KeyG'&&tab==='tree')switchMode('gallery')
 if(code==='KeyV')view=1-view
 if(mode==='gallery'){
 if(code==='ArrowLeft'||code==='ArrowRight')selectPhoto(index+(code==='ArrowRight'?1:-1))
 if(code==='Enter')large()
 }
 if(code==='KeyP'&&tab==='tree')switchMode('show','show',5)
 if(code==='KeyM'){palette=(palette+1)%5;pulse=1;buttons()}
 if(code==='KeyF'||code==='Escape'&&!document.pointerLockElement)leave()
 }
 addEventListener('keyup',e=>{if(!active)return;if(e.code==='KeyQ')wheel.close(true);if(e.code.startsWith('Shift'))fast=false
 if(player)player.setKey(e.code.startsWith('Shift')?'shift':e.code.slice(3).toLowerCase(),false)})
 addEventListener('blur',clear)
 canvas.addEventListener('contextmenu',e=>{if(active)e.preventDefault()})
 canvas.addEventListener('wheel',e=>{if(active){e.preventDefault();if(mode==="quest"){if(!wheel.opened){player.cycleWeapon(Math.sign(e.deltaY));buttons()}return}range=clip(range+e.deltaY*.013,10,53)}},{passive:false})
 canvas.addEventListener('pointerdown',e=>{
 if(phone||!active||wheel.opened||released())return
 if(e.button===2&&mode==='quest'){player.setAiming(true);return}
 if(e.button!==0)return
 if(mode==='quest'){player.attack(t,cam);firing=e.pointerType==='mouse'}
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
 if(!drag||!active||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(hypot(dx,dy)>3)drag.moved=true
 if(drag.moved){look(dx*1.46,dy*1.46);drag.x=e.clientX;drag.y=e.clientY}
 })
 canvas.addEventListener('pointerup',e=>{
 if(phone)return
 if(active&&drag&&!drag.moved&&mode!=='quest')click(e)
 drag=null;firing=false;player?.setAiming(false)
 })
 if(!phone)canvas.addEventListener('pointercancel',clear)
 if(!phone)addEventListener('pointerup',()=>{firing=false;player?.setAiming(false)})
 document.addEventListener('pointerlockchange',()=>{firing=false;player?.setAiming(false)})
 const stick=$('playStick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
 if(!stick.hasPointerCapture(e.pointerId))return
 let b=stick.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
 let r=max(30,hypot(x,y));stick.firstElementChild.style.transform='translate('+30*x/r+'px,'+30*y/r+'px)'
 ;['w','s','a','d','shift'].forEach((k,i)=>player.setKey(k,[y< -8,y>8,x< -8,x>8,r>40][i]))
 }
 stick.onlostpointercapture=()=>{player?.clearKeys();stick.firstElementChild.style.transform='none'}
 $('photoSave').onclick=()=>shot=true
 function update(dt){
 if(!active){
 cam.copy(ctx.camera);cam.position.sub(offset);cam.updateMatrixWorld(true)
 fauna.foxes[0].parent.visible=cam.position.length()<55
 }
 t+=dt;const age=t-birth,ratio=renderer.getPixelRatio()
 const portrait=innerWidth<innerHeight
 cam.aspect=innerWidth/innerHeight
 let info='星树广场　·　'+names[palette],eye=V(),at=V(0,6,0),fov=49,special=false
 let face=angle+spinY+(spin?age*.29:0)
 function orbit(radius,y,az=face,center=at){
 const b=pitch*.8
 eye.copy(center).add(V(-radius*sin(az)*cos(b),y+radius*sin(b),radius*cos(az)*cos(b)))
 }
 pulse*=Math.exp(-dt*1.22);frost=max(0,frost-dt)
 if(frost<=0)plaza.light.color.set(0xffeff5)
 scatter=mix(scatter,targetScatter,1-Math.exp(-dt*2.3))
 plaza.tree.style(color(),scatter);plaza.tree.update(t,pulse>.15?-Math.log(pulse):0,0)
 magic.update(t,dt,frost*.2,ratio);fx.update(t,ratio)
 places.update(t,dt);expansion.update(t,dt,{pulse});fauna.update(t,dt)
 sky.update(t,{pixelRatio:ratio,pulse});paper.update(t,mode==='wish'||mode==='tree');batcher.update(dt)
 festival.setSkyTextSuppressed(mode==='show'||mode==='gallery')
 festival.update(t,dt,{pulse,camera:cam,pixelRatio:ratio})
 photos.update(t,dt,{scatter,pulse,pixelRatio:ratio})
 if(!active){plaza.update(t,dt,cam,'walk',0);decor.update(cam,t,'walk');return}
 if(mode==='quest'){
 player.update(t,dt,cam);if(firing&&!wheel.opened)player.attack(t,cam)
 const stats=player.getStats(),lm=player.getNearestInteractable()
 special=true
 loot.forEach((o,i)=>{if(!o.visible)return;o.rotation.y+=dt*1.52;o.position.y=.64+.119*sin(t*2.67+i)
 if(o.position.distanceTo(player.hero.position)<1.89){
 o.visible=false;goals.add(i);magic.cast('gift',t,o.position);fx.burstAt(t,o.position.clone().add(V(0,1,0)),0xffba38,.62)
 if(goals.size===5){fx.spectacle(t);say('五份星礼已集齐！')}else say('拾取星礼 '+goals.size+' / 5')
 }})
 player.renderRadar($('scan'),loot,goals)
 info=lm?'E　'+lm.action:stats.weapon.name+'　·　'+stats.score+' 分　·　'+stats.combo+' 连击'
 text('score','星礼 '+goals.size+'/5　★ '+stats.stars+'　体力 '+stats.stamina)
 }else if(mode==='fly'){
 info=flight.update(t,dt,cam,angle,pitch,fast)
 cam.fov=portrait?74:60;special=true
 }else if(mode==='show'&&spell){
 let events=spell.update(t,dt,{camera:cam,pixelRatio:ratio})||[]
 if(events.includes('impact')){pulse=1;fx.burstAt(t,V(0,13,0),0xffdb66,1.21)}
 if(events.includes('finale'))fx.spectacle(t)
 const shot=spell.getShot(t)
 if(shot){eye.copy(shot.pos);at.copy(shot.target);fov=shot.fov}
 else orbit(23,2)
 info=SPELL_MODES[index].name+'　·　'+(shot?'施法中':'点击重放')
 }else if(mode==='wish'){
 const y=min(18,age*1.08+1.94);at.set(0,y,6-min(age,15)*.14);orbit(6+min(age*.51,12),-.28,angle);info='心愿升空'
 }else if(mode==='gallery'){
 if(autoSlide&&age>3.15){selectPhoto(index+1);birth=t}
 const frame=layout==='heart'?photos.getHeartWallCameraView():photos.getCameraView(cam,items[index].id)
 eye.copy(frame.position);at.copy(frame.target);fov=layout==='heart'?45:44
 info='星光相册　·　'+(index+1)+' / '+items.length
 }else if(mode==='train'){
 const train=places.train,a=train.getAngle()-.138
 passenger.pose(t,dt,0,1)
 at.set(13.4*cos(a),1.12,13.4*sin(a));orbit(5.96,3.16,angle-PI/2-a+.69)
 if(view){eye.set(13.4*cos(a),2.47,13.4*sin(a));at.set(12.8*cos(a+.54+angle),1.68-pitch,12.8*sin(a+.54+angle))}
 info='极地列车　·　'+(view?'驾驶室':'车外')
 }else if(mode==='horse'){
 plaza.model.getWorldPosition(at);at.sub(offset);const center=expansion.carouselGroup.position
 const a=atan2(at.x-center.x,at.z-center.z);at.y+=.43
 orbit(4,1.16,-a+angle+.6)
 if(view){eye.copy(at).add(V(0,.681,0));at.add(V(4*sin(a+PI/2+angle),.34-pitch*2,4*cos(a+PI/2+angle)))}
 info='旋转木马　·　'+(view?'骑乘':'跟随')
 }else if(mode==='ferris'){
 wheelSeat.visible=!view;wheelRider.pose(t,dt,0,1);wheelSeat.getWorldPosition(at);at.sub(offset);at.y-=.03
 if(view){eye.copy(at).add(V(-.22,.51,.53));at.copy(eye).add(V(sin(angle-.52),-.19-pitch,cos(angle-.52)))}
 else orbit(3.93,.59,angle+.02)
 info='极光摩天轮　·　'+Math.round(at.y)+' m'
 }else if(mode==='market'){
 at.set(17.25,1.34,4.14);orbit(7.69,1.45,1.16+angle);info='极地集市　·　热可可'
 }else if(mode==='park'){at.set(0,3,-1);orbit(34,14,face+.13*sin(age*.35));info='极光游乐场'}
 else orbit(range,1.4+.6*sin(t*.29))
 if(!special){
 cam.position.copy(eye);cam.lookAt(at)
 cam.fov=clip(fov+(portrait?min(44,(1/cam.aspect-1)*35):0),32,106)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 plaza.update(t,dt,cam,mode,view);decor.update(cam,t,mode);wand.update(dt,ratio)
 globalCam.copy(cam);globalCam.position.add(offset);globalCam.updateMatrixWorld(true)
 world.update(world.time,globalCam,globalCam.position,world.wheel.phase)
 renderer.render(world.scene,globalCam)
 if(shot){
 shot=false;let a=document.createElement('a');a.href=canvas.toDataURL('image/jpeg',.96);a.download='星河予你-'+$('zone').textContent+'-'+Date.now()+'.jpg';if(phone)world.save(a);else{a.click();say('已生成纪念照')}
 }
 text('fairInfo',info);text('zone',modeTitle)
 }
 function close(){
 active=false;clear();wand.setEnabled(false);flight.root.visible=rideSanta.visible=false
 wheelSeat.visible=false;cycleCar?.children.forEach(o=>{if(o.userData.shutter)o.visible=true})
 if(player){player.setExploreActive(false);player.hero.parent.visible=false}
 for(let o of loot)o.visible=false
 spell?.stop();mode='walk';targetScatter=0
 photos.setGalleryMode(false);photos.setHeartWallMode(false);photos.setSelected(null)
 $('viewer').hidden=$('wishBox').hidden=true;document.body.classList.remove('shooting')
 }
 function animal(q){
 let best,dist=2.43
 for(let [species,list] of [['fox',fauna.foxes],['bunny',fauna.bunnies],['penguin',fauna.penguins],['reindeer',fauna.reindeer]]){
 list.forEach((o,i)=>{let x=X+o.position.x,z=Z+o.position.z,d=hypot(x-q.x,z-q.z)
 if(d<dist){dist=d;best={kind:'play',id:'animal',name:'摸摸'+({fox:'小狐狸',bunny:'兔子',penguin:'企鹅',reindeer:'小鹿'})[species],species,i,x,z}}})
 }
 return best
 }
 function open(site,q){
 const id=site.id
 const at=V(site.x-X,2,site.z-Z)
 if(['clock','snowman','campfire','windmill','ginger','astro','astro2','animal'].includes(id)){
 const flash={clock:'钟楼亮起，烟花升空',snowman:'雪人向你蹦蹦跳跳地打招呼',campfire:'姜饼人围着篝火跳舞',windmill:'风车加速，洒下星光',ginger:'收到一块星星姜饼',astro:'星盘共鸣',astro2:'星盘共鸣',animal:site.name}
 if(id==='animal')fauna.interact(site.species,site.i)
 if(id==='clock')fx.spectacle(t)
 if(id==='astro'||id==='astro2')places.pulseAstrolabe(id==='astro'?0:2)
 expansion.trigger(id==='clock'?'clocktower':id);magic.cast('gift',t,at);pulse=1
 fx.burstAt(t,at,0xffc775,.41);say(flash[id]);return false
 }
 entry=q;active=true;modeTitle=site.name;fauna.foxes[0].parent.visible=true
 switchMode(id==='wish'?'tree':id,['train','horse','fly','market','ferris'].includes(id)?'park':id==='wish'?'tree':id)
 if(id==='wish'){places.gazebo.pulse();wish()}
 return true
 }
 return {update,key,look,click,clear,moveStick(x,y){player?.moveStick(x,y)},setAim(on){player?.setAiming(on)},setFire(on){firing=on;if(on)player?.attack(t,cam)},setBoost(on){fast=on},zoomBy(scale){range=clip(range*scale,10,53)},get weapon(){return player?.getWeaponIndex()},spark,blocked:released,open,close,animal,get mode(){return mode},get active(){return active},
 inspect(){return {t,mode,tab,info:$('fairInfo').textContent,camera:globalCam.position.toArray(),calls:renderer.info.render.calls}}}
}
