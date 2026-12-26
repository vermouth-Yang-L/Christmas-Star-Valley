import {clip} from './kit'
export function freeLook(canvas,turn,isBusy){
 const $=id=>document.getElementById(id)
 let locked=false,disabled=false,dx=0,dy=0,until=0,last=0,inside=false
 const refresh=()=>{
 locked=document.pointerLockElement===canvas
 document.body.classList.toggle('aiming',locked)
 $('lockLook').textContent=locked?'Esc 释放鼠标':disabled?'开启跟随':'锁定鼠标'
 $('lockLook').title='移动鼠标转向 · 单击锁定或按 C · Esc 释放 · Alt 暂停跟随'
 }
 const clear=()=>{dx=dy=0;inside=false}
 canvas.addEventListener('pointerenter',()=>inside=false)
 canvas.addEventListener('pointerleave',()=>{inside=false})
 document.addEventListener('pointerlockchange',()=>{clear();refresh()})
 function lock(){
 if(locked){document.exitPointerLock();return}
 if(disabled){disabled=false;refresh();return}
 try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
 }
 $('lockLook').onclick=lock
 addEventListener('blur',clear)
 addEventListener('keydown',e=>{
 if(isBusy()||e.target.matches('input,textarea')||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='KeyC'){e.preventDefault();lock()}
 if(e.code==='KeyZ'){if(locked)document.exitPointerLock();disabled=!disabled;clear();refresh()}
 })
 document.addEventListener('mousemove',e=>{
 if(disabled||isBusy()||e.altKey||(!locked&&(e.target!==canvas||e.buttons))){inside=false;return}
 const now=performance.now()
 if(!locked&&!inside){inside=true;last=now;return}
 last=now
 dx+=clip(e.movementX,-250,250)*(locked?1:.74);dy+=clip(e.movementY,-190,190)*(locked?1:.74);until=now+1300
 })
 canvas.addEventListener('pointerdown',e=>{
 if(locked){e.stopImmediatePropagation();if(!isBusy())turn(0,0,true,e.button)}
 },true)
 refresh()
 return {tick(dt){
 if(isBusy()){clear();return}
 let k=1-Math.exp(-dt*33),x=dx*k,y=dy*k;dx-=x;dy-=y
 if(Math.abs(x)+Math.abs(y)>.02)turn(x,y,false)
 },get locked(){return locked},release(){if(locked)document.exitPointerLock();clear()}}
}
