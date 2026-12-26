import {T,PI,group,box,ball,cyl,mat,mesh,ring,gold,warm} from './kit'
import {bake} from './team'
export function welcome(){
 const g=group(),red=mat(0xc40d26),ink=mat(0x19192f),snow=mat(0xf3faff),branch=mat(0x4d2a20)
 const pebble=new T.SphereGeometry(1,10,7)
 function dot(m,x,y,z,s){const o=mesh(g,pebble,m,x,y,z);o.scale.setScalar(s)}
 ball(g,snow,0,.868,0,.95,.943,.95);ball(g,snow,0,1.943,0,.72)
 for(let side of [-1,1]){
 dot(ink,side*.248,2.035,.682,.074);dot(red,side*.447,1.884,.544,.072)
 cyl(g,branch,side*1.014,1.348,0,.04,1.31,.072,7).rotation.z=-side*.987
 cyl(g,branch,side*1.366,1.747,.06,.024,.51,.052,7).rotation.z=-side*.22
 }
 for(let i=0;i<5;i++)dot(ink,(i-2)*.124,1.718+.016*(i-2)**2,.675-.008*(i-2)**2,.04)
 cyl(g,mat(0xf37719),0,1.916,.887,.016,.511,.121,10).rotation.x=PI/2
 cyl(g,ink,0,2.541,0,.842,.099,.842,24)
 cyl(g,ink,0,2.916,0,.481,.738,.552,20)
 cyl(g,red,0,2.72,0,.553,.204,.579,20)
 cyl(g,snow,0,3.293,0,.431,.057,.509,20)
 for(let i=0;i<3;i++)dot(ink,0,.526+i*.257,.939,.069)
 ring(g,.65,.14,red,0,1.484,0).rotation.x=PI/2
 box(g,red,.424,1.095,.801,.302,.91,.127).rotation.z=.213
 for(let i=0;i<3;i++)box(g,warm,.49-i*.019,.74+i*.093,.881,.3,.04,.036).rotation.z=.213
 for(let [x,z,size,c] of [[1.19,.54,.93,red],[1.84,.33,.61,mat(0x135951)],[-1.19,.26,.58,mat(0x1565ad)]]){
 box(g,c,x,size*.46,z,size,size,size)
 box(g,gold,x,size*.46,z,.166,size+.019,size+.021);box(g,gold,x,size*.46,z,size+.019,size+.021,.166)
 }
 bake(g);return g
}
export const friends=[[-9.8,145,1.08,.71],[10.8,133,1.16,-.72],[-13,116,1.23,.67],[84,49,1.09,.58],[-134,22,1.42,2.73],[150,8,1.24,-1.19],[-70,116,.91,1.22],[-125,-81,1.24,-.72],[106,-97,1.1,2.94],[-72,-129,1.15,-2.21]]
