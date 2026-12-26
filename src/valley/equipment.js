export function equipment(items,getPlayer,setWeapon){
 const node=document.createElement('div')
 node.id='gear';node.hidden=true;document.getElementById('wonder').append(node)
 const names=items.map((item,i)=>{
 const n=document.createElement('div')
 n.innerHTML='<small>'+item.slot+'　'+item.tag+'</small><strong>'+item.name+'</strong>'
 n.style.setProperty('--tone',item.accent);node.append(n);return n
 })
 const center=document.createElement('p');node.append(center)
 let i=0,x=0,y=0
 function hover(n){
 i=(n+items.length)%items.length
 names.forEach((el,j)=>el.classList.toggle('picked',j===i))
 let {power,speed,range}=items[i].stats
 center.innerHTML='<b>松开 Q 装备</b>'+[power,speed,range].map((v,j)=>'<span>'+['威力','速度','射程'][j]+'<i style="--v:'+v+'%"></i></span>').join('')
 }
 addEventListener('mousemove',e=>{
 if(node.hidden)return
 x+=e.movementX;y+=e.movementY
 if(Math.hypot(x,y)>12)hover(Math.round(Math.atan2(x,-y)*2/Math.PI))
 })
 return {get opened(){return !node.hidden},open(){
 node.hidden=false;getPlayer().setWeaponWheelOpen(true);x=y=0;hover(getPlayer().getWeaponIndex())
 },close(apply=false){
 if(node.hidden)return
 node.hidden=true;getPlayer().setWeaponWheelOpen(false);if(apply)setWeapon(i)
 }}
}
