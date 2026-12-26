import {T,V,PI,Q,group,mesh,box,ball,cyl,mat,lit,brass,gold,cream,ruby,pine,warm,ring,halo,clip,mix,texture,star,point,garland,shadow,batch,fabric} from './kit'
import {floorMap,hearth,windowPane,chandelier} from './hall'
import {toy,parcel} from './toys'
import {bench} from './traveler'
import {bake} from './team'
const {cos,sin}=Math
const walnut=mat(0x50232a),oak=mat(0x803527),green=mat(0x124439),milk=mat(0xfff2dc)
let art
export function portrait(g,x,y,z,size=1){
 if(!art)art=texture(768,896,(c,w,h)=>{
 let grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#0f2b39');grad.addColorStop(1,'#248877');c.fillStyle=grad;c.fillRect(0,0,w,h)
 function oval(x,y,a,b,col,r=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,r,0,Q);c.fill()}
 const ivory='#fff5d9',berry='#c92831',blush='#ffbb8d',ink='#4b2533'
 for(let j=0;j<120;j++){let x=(j*209)%758,y=(j*j*29)%880;oval(x,y,2+j%5,2+j%5,'#ffd797')}
 oval(384,834,367,247,berry)
 oval(400,316,248,169,berry,-.49);oval(544,198,153,102,berry,.41);oval(669,284,57,59,ivory)
 for(let j=0;j<19;j++){let a=j*.28;oval(383+209*sin(a),469+194*cos(a),62,67,'#f4d8bf')}
 oval(384,428,215,197,blush)
 oval(384,585,182,186,ivory)
 for(let i=-4;i<=4;i++){oval(385+51*i,704-12*i*i,58,68,ivory);oval(384+54*i,285+3.9*i*i,54,51,ivory)}
 for(let s of [-1,1]){
 oval(384+153*s,501,54,47,'#ff8c75')
 oval(384+s*89,424,17,24,ink);oval(379+s*89,416,6,7,ivory)
 oval(384+92*s,373,50,17,ivory,s*.26)
 c.lineWidth=7;c.strokeStyle='#9f562c';c.beginPath();c.arc(384+91*s,457,65,0,Q);c.stroke()
 }
 oval(384,564,59,56,ink);oval(384,595,37,20,'#f47566')
 for(let s of [-1,1])oval(384+82*s,542,106,49,ivory,s*.31)
 oval(384,494,58,45,'#f77959');oval(373,478,14,7,'#ffce9e')
 c.fillStyle='#ffe4a4';c.textAlign='center';c.font='italic bold 51px Georgia';c.fillText('Merry Christmas',384,854)
 c.strokeStyle='#edbb64';c.lineWidth=6;c.strokeRect(14,14,740,868)
 })
 const o=group(g,x,y,z);o.scale.setScalar(size)
 box(o,walnut,0,0,0,1.94,2.222,.151);box(o,gold,0,0,.087,1.821,2.107,.093)
 mesh(o,new T.PlaneGeometry(1.68,1.96),new T.MeshBasicMaterial({map:art}),0,0,.14)
 for(let s of [-1,1])for(let q of [-1,1])ball(o,gold,s*.903,q*1.034,.14,.055)
}
export function bells(parent,points){
 const shell=mat(0xffb827,.46,.19),wax=lit(0xfff8ba),glints=[]
 const profile=[[.004,0],[.082,-.014],[.139,-.073],[.151,-.158],[.176,-.241],[.22,-.293],[.217,-.318],[.194,-.314],[.138,-.226],[.091,-.065],[.002,-.041]].map(([x,y])=>new T.Vector2(x,y))
 const geo=new T.LatheGeometry(profile,28)
 for(let [x,y,z,s] of points){
 const a=group(parent,x,y,z);a.scale.setScalar(s)
 cyl(a,gold,0,.16,0,.01,.42)
 for(let side of [-1,1]){
 let b=group(a,side*.127,-.064,0);b.rotation.z=side*.42
 mesh(b,geo,shell);ring(b,.21,.014,gold,0,-.29,0).rotation.x=PI/2
 ball(b,brass,0,-.32,0,.062)
 ball(a,ruby,side*.128,.01,0,.161,.093,.069).rotation.z=side*.293
 }
 ball(a,gold,0,0,.061,.072);bake(a)
 const flash=group(a,.195,-.228,.206)
 for(let j=0;j<2;j++)ball(flash,wax,0,0,0,.011,.095,.011).rotation.z=PI*j/2
 halo(flash,0,0,0,.95,0xffc641,.94)
 glints.push({a,flash})
 }
 return (t,shake)=>glints.forEach(({a,flash},j)=>{
 a.rotation.z=.086*sin(1.65*t+j*1.3)+shake*.49*sin(9*t+j)
 flash.scale.setScalar(.14+1.25*Math.max(0,sin(2.7*t+j*1.19))**6+shake)
 })
}
export function cottage(){
 const room=new T.Scene(),decor=group(room),g=group(room),effects=group(room)
 const rug=texture(768,768,(c,w,h)=>{
 c.fillStyle='#a51c33';c.fillRect(0,0,w,h)
 c.translate(w/2,h/2);c.strokeStyle='#ffdfa3'
 for(let r of [85,114,324,348,368]){c.lineWidth=r===348?10:4;c.beginPath();c.arc(0,0,r,0,Q);c.stroke()}
 for(let j=0;j<12;j++){
 c.rotate(Q/12);c.lineWidth=6;c.beginPath();c.moveTo(0,124);c.lineTo(0,302)
 for(let k=0;k<3;k++)for(let side of [-1,1]){c.moveTo(0,143+k*49);c.lineTo(side*(33+k*10),173+k*49)}
 c.stroke()
 }
 })
 mesh(g,new T.CircleGeometry(2.406,96),new T.MeshStandardMaterial({map:rug}),0,.027,.73).rotation.x=-PI/2
 box(g,floorMap(),0,-.111,0,10.78,.222,10.3)
 box(g,walnut,0,5.43,0,10.78,.22,10.26)
 const image=new T.TextureLoader().load(LAND);image.colorSpace=T.SRGBColorSpace
 const sky=new T.MeshBasicMaterial({map:image})
 for(let k=0;k<4;k++){
 let wall=group(g);wall.rotation.y=k*PI/2
 let d=k%2?5.28:5
 box(wall,green,0,2.69,-d,10.96,5.4,.28)
 for(let i=0;i<6;i++)box(wall,i%2?oak:walnut,0,.1+.177*i,-d+.136,10.61,.166,.093)
 for(let h of [1.03,4.73,4.97,5.18])box(wall,h===4.97?brass:walnut,0,h,-d+.19,10.72,.118,.156)
 for(let s of [-1,1])box(wall,oak,s*4.81,2.6,-d+.19,.357,5.3,.32)
 if(k%2){
 let window=group(wall,0,.175,-d+.19);window.scale.set(.8,.539,.84)
 windowPane(window,sky,1.636,0,0,5.2)
 }
 if(k===2){
 box(wall,walnut,0,1.63,-4.68,2.113,3.26,.205)
 for(let j=-3;j<=3;j++)box(wall,oak,j*.261,1.548,-4.55,.245,3.036,.108)
 ring(wall,.536,.106,green,0,2.19,-4.403);star(wall,0,2.18,-4.317,.273,warm);ball(wall,gold,-.641,1.32,-4.327,.106)
 }
 garland(wall,[[-4.86,4.708,-d+.4],[-2.43,4.376,-d+.415],[0,4.751,-d+.4],[2.43,4.376,-d+.415],[4.86,4.708,-d+.4]],5)
 }
 for(let i=-2;i<=2;i++)box(g,walnut,i*2,5.13,0,.226,.355,10.57)
 const base=group(g,0,0,-4.72),flames=group(effects,0,0,-4.72)
 for(let m of [base,flames]){m.rotation.y=-1.08;m.translateX(6.93);m.translateZ(.21)}
 const fire=hearth(base,flames)
 // Replace the wreath center with a framed Christmas portrait.
 const mantel=base.children[0]
 for(let m of mantel.children)if(m.position.y>2.63&&m.position.z>0)m.visible=false
 for(let m of [...mantel.children])if(!m.visible)m.removeFromParent()
 portrait(g,0,3.534,-4.57,.946)
 const chime=bells(effects,[[-1.61,3.26,-3.79,1.38],[1.61,3.26,-3.79,1.38],[-3.2,4.32,-4.37,1.13],[3.2,4.32,-4.37,1.13],[-2.84,3.55,.11,1.29],[2.84,3.55,.11,1.29],[0,3.67,4.32,1.4]])
 chandelier(g,0,3.869,.138,.76)
 // Trimmed fir and gifts
 const tree=group(g,-3.47,.026,-2.807)
 cyl(tree,oak,0,.396,0,.178,.863)
 for(let j=0;j<5;j++)cyl(tree,j%2?0x075040:0x146446,0,1.064+.52*j,0,.07,1.27,1.232-.177*j,24)
 for(let j=0;j<112;j++){
 let a=j*.294,y=.576+j*.027,r=1.113-(y-.58)*.267
 let x=r*cos(a),z=r*sin(a)
 ball(tree,j%6===0?ruby:j%5===0?gold:warm,x,y,z,j%5===0||j%6===0?.096:.035)
 if(j%4===1)halo(tree,x,y,z,.68,0xffad45,.79)
 }
 star(tree,0,3.912,0,.36,warm);halo(tree,0,3.912,.13,1.98)
 for(let j=0;j<4;j++)parcel(tree,j*.518-.82,.65+.27*(j%2),j,.452+.112*(j%2),false)
 shadow(g,-3.46,.02,-2.66,4.3,4.3)
 const shelf=group(g,3.556,0,-3.622)
 box(shelf,walnut,0,1.53,0,2.23,3.042,.676)
 for(let j=0;j<4;j++){
 box(shelf,oak,0,.166+j*.726,.406,2.33,.113,.711)
 box(shelf,brass,0,.183+j*.726,.764,2.357,.034,.04)
 if(j===1||j===2)for(let i=0;i<12;i++)box(shelf,[green,cream,ruby,0x234272][(i+j)%4],-.952+i*.171,.471+j*.726,.556,.15,.442+.13*cos(i*j),.294)
 }
 for(let j=0;j<3;j++){let doll=toy(decor,[0,1,2][j]);doll.scale.setScalar(.49);doll.position.set(2.84+.721*j,3.073,-3.54)}
 for(let s of [-1,1]){
 let o=toy(decor,s<0?3:4);o.position.set(3.525+s*.476,.241,-3.028);o.scale.setScalar(.392)
 }
 cyl(g,oak,2.21,.689,.54,.755,.108);cyl(g,brass,2.21,.353,.54,.098,.621,.183);cyl(g,oak,2.21,.076,.54,.478,.081)
 cyl(g,milk,2.23,.755,.601,.279,.041)
 for(let j=0;j<5;j++)cyl(g,0xd19046,2.235+.156*cos(j*Q/5),.792,.591+.156*sin(j*Q/5),.083,.04)
 for(let j=0;j<2;j++){let x=2.32+j*.286;cyl(g,j?green:ruby,x,.88,.311,.111,.251,.098);ring(g,.071,.022,gold,x+.104,.869,.311);cyl(g,walnut,x,1.01,.311,.09,.009)}
 const seats=[bench(g,-3.69,.013,.97,1.95,true),bench(g,3.77,.013,.89,-1.93,true)]
 for(let m of [[-3.44,2.36,-1.7,0xffa34a,7],[3.17,3.18,-2.2,0xffcc8b,7],[0,3.37,.19,0xffb464,17],[0,2.69,3.5,0xffd598,7]])point(room,...m,8)
 room.add(new T.HemisphereLight(0xffeace,0xb47d83,1.26))
 let sun=new T.DirectionalLight(0xffe3bc,1.02);sun.position.set(3,6,4);room.add(sun)
 batch(g)
 let shake=0
 return {room,seats,update(t,dt){fire(t);shake=Math.max(0,shake-dt*.6);chime(t,shake)},jingle(){shake=1}}
}
