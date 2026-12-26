import {V,Q,clip} from './kit'
import {X,Z,points,radius} from './district'
import {course} from './snowland'
const $=s=>document.getElementById(s),dist=(a,b)=>Math.hypot(a.tx-b.x,a.tz-b.z)
export function atlas(sled,release,say){
 const {world,foot}=sled,chart=$('chart'),list=$('sites'),map=$('atlasMap'),pen=map.getContext('2d')
 const wheel={id:'wheel',kind:'walk',name:'星愿摩天轮',tx:foot.wheel.start.x,tz:foot.wheel.start.z,landing:[-32,66]}
 const start={name:'初雪坡',kind:'walk',tx:1,tz:158,landing:[0,162],id:'start'}
 const lake={name:'月光冰湖',kind:'walk',tx:124,tz:6,id:'lake'}
 const sites=[foot.bridge,start,wheel,lake,...points]
 let markers=[]
 const hints=[...points,foot.bridge].map(site=>{let e=document.createElement('span');$('labels').append(e);e.hidden=true;return {site,e}})
 function route(site){
 if(!site)return
 if(chart.open)chart.close()
 if(site.id==='mount'||site.id==='room'){foot.guide(site.id);return}
 if(site.landing==null){
 if(site.kind==='play')site.landing=[X+2,Z+28]
 else if(site.id==='castle')site.landing=[0,87]
 }
 sled.navigate(site)
 }
 function draw(){
 let p=sled.position,q=sled.yaw,c=pen
 const uv=(x,z)=>[344+1.75*x,338+1.75*z]
 c.clearRect(0,0,688,688)
 const path=(arr,col,w)=>{c.beginPath();for(let {x,z} of arr)c.lineTo(...uv(x,z));c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 const spot=(x,z,r,col)=>{c.beginPath();c.arc(...uv(x,z),r,0,Q);c.fillStyle=col;c.fill()}
 const text=(x,z,txt,size=21)=>{c.font='bold '+size+'px Microsoft YaHei';c.textAlign='center';c.fillStyle='#ffefc6';c.fillText(txt,...uv(x,z))}
 for(let i=1;i<=4;i++){c.beginPath();c.arc(...uv(0,0),79*i,0,Q);c.strokeStyle='#e1f2ff1c';c.lineWidth=1.3;c.stroke()}
 c.setLineDash([7,6]);path(course.getSpacedPoints(212),'#71d7fd88',3);c.setLineDash([])
 spot(124,6,49,'#5ec6ed52');spot(X,Z,50,'#28bea18a')
 for(let [x,,z] of world.homes)spot(x,z,5,'#ebb979ab')
 path([{x:0,z:162},{x:0,z:10}],'#ffde9175',7)
 path([{x:0,z:162},{x:X,z:Z},{x:0,z:80},{x:-46,z:49},{x:X,z:Z}],'#ffde9175',4)
 c.fillStyle='#eac395';c.beginPath();for(let [x,z] of [[-37,7],[-37,-24],[-23,-10],[-14,-30],[-7,-17],[0,-44],[11,-17],[24,-29],[31,-12],[37,-23],[37,7]])c.lineTo(...uv(x,z));c.fill()
 text(0,-56,'星河城堡',23);text(-87,42,'星愿摩天轮');text(-103,103,'极光乐园',23);text(124,12,'冰湖');text(32,166,'初雪坡')
 text(0,-165,'N',24)
 for(let s of points)spot(s.tx,s.tz,4.4,'#ffeead')
 markers=[...sites]
 if(foot.onFoot){markers.push({name:'停放的雪橇',id:'mount',tx:sled.at.x,tz:sled.at.z});spot(sled.at.x,sled.at.z,11,'#ed705e')}
 c.save();c.translate(...uv(p.x,p.z));c.rotate(q);c.strokeStyle='#15213b';c.fillStyle='white';c.lineWidth=4;c.beginPath();c.moveTo(0,-19);c.lineTo(12,12);c.lineTo(0,7);c.lineTo(-12,12);c.closePath();c.stroke();c.fill();c.restore()
 list.replaceChildren()
 for(let s of markers){
 const b=document.createElement('button');b.dataset.id=s.id;b.innerHTML=s.name+'<small>'+Math.round(dist(s,p))+' m</small>';b.onclick=()=>route(s);list.appendChild(b)
 }
 $('routing').textContent=foot.onFoot?'选择地点，沿路步行前往':'选择地点，雪橇会领航到附近，降落后步行前往'
 }
 function toggle(){
 if(chart.open){chart.close();return}
 if(world.fair.active||!['foot','sled'].includes(foot.mode)){say('请先结束体验');return}
 release();draw();chart.showModal()
 }
 $('closeChart').onclick=toggle;chart.onclick=e=>{if(e.target===chart)chart.close()}
 map.onclick=e=>{
 const b=map.getBoundingClientRect(),p={x:((e.clientX-b.x)/b.width*688-344)/1.75,z:((e.clientY-b.y)/b.height*688-338)/1.75}
 const best=markers.slice().sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(dist(best,p)<32)route(best)
 }
 function update(p,cam){
 let seen=[]
 const target=foot.target||sled.journey?.dest
 for(let {e} of hints)e.hidden=true
 if(foot.mode==='wheel'||foot.inHall)return
 cam.updateMatrixWorld(true)
 for(let {site:s,e} of hints.slice().sort((a,b)=>Number(b.site===target)-Number(a.site===target)||dist(a.site,p)-dist(b.site,p))){
 let d=dist(s,p)
 if(d<4||d>(target===s?172:radius(p.x,p.z)<33?31:0))continue
 const v=V(s.x,s.id==='tree'?11:s.id==='castle'?10:s.id==='ferris'?9:3.53,s.z).project(cam)
 if(v.z<0||v.z>1||Math.abs(v.x)>.82||v.y<-.48||v.y>.61)continue
 const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
 if(x<175&&y<396||Math.abs(x-innerWidth*.5)<115&&Math.abs(y-innerHeight*.49)<125)continue
 if(seen.some(a=>Math.abs(a.x-x)<150&&Math.abs(a.y-y)<53))continue
 e.style.left=x+'px';e.style.top=y+'px';e.textContent=s.name+'  ·  '+Math.round(d)+' m';e.hidden=false;seen.push({x,y})
 if(seen.length>=3)break
 }
 }
 return {toggle,route,update,wheel}
}
