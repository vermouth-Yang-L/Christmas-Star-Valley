import {T,V,Q,PI,clip,mix,group,cyl,box,ball,mat,lit,ring,brass,gold,cream,ruby,eye,shadow} from './kit'
import {pilot,bake} from './team'
const {sin,cos,abs}=Math
export function traveler(parent){
 const root=group(parent),pivot=group(root),body=group(pivot,0,-.18,.12),face=pilot(body,true)
 const coat=mat(0xeb1423,.06,.62),boot=mat(0x281826,.14,.4),legs=[],arms=[]
 pivot.scale.setScalar(.856)
 const skirt=group(body)
 cyl(skirt,coat,0,.998,-.119,.41,.374,.501).scale.z=.816
 cyl(skirt,cream,0,.824,-.119,.502,.094,.505).scale.z=.819
 for(let i=0;i<2;i++)ball(skirt,gold,0,1.362+.17*i,-.451,.04)
 for(let s of [-1,1]){
 const arm=group(body,.426*s,1.511,-.128)
 ball(arm,coat,0,-.169,0,.156,.324,.165)
 const fore=group(arm,0,-.336,0)
 ball(fore,coat,0,-.117,0,.144,.22,.145)
 cyl(fore,cream,0,-.216,0,.154,.096)
 ball(fore,boot,0,-.341,0,.127,.154,.151);ball(fore,boot,-.083*s,-.307,-.091,.066,.093,.071)
 cyl(fore,gold,0,-.151,0,.145,.014)
 for(let n=0;n<10;n++)ball(fore,cream,.132*cos(Q*n/10),-.222,.132*sin(Q*n/10),.038,.054,.039)
 bake(fore);arms.push({s,arm,fore})
 const thigh=group(pivot,s*.211,.805,0),shin=group(thigh,0,-.36,0)
 ball(thigh,coat,0,-.162,0,.185,.298,.199)
 cyl(shin,boot,0,-.16,0,.166,.39,.141)
 cyl(shin,brass,0,-.057,0,.179,.052)
 ball(shin,boot,0,-.345,-.074,.168,.119,.258)
 box(shin,eye,0,-.427,-.077,.332,.057,.448,.027)
 cyl(shin,cream,0,-.011,0,.182,.055)
 box(shin,gold,s*.155,-.122,.016,.037,.062,.084,.011)
 bake(shin);legs.push({s,thigh,shin})
 }
 bake(skirt)
 root.traverse(o=>{if(o.isMesh)o.castShadow=true})
 let phase=0,motion=0
 function pose(t,dt,v=0,sit=0,jump=0,floor=false){
 phase+=v*dt*2.83;motion=mix(motion,clip(v*.5,0,1)*(1-sit),1-Math.exp(-14*dt))
 let stride=sin(phase)*motion
 pivot.position.y=.014+abs(stride)*.052-.084*sit
 body.rotation.y=-stride*.108;body.rotation.x=-.086*motion+.061*sit
 body.position.y=-.18+.009*cos(t*2.9)
 face(t,.054*sin(phase)*motion+.086*sin(.76*t))
 for(let {s,thigh,shin} of legs){
 let curl=Math.max(0,cos(phase)*s)*motion
 thigh.rotation.x=mix(.77*s*stride+.225*curl+jump*(.52+.28*s),floor?1.61:1.52,sit)
 shin.rotation.x=mix(-.79*curl-.046-.61*jump,floor?-.146:-1.48,sit)
 }
 for(let {s,arm,fore} of arms){
 arm.rotation.x=mix(-s*stride*.62-.09,.51,sit)
 arm.rotation.z=s*(.15+jump*.87+.037*sin(t*2.61));fore.rotation.x=.33+.58*sit
 }
 }
 return {root,pose}
}
export function bench(parent,x,y,z,angle,inside=false){
 const g=group(parent,x,y,z);g.rotation.y=angle
 const oak=mat(0x642721),dark=mat(0x281829),trim=mat(0xfac05b,.47,.29)
 for(let s of [-1,1]){
 for(let d of [-1,1])box(g,dark,s*.95,.231,d*.236,.116,.501,.118)
 box(g,oak,s*1.091,.619,0,.13,.11,.8,.026)
 box(g,dark,s*1.09,.434,.232,.091,.43,.091)
 box(g,dark,s*1.03,.76,-.346,.097,.93,.105)
 ball(g,trim,s*1.03,1.243,-.346,.102)
 }
 for(let i=0;i<4;i++)box(g,oak,0,.431,-.27+.18*i,2.29,.112,.171,.022)
 for(let i=0;i<3;i++)box(g,oak,0,.687+.17*i,-.345,2.25,.142,.134,.012)
 box(g,inside?ruby:mat(0x145752),0,.528,0,2.038,.114,.684,.051)
 box(g,inside?ruby:cream,0,1.128,-.35,2.269,.067,.188,.03)
 for(let s of [-1,1]){
 let m=box(g,inside?0x115543:0xc41123,s*.782,.82,-.092,.44,.482,.21,.091);m.rotation.z=s*.183
 for(let u of [0,1,2,3])box(g,cream,s*.782,.82,.016,.023,.271,.012).rotation.z=u*PI/4
 }
 bake(g);shadow(g,0,.047,0,4.3,2,.86)
 return {x,y,z,angle,kind:'seat',tx:x+sin(angle)*1.28,tz:z+cos(angle)*1.28}
}
