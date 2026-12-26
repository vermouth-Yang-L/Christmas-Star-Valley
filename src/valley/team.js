import {fabric,T,V,PI,Q,mesh,group,box,ball,cyl,mat,gold,cream,lit,brass,warm,ring,star,tube,halo,shadow,clip,mix,batch,texture} from './kit'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,abs,pow}=Math
const lacquer=mat(0xae061b,.28,.21),ox=mat(0x550f19,.1,.28),trim=mat(0xffc554,.55,.22),white=mat(0xfff4dc,.01,.94),coal=mat(0x231321,.19,.28),scarlet=mat(0xeb1423,.09,.6),belt=mat(0x48232a,.03,.37),red=lit(0xff3908)
export function bake(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),sets=new Map(),remove=[]
 root.traverse(o=>{
 if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return
 const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
 if(!sets.has(o.material))sets.set(o.material,[])
 sets.get(o.material).push(geo);remove.push(o)
 })
 remove.forEach(o=>o.removeFromParent())
 for(let [material,arr] of sets){
 const geo=mergeGeometries(arr)
 if(geo)mesh(root,geo,material)
 arr.forEach(a=>a.dispose())
 }
}
function bone(g,a,b,r,r2,c,n=9){
 const start=V(...a),d=V(...b).sub(start),m=cyl(g,c,...start.addScaledVector(d,.5).toArray(),r2,d.length(),r,n)
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m
}
const beadGeo=new T.SphereGeometry(1,10,7)
function dot(g,c,x,y,z,a,b=a,d=a){const m=mesh(g,beadGeo,mat(c),x,y,z);m.scale.set(a,b,d);return m}
function jingle(g,x,y,z,r){
 dot(g,trim,x,y,z,r,r*1.08,r);dot(g,belt,x,y-r*.32,z,r*1.007,r*.077,r*1.007)
}
function caribou(root,side){
 const frame=group(root,side*1.04,.02,-4.11),trunk=group(frame,0,1.04,0),coat=mat(side>0?0x95502d:0xb26a3c,.01,.88),chest=mat(0xf5d6a6),dark=mat(0x4a231e),hooves=mat(0x251622),antler=mat(0xd99c5d)
 // The rib cage carries the raised neck, the shoulder blades and the rump.
 ball(trunk,coat,0,.018,-.031,.338,.397,.785)
 ball(trunk,coat,0,.027,.451,.351,.369,.417)
 ball(trunk,chest,0,.052,.684,.292,.262,.208)
 ball(trunk,chest,0,.254,-.585,.318,.445,.307).rotation.x=-.38
 bone(trunk,[0,.221,-.555],[0,.886,-.87],.33,.19,coat,20)
 ball(trunk,coat,0,.402,-.648,.303,.49,.304).rotation.x=-.38
 ball(trunk,chest,0,.386,-.884,.233,.428,.128).rotation.x=-.44
 for(let j=0;j<2;j++){
 let a=ring(trunk,.274,j?.024:.067,j?trim:scarlet,0,.526+j*.06,-.733-j*.027)
 a.rotation.x=1.12;a.scale.set(1.08,1.16,1)
 }
 for(let i=0;i<10;i++){let a=i*Q/10;jingle(trunk,.317*cos(a),.443+.116*sin(a),-.711+.3*sin(a),.051)}
 for(let z of [-.28,.28]){
 let h=ring(trunk,.358,.038,belt,0,.043,z);h.scale.y=1.14
 let stripe=ring(trunk,.359,.011,trim,0,.049,z+.041);stripe.scale.y=1.145
 }
 for(let s of [-1,1]){
 tube(trunk,[[s*.302,.35,-.659],[s*.359,.183,-.26],[s*.356,.16,.244],[s*.34,.093,.5]],.03,scarlet)
 jingle(trunk,s*.363,.15,.27,.07)
 }
 for(let i=0;i<7;i++)dot(trunk,cream,(i%2?.14:-.14),.33+.038*sin(i),.163+i*.063,.032,.022,.047)
 const tail=ball(trunk,cream,0,.222,.814,.084,.081,.169);tail.rotation.x=-.4
 const head=group(frame,0,1.876,-.857)
 ball(head,coat,0,.023,-.097,.236,.257,.329)
 ball(head,coat,0,-.086,-.325,.173,.168,.271)
 ball(head,chest,0,-.167,-.383,.145,.082,.18)
 ball(head,side<0?red:hooves,0,-.091,-.56,.114,.092,.083)
 if(side<0)halo(head,0,-.068,-.638,.57,0xff3505,.59)
 for(let s of [-1,1]){
 ball(head,chest,s*.254,.16,.021,.079,.18,.079).rotation.z=-s*.903
 dot(head,0xb85c44,s*.27,.165,-.016,.044,.137,.048).rotation.z=-s*.93
 ball(head,hooves,s*.184,.037,-.258,.042,.056,.044);dot(head,warm,s*.207,.063,-.283,.013)
 const limb=(x,y,z)=>[s*x,y,z]
 let branch=[limb(.109,.192,0),limb(.213,.404,.077),limb(.437,.554,.171),limb(.561,.754,.076),limb(.609,1.021,-.145)]
 const twig=(pts,r)=>{for(let j=1;j<pts.length;j++){let a=r*(1-(j-1)/(pts.length-.83)),b=j===pts.length-1?.005:r*(1-j/(pts.length-.83));bone(head,pts[j-1],pts[j],a,b,antler);if(j>1)dot(head,antler,...pts[j-1],a)}}
 twig(branch,.049);twig([branch[1],limb(.234,.572,-.177),limb(.293,.647,-.298)],.03)
 twig([branch[2],limb(.396,.765,.056),limb(.344,.91,-.063)],.031)
 twig([branch[3],limb(.694,.862,.061),limb(.738,.955,-.044)],.026)
 jingle(head,s*.405,.557,.137,.043)
 }
 ring(head,.173,.018,belt,0,-.074,-.397)
 bake(trunk);bake(head)
 const legs=[]
 for(let fore of [1,-1])for(let s of [-1,1]){
 const upper=group(frame,s*.202,1.079,-fore*.465),lower=group(frame)
 ball(upper,coat,0,-.161,0,.123,.291,.167)
 bone(upper,[0,-.203,0],[0,-.503,0],.11,.051,coat)
 dot(upper,dark,0,-.499,0,.062,.074,.062)
 bone(lower,[0,0,0],[0,-.436,0],.053,.041,dark)
 bone(lower,[0,-.346,0],[0,-.465,-.028],.048,.066,chest)
 dot(lower,hooves,0,-.487,-.039,.081,.074,.104)
 bake(upper);bake(lower)
 legs.push({upper,lower,fore,s})
 }
 return (phase,stride,flying,turn,time)=>{
 const a=phase+(side===1?.89:0),h=stride*(.049-.069*cos(a*2))+.012*sin(time*2+side)+flying*.11
 trunk.position.y=1.04+h;trunk.rotation.x=.048*stride*cos(a)
 head.position.y=1.876+h+.047*stride*sin(a);head.rotation.x=.044*sin(time*2)+.09*stride*cos(a)
 head.rotation.y=-turn*.166+.04*sin(time*.91+side)
 for(let {upper,lower,fore,s} of legs){
 const u=a+(fore<0?PI:0)+(s===1?.67:0),swing=.74*stride*sin(u)
 const bend=(.14+stride*(.21+.72*Math.max(0,cos(u))))*(fore>0?-1:1)
 upper.position.y=1.065+h
 const rot=swing-bend*.48+fore*flying*.31
 upper.rotation.x=rot
 lower.position.copy(upper.position);lower.position.y-=.5*cos(rot);lower.position.z-=.5*sin(rot)
 lower.rotation.x=rot+bend
 }
 }
}
export function pilot(g,walking=false){
 let coat=group(g,0,.96,-.124)
 ball(coat,scarlet,0,.32,0,.431,.52,.326)
 ball(coat,scarlet,0,.615,0,.437,.266,.333)
 const waist=cyl(coat,belt,0,.226,0,.446,.122);waist.scale.z=.777
 box(coat,trim,0,.225,-.352,.195,.12,.025)
 if(!walking)for(let s of [-1,1]){
 ball(coat,scarlet,.199*s,.035,-.257,.188,.191,.367)
 cyl(coat,coal,s*.246,-.156,-.503,.126,.421)
 ball(coat,coal,s*.246,-.359,-.563,.144,.114,.222)
 let a=[s*.342,.588,-.064],b=[s*.556,.341,-.224],c=[s*.483,.446,-.625]
 bone(coat,a,b,.158,.14,scarlet,18);ball(coat,scarlet,...b,.144)
 bone(coat,b,c,.146,.103,scarlet,18);dot(coat,white,...c,.139,.124,.094);ball(coat,coal,s*.47,.44,-.733,.102,.111,.143)
 }
 for(let i=0;i<19;i++)dot(coat,white,.378*cos(i*Q/19),.737,.27*sin(i*Q/19),.123,.103,.119)
 const head=group(g,0,1.942,-.192)
 ball(head,0xffbd8a,0,0,0,.318,.329,.296)
 for(let i=0;i<18;i++){
 const a=i*Q/18,s=sin(a),c=cos(a)
 dot(head,white,.269*c,-.133-.076*Math.max(0,-s),.264*s,.121,.176+Math.max(0,-s)*.134,.127)
 if(s>-.33)dot(head,white,.272*c,.006,.249*s,.103,.122,.115)
 }
 for(let s of [-1,1]){
 dot(head,0xff866b,s*.176,-.045,-.252,.092,.058,.042)
 dot(head,coal,s*.113,.02,-.279,.027,.036,.02);dot(head,warm,s*.118,.032,-.299,.008)
 ring(head,.079,.007,gold,s*.115,-.007,-.314)
 dot(head,white,s*.087,-.122,-.344,.141,.068,.063).rotation.z=-s*.22
 }
 dot(head,0xff956d,0,-.046,-.314,.083,.064,.077)
 const cap=group(head,0,.161,0)
 ball(cap,scarlet,0,.126,0,.358,.276,.345)
 bone(cap,[0,.208,0],[-.197,.398,.171],.29,.164,scarlet,24)
 ball(cap,scarlet,-.198,.349,.181,.185,.19,.184)
 bone(cap,[-.242,.371,.233],[-.396,.167,.402],.151,.04,scarlet,18)
 dot(cap,white,-.406,.128,.427,.127)
 for(let i=0;i<27;i++)dot(cap,white,.349*cos(i*Q/27),.024,.331*sin(i*Q/27),.085,.083,.092)
 const evergreen=mat(0x006049,.08,.39)
 for(let s of [-1,1]){
 ring(head,.079,.006,trim,s*.115,-.007,-.324)
 bone(head,[.193*s,-.006,-.31],[.284*s,.011,-.13],.008,.008,trim)
 dot(cap,evergreen,.209+s*.068,.123,.296,.048,.106,.027).rotation.z=-s*.79
 bone(coat,[s*.058,.261,.315],[s*.329,.689,.221],.037,.033,belt)
 ring(coat,.038,.007,trim,s*.295,.645,.253)
 }
 for(let i=0;i<3;i++)dot(cap,lacquer,.209+.034*cos(i*Q/3),.092+.031*sin(i*Q/3),.336,.035)
 jingle(cap,-.409,.014,.426,.045)
 if(walking){
 const pack=group(coat,0,.38,.371)
 box(pack,belt,0,0,0,.58,.506,.254,.084)
 box(pack,evergreen,0,.014,.018,.547,.473,.267,.072)
 box(pack,ox,0,.127,.103,.553,.233,.156,.062)
 box(pack,trim,0,.056,.177,.499,.014,.018,.006)
 for(let s of [-1,1]){
 box(pack,belt,s*.192,-.013,.16,.051,.405,.037,.013)
 box(pack,trim,s*.192,-.054,.186,.071,.075,.023,.009)
 box(pack,belt,s*.192,-.054,.197,.047,.049,.013)
 }
 const blanket=cyl(pack,fabric(0xc42a36),0,.267,0,.083,.646,.083,20);blanket.rotation.z=PI/2
 for(let s of [-1,1])cyl(pack,belt,.207*s,.267,0,.092,.045,.092,20).rotation.z=PI/2
 ring(pack,.112,.009,trim,0,-.067,.177)
 star(pack,0,-.068,.179,.089,trim)
 }else{
 for(let i=0;i<12;i++){
 const f=Q*i/12;dot(coat,trim,.451*cos(f),.225,.351*sin(f),.018)
 }}
 bake(coat);bake(head)
 return (t,steer)=>{head.rotation.y=-steer*.46+.079*sin(t);head.rotation.z=steer*.14;coat.rotation.z=steer*.1;head.position.x=-steer*.096}
}
function coach(g){
 const coach=group(g)
 for(let s of [-1,1]){
 let x=s*.726;
 const line=[[x,.46,1.68],[x,.213,1.59],[x,.134,1.19],[x,.12,-1.06],[x,.212,-1.633],[x,.73,-1.949],[x,.948,-1.699],[x,.8,-1.526],[x,.657,-1.666]]
 tube(coach,line,.077,trim)
 tube(coach,[[x,.13,1.58],[x,.055,1.24],[x,.05,-1.04],[x,.137,-1.624],[x,.471,-1.88]],.023,warm)
 for(let z of [-.93,.788]){
 tube(coach,[[x,.133,z+.31],[x,.252,z],[x,.499,z-.097],[x,.734,z]],.069,trim)
 tube(coach,[[x,.133,z-.37],[x,.267,z-.25],[x,.514,z-.072]],.042,brass)
 }
 const path=new T.Shape()
 path.moveTo(-1.36,.69);path.bezierCurveTo(-1.56,1.32,-1.063,1.46,-.834,1.19);path.bezierCurveTo(-.409,.85,.203,1.032,.429,1.462);path.bezierCurveTo(.774,1.925,1.484,1.674,1.409,1.246);path.lineTo(1.323,.667);path.lineTo(-1.36,.69)
 let geo=new T.ExtrudeGeometry(path,{depth:.085,bevelThickness:.021,bevelSize:.037,bevelSegments:2})
 mesh(coach,geo,lacquer,x+.046,0,0).rotation.y=-PI/2
 tube(coach,path.getPoints(16).map(p=>[x,p.y,p.x]),.047,trim)
 tube(coach,[[x*1.12,.753,1.31],[x*1.12,.782,.08],[x*1.12,.811,-1.26]],.018,gold)
 let m=star(coach,x*1.11,1.216,.817,.202,trim);m.rotation.y=s*PI/2
 for(let j=0;j<9;j++)jingle(coach,x*1.1,.902+.027*sin(j),j*.245-1.02,.036)
 }
 box(coach,ox,0,.678,0,1.464,.207,2.655,.084)
 box(coach,lacquer,0,1.054,1.351,1.49,.839,.149,.085)
 box(coach,trim,0,1.471,1.35,1.563,.086,.207,.038)
 box(coach,trim,0,.699,1.423,1.591,.109,.139,.026)
 box(coach,ox,0,.837,0,1.27,.253,1.589,.084)
 box(coach,ox,0,1.195,.292,1.13,.691,.213,.091)
 box(coach,lacquer,0,.949,-1.321,1.483,.591,.179,.087);box(coach,gold,0,1.226,-1.32,1.473,.069,.202)
 star(coach,0,1.108,1.448,.254,trim);ring(coach,.273,.015,gold,0,1.107,1.46)
 for(let s of [-1,1]){
 for(let j=0;j<3;j++){let z=1.458+j*.005;tube(coach,[[s*.164,.896+j*.034,z],[s*.423,.888+j*.032,z],[s*.531,1.076+j*.041,z],[s*.385,1.182+j*.041,z]],.014,gold)}
 let x=s*.714;box(coach,brass,x,1.301,1.463,.183,.378,.128,.049);ball(coach,warm,x,1.308,1.53,.067,.129,.065);halo(coach,x,1.32,1.59,.714,0xff850e,.94)
 }
 for(let [x,y,z,w,c] of [[-.392,1.263,.88,.508,0x168261],[.293,1.33,.842,.637,0x9b2140],[.277,1.759,.81,.361,0x2b789f],[-.269,1.611,1.017,.308,0xeaa130]]){
 const a=group(coach,x,y,z);a.rotation.y=x*.646;box(a,c,0,0,0,w,w*.83,w,.02);box(a,gold,0,0,0,w*.16,w*.85,w+.009);box(a,gold,0,0,0,w+.012,w*.85,w*.164)
 for(let s of [-1,1]){let m=ring(a,w*.126,.019,gold,s*w*.107,w*.484,0);m.scale.y=.522;m.rotation.z=.6*s}
 }
 bake(coach)
}
export function team(){
 const root=group(),bob=group(root),tug=group(root)
 const run=[-1,1].map(s=>caribou(tug,s))
 coach(bob);const driver=group(bob),santa=pilot(driver)
 let gear=group(tug)
 for(let s of [-1,1]){
 tube(gear,[[s*.704,.861,-1.31],[s*.95,.72,-2.305],[s*1.28,.97,-3.611],[s*1.364,1.192,-4.465]],.032,belt)
 tube(gear,[[s*.472,1.397,-.866],[s*.77,1.17,-2.11],[s*1.28,1.386,-3.66],[s*1.297,1.62,-4.866]],.016,gold)
 tube(gear,[[s*.6,.811,-1.193],[s*.64,.803,-2.43],[s*.718,1.14,-4.383]],.033,belt)
 }
 bake(gear)
 let phase=0
 return {root,driver,update(t,dt,speed,steer,flying){
 let stride=clip(abs(speed)/6,0,1);phase+=dt*(3.8+stride*4+abs(speed)*.245)
 run.forEach(f=>f(phase,Math.max(stride,flying*.63),flying,steer,t))
 tug.rotation.y=-steer*.123;bob.position.y=.022*sin(phase*2)*stride
 bob.rotation.z=-steer*.082; santa(t,steer)
 }}
}
