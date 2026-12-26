import {icon} from './icons'
import {WEAPONS} from '../valley/fair/open-world-player'
const $=id=>document.getElementById(id), call=id=>$(id).click()
const set=(id,x)=>{if($(id).textContent!==x)$(id).textContent=x}
const hide=(id,state)=>{if($(id).hidden!==!!state)$(id).hidden=!!state}
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
export function touchDeck({sled,canvas,axis,keys,resetInput,fair,world,foot,ctx,chart,guide,directory,leave,say,giftTap,paused}){
 const thumb=$('thumb'),puck=$('puck'),quick=$('quick'),photo=$('keepsake')
 const moving=new Map(),held=new Map()
 let driver=null,aim=false,mode='',sensitivity=1,tipTimer,barKey='',lastGap=0
 const qMode=()=>fair.active&&fair.mode==='quest'
 const act=code=>fair.key({code,repeat:false})
 const dismissTip=()=>{clearTimeout(tipTimer);$('firstTip').classList.add('gone')}
 tipTimer=setTimeout(dismissTip,7400)
 function joystick(e){
 if(driver!==e.pointerId)return
 const r=thumb.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 const distance=Math.hypot(dx,dy),limit=r.width*.346,k=clamp((distance/limit-.09)/.91,0,1)/Math.max(distance,.001)
 const x=dx*k,y=-dy*k
 puck.style.transform='translate('+limit*x+'px,'+(-limit*y)+'px)'
 thumb.classList.toggle('running',foot.onFoot&&distance>limit*.86)
 if(qMode())fair.moveStick(x,y)
 else{
 axis[0]=x;axis[1]=y
 if(foot.onFoot){if(distance>limit*.86)keys.add('ShiftLeft');else keys.delete('ShiftLeft')}
 }
 }
 function releaseMove(){
 driver=null;axis.fill(0);puck.style.transform='none';thumb.classList.remove('running','held')
 if(foot.onFoot)keys.delete('ShiftLeft')
 if(qMode())fair.moveStick(0,0)
 }
 thumb.onpointerdown=e=>{
 if(driver!==null||paused())return
 e.preventDefault();driver=e.pointerId;thumb.setPointerCapture(driver);thumb.classList.add('held');dismissTip();joystick(e)
 }
 thumb.onpointermove=joystick
 thumb.onlostpointercapture=thumb.onpointerup=thumb.onpointercancel=e=>{if(driver===e.pointerId)releaseMove()}
 function turn(dx,dy){
 const scale=sensitivity*clamp(750/innerWidth,.8,1.46)*1.77
 if(fair.active)fair.look(dx*scale,dy*scale)
 else sled.lookBy(dx*scale,dy*scale)
 }
 function gap(){
 let [a,b]=moving.values()
 return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0
 }
 canvas.onpointerdown=e=>{
 if(paused()||fair.blocked()||moving.size>1)return
 canvas.setPointerCapture(e.pointerId)
 moving.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0,start:performance.now()})
 if(moving.size===2){lastGap=gap();moving.forEach(a=>a.travel=99)}
 }
 canvas.onpointermove=e=>{
 const a=moving.get(e.pointerId)
 if(!a)return
 let dx=e.clientX-a.x,dy=e.clientY-a.y
 a.travel+=Math.hypot(dx,dy);a.x=e.clientX;a.y=e.clientY
 if(moving.size===2){
 const g=gap()
 if(lastGap>9&&g>9)(fair.active?fair:sled).zoomBy(clamp(lastGap/g,.66,1.54))
 lastGap=g;return
 }
 if(a.travel>3){dismissTip();turn(dx,dy)}
 }
 canvas.onpointerup=e=>{
 const a=moving.get(e.pointerId);moving.delete(e.pointerId)
 if(a&&a.travel<7&&!paused()&&!fair.blocked()){
 if(fair.active){
 if(qMode())return
 if(fair.mode==='tree'&&performance.now()-a.start>340)fair.spark(4)
 else fair.click(e)
 }
 else if(foot.inHall)giftTap(e)
 }
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>moving.delete(e.pointerId)
 canvas.oncontextmenu=e=>e.preventDefault()
 function action(id,title,glyph,fn,hold){
 const b=$(id),sign=title+'|'+glyph
 hide(id,!title)
 if(b.dataset.sign!==sign){
 b.dataset.sign=sign;b.innerHTML=(glyph?icon(glyph):'')+'<span>'+title+'</span>';b.setAttribute('aria-label',title)
 b.classList.toggle('wide',title.length>3)
 }
 b.fire=fn;b.continuous=hold
 }
 function unhold(id){
 const hold=held.get(id)
 if(hold){held.delete(id);hold.button.classList.remove('press');hold.release?.()}
 }
 for(let id of ['primary','second','third','aux','lift','sink','task']){
 const b=$(id)
 b.onpointerdown=e=>{
 if(paused()||fair.blocked()||!b.fire||b.classList.contains('press'))return
 e.preventDefault();dismissTip();b.setPointerCapture(e.pointerId);b.classList.add('press')
 const latch={button:b,x:e.clientX,y:e.clientY,release:b.continuous}
 held.set(e.pointerId,latch);b.fire()
 }
 b.onpointermove=e=>{
 const item=held.get(e.pointerId)
 if(!item||item.button!==b)return
 if(qMode()&&id==='primary')turn(e.clientX-item.x,e.clientY-item.y)
 item.x=e.clientX;item.y=e.clientY
 }
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>unhold(e.pointerId)
 }
 function reset(){
 releaseMove();moving.clear()
 for(let id of [...held.keys()])unhold(id)
 aim=false;fair.setAim(false);fair.setFire(false);fair.setBoost(false)
 $('third').classList.remove('selected')
 }
 const cancel=()=>{resetInput();fair.clear()}
 window.addEventListener('blur',cancel)
 window.addEventListener('resize',cancel)
 window.addEventListener('viewturn',cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
 function sheet(title,sub,choices,note=''){
 cancel();dismissTip()
 set('quickTitle',title);set('quickSub',sub);set('quickNote',note)
 $('choices').replaceChildren()
 for(let [name,fn,glyph,marked] of choices.filter(Boolean)){
 const b=document.createElement('button')
 b.innerHTML=(glyph?icon(glyph):'')+'<span>'+name+'</span>';b.classList.toggle('chosen',!!marked)
 b.onclick=()=>{quick.close();fn();refresh()}
 $('choices').appendChild(b)
 }
 $('choices').classList.toggle('four',choices.length===4)
 $('quick').showModal();quick.querySelector('.scroll').scrollTop=0
 }
 $('dismiss').onclick=()=>quick.close()
 quick.onclick=e=>{if(e.target===quick)quick.close()}
 const menuLink=(id,caption,ico)=>[caption,()=>call(id),ico]
 const gear=()=>sheet('选择装备','雪地挑战',WEAPONS.map((w,i)=>[w.name+'<em>'+w.tag+'</em>',()=>act('Digit'+(i+1)),'gear',fair.weapon===i]),'点按选择，按住攻击键并滑动可同时调整瞄准方向')
 function book(){
 const spells=['星河散开','万星归树','摘星','风雪','礼花','月光','环绕星树','星光相册','放飞心愿','极光派对']
 sheet('星树魔法','选择法术',spells.map((s,i)=>[s,()=>fair.spark(i),i===3?'snow':'star']).concat([['六大秘术',()=>act('KeyP'),'star'],['切换树色',()=>act('KeyM'),'gift']]))
 }
 function save(a){
 cancel();$('memoryPhoto').src=a.href;$('downloadPhoto').href=a.href;$('downloadPhoto').download=a.download
 photo.showModal()
 }
 world.save=save
 $('returnPhoto').onclick=()=>photo.close()
 photo.onclose=()=>{$('memoryPhoto').removeAttribute('src');$('downloadPhoto').removeAttribute('href')}
 function map(){
 cancel();dismissTip();directory.toggle();$('sites').scrollTop=0
 }
 function menu(){
 const canTravel=!fair.active&&['sled','foot'].includes(foot.mode)
 const items=[
 canTravel&&['全境地图',map,'map'],
 canTravel&&menuLink('auroraGate','极光乐园','star'),
 canTravel&&menuLink('castle','城堡大厅','gift'),
 !fair.active&&!foot.onFoot&&menuLink('tour',$('tour').textContent,'rush'),
 !fair.active&&!foot.onFoot&&menuLink('reset','回到起点','back'),
 !fair.active&&foot.mode==='foot'&&menuLink('toMount','找回雪橇','step'),
 !fair.active&&foot.mode==='foot'&&menuLink('toWheel','星愿摩天轮','star'),
 !fair.active&&foot.mode==='foot'&&menuLink('toRoom','圣诞小屋','bell'),
 !fair.active&&foot.mode==='foot'&&menuLink('toBench','附近长椅','seat'),
 foot.inHall&&menuLink('exitHall','走出城堡','back'),
 foot.inHall&&!$('hallShot').hidden&&menuLink('hallShot','保存合影','view'),
 foot.mode==='room'&&menuLink('outside','回雪地','back'),
 fair.active&&menuLink('photoSave','保存纪念照','view'),
 fair.active&&['结束体验',leave,'back'],
 ['镜头 · '+(sensitivity===1?'标准':sensitivity>1?'灵敏':'舒缓'),()=>{sensitivity=sensitivity===1?1.4:sensitivity>1?.67:1;say('已调整转向速度')},'aim'],
 ['音乐 · '+($('slash').style.display==='none'?'开':'关'),()=>call('sound'),'bell'],
 [parent.document.fullscreenElement?'退出全屏':'全屏显示',async()=>{try{await parent.goFull()}catch{say('当前浏览器可直接横握游玩')}},'view'],
 menuLink('guideKey','操作说明','snow')
 ]
 sheet('圣诞星谷','已暂停',items,$('best').textContent||'横握手机，左手移动，右手环顾')
 }
 $('menu').innerHTML=icon('menu');$('menu').onclick=menu
 $('lens').innerHTML=icon('view');$('lens').onclick=()=>{
 dismissTip()
 if(fair.active)call('photoSave')
 else{call(foot.onFoot?'pedCam':'view');say(foot.onFoot?(foot.first?'第一人称':'第三人称'):sled.viewName)}
 }
 $('miniMap').onclick=()=>{if(!fair.active&&['foot','sled'].includes(foot.mode))map();else if(qMode())gear();else menu()}
 $('scope').append($('map'))
 $('toSnow').textContent='结束体验'
 $('closeChart').textContent='返回'
 document.querySelector('#mapGrid p:last-child').textContent='上下滑动列表查看更多地点，推摇杆接管方向'
 $('chart').querySelector('small').textContent='全 境 导 览'
 function bar(id){
 const row=$('floatbar'),options=[...$('options').children]
 const state=id+options.map(b=>b.textContent+b.className).join()
 if(state===barKey)return
 barKey=state;row.replaceChildren()
 function add(title,fn,active=false){
 const b=document.createElement('button');b.textContent=title;b.onclick=fn;b.classList.toggle('chosen',active);row.appendChild(b)
 }
 const option=(i,label)=>{const b=options[i];if(b)add(label||b.textContent.replace(/ [GV]$/,''),()=>b.click(),b.classList.contains('selected'))}
 if(id==='tree'||id==='wish'){
 if(id==='wish')option(0)
 add('魔法册',book,true);add('许愿',()=>fair.spark(8));add('烟花',()=>fair.spark(4))
 add('六大秘术',()=>{[...$('options').children].at(-1).click()})
 }
 if(id==='show'){options.forEach((_,i)=>option(i))}
 if(id==='gallery'){
 option(0,'导入');option(1,'爱心');option(2,'画廊');option(3,'上一张');option(4);option(5,'下一张');option(6)
 }
 if(['horse','train','ferris','market'].includes(id))options.forEach((_,i)=>option(i))
 if(id==='fly')option(0)
 }
 function tools(){
 const a=$('pedAction'),id=fair.active?fair.mode:foot.mode
 if(id!==mode){
 mode=id;document.body.dataset.padMode=id
 reset();barKey=''
 if(fair.active||id!=='sled')dismissTip()
 }
 const quest=id==='quest',drive=id==='sled',walking=['foot','room'].includes(id),free=walking||drive
 const active=fair.active
 hide('thumb',!free&&!quest);hide('engineInfo',!drive);hide('altitude',!drive||!sled.flying||sled.parking)
 hide('miniMap',active&&!quest)
 hide('lens',false)
 hide('cluster',active&&!quest&&id!=='fly')
 hide('floatbar',!active||quest)
 hide('task',active||(!foot.inHall&&id!=='room'))
 if(drive){
 action('primary',sled.parking?'取消':sled.flying?'降落':'起飞',sled.parking?'back':sled.flying?'land':'fly',()=>call(sled.parking?'unseat':'take'))
 action('second',sled.parking?'':'冲刺','rush',()=>keys.add('ShiftLeft'),()=>keys.delete('ShiftLeft'))
 action('third',sled.parking?'':'下车','step',()=>call('unseat'))
 action('lift','上升','up',()=>keys.add('KeyQ'),()=>keys.delete('KeyQ'))
 action('sink','下降','down',()=>keys.add('KeyE'),()=>keys.delete('KeyE'))
 set('kph',$('speed').textContent);set('climb','↑ '+$('height').textContent+' m')
 $('energy').style.width=$('fuel').firstElementChild.style.width
 }else if(quest){
 action('primary','攻击','hit',()=>fair.setFire(true),()=>fair.setFire(false))
 action('second','跳跃','jump',()=>act('Space'))
 action('third','瞄准','aim',()=>{aim=!aim;fair.setAim(aim);$('third').classList.toggle('selected',aim)})
 action('aux','互动','star',()=>act('KeyE'))
 }else if(id==='fly'){
 action('primary','投递','gift',()=>act('KeyG'))
 action('second','加速','rush',()=>fair.setBoost(true),()=>fair.setBoost(false))
 hide('third',true)
 }else if(!active){
 const direct=!a.disabled&&!a.hidden
 const name=a.textContent.replace('停止带路','停下').replace('上雪橇','上车').replace('下摩天轮','下车')
 action('primary',direct?name:'跳跃',direct?(name.includes('礼盒')?'gift':name==='上车'?'step':'star'):'jump',()=>call(direct?'pedAction':'pedJump'))
 action('second',direct&&!$('pedJump').hidden&&walking?'跳跃':'','jump',()=>call('pedJump'))
 action('third',walking&&!$('rest').hidden?'坐下':'','seat',()=>call('rest'))
 if(foot.inHall)action('task',$('nextGift').textContent.replace('下一份礼物','找礼物'),'gift',()=>call('nextGift'))
 else if(id==='room')action('task','摇铃铛','bell',()=>call('ringBells'))
 }
 if(!quest)hide('aux',true)
 if(active)bar(id)
 }
 function refresh(){
 hide('deck',fair.blocked());if(fair.blocked())return
 tools()
 const id=mode,quest=id==='quest',drive=id==='sled'
 if($('lens').ariaLabel!==(fair.active?'拍照':'切换视角'))$('lens').setAttribute('aria-label',fair.active?'拍照':'切换视角')
 const canMap=['foot','sled'].includes(id)
 hide('map',!canMap)
 if(quest){$('scope').classList.add('toolIcon')}else $('scope').classList.remove('toolIcon')
 const label=quest?WEAPONS[fair.weapon]?.name:$('region').textContent.replace('星河城堡 · ','')
 set('localName',label||'圣诞星谷')
 const side=quest?'换装备':canMap?'地图':'菜单'
 if($('miniMap').dataset.link!==side){$('miniMap').dataset.link=side;$('miniMap').setAttribute('aria-label',canMap?'打开全境地图':side)}
 const route=drive?$('goal').textContent.replace('穿过金环开始计时','金环起点').replace('R 再来一局','菜单重玩')+' '+$('clock').textContent:fair.active?$('fairInfo').textContent.replace(/^E　/,'互动 · ').replace('按 G 投礼物','点投递').replace('点击重放','点按重放'):$('guideLabel').textContent.replace(/^G 寻找礼盒.*$/,'点礼盒拆礼物').replace(/　F$/,'').replace('M 地图　·　靠近设施互动','靠近设施即可互动')
 hide('direction',!drive);set('direction',$('needle').textContent);$('direction').style.transform=$('needle').style.transform
 set('tripText',route)
 hide('trip',!route.trim()||!drive&&!fair.active&&!foot.target&&!foot.inHall&&!['room','wheel'].includes(foot.mode)&&$('pedAction').disabled)
 }
 refresh()
 return {reset,refresh,save,get paused(){return quick.open||photo.open||document.hidden}}
}
