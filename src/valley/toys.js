import {T,V,group,ball,mat,box,mesh,cyl,brass,gold,cream,warm,ruby,pine,snow,eye,lit,PI,Q,tube,halo,ring,shadow,batch,fabric,R,clip,star} from './kit'
import {figure} from './cast'
export function toy(g,id){
 let o=group(g),fur=[0xc78049,0xfff5dd,0xeaf5fc,0xf5ddd9,0xfac596][id],dark=id===3?eye:fur;
 let coat=[ruby,0x8ccbb4,0x168598,0x8e3386,ruby][id]
 let head=group(o,0,.98,.035);
 ball(o,id===2?snow:coat,0,.477,0,.365,.395,.31);
 for(let s of [-1,1]){
 ball(o,id===2?brass:dark,s*.33,.54,0,.129,.247,.146).rotation.z=s*.45;
 ball(o,dark,s*.181,.12,.067,.172,.135,.225)
 if(id===1){ball(head,fur,s*.203,.438,0,.129,.321,.132).rotation.z=-s*.23;ball(head,0xffb1b9,s*.219,.45,.065,.069,.234,.079).rotation.z=-s*.23}
 if(id===0||id===3){ball(head,dark,s*.323,.257,-.026,.161,.167,.106);ball(head,id?0x433040:0xffcf96,s*.323,.256,.024,.107,.107,.089)}
 }
 ball(head,fur,0,0,0,.438,.386,.39)
 for(let s of [-1,1]){
 if(id===3)ball(head,eye,s*.178,.038,.338,.119,.142,.061).rotation.z=s*.4
 ball(head,eye,s*.169,.043,.368+(id===3?.037:0),.047,.061,.035)
 ball(head,lit(0xfff8e6),s*.169-.011,.064,.399+(id===3?.037:0),.013)
 ball(head,0xff8681,s*.252,-.048,.311,.067,.04,.028)
 }
 if(id===4){for(let j=-4;j<=4;j++)ball(head,cream,.076*j,-.227+.009*j*j,.264,.144,.197,.135);ball(head,0xf28863,0,-.05,.421,.106,.08,.085)}
 else if(id===2){cyl(head,0xff7525,0,-.025,.467,.001,.24,.063).rotation.x=PI/2}
 else{
 ball(head,id===3?snow:cream,0,-.061,.368,.174,.131,.07)
 ball(head,id===1?0xd76e74:eye,0,-.021,.442,.052,.034,.025)
 tube(head,[[-.075,-.083,.436],[0,-.115,.439],[.075,-.083,.436]],.009,eye)
 }
 if(id!==1&&id!==3){
 const hat=group(head,0,.257,0);hat.rotation.z=-.12;
 cyl(hat,ruby,0,.174,0,.134,.36,.385);ball(hat,ruby,.121,.306,0,.204,.114,.123).rotation.z=-.48;
 for(let j=0;j<24;j++)ball(hat,cream,.363*Math.cos(j*Q/24),0,.31*Math.sin(j*Q/24),.079)
 ball(hat,snow,.314,.19,.038,.114)}
 ring(o,.302,.073,id===4?cream:id===0?pine:ruby,0,.682,0).rotation.x=PI/2
 for(let y of [.36,.496,.63])ball(o,gold,0,y,.31,.035);
 if(id===4){cyl(o,eye,0,.393,0,.369,.089);box(o,gold,0,.39,.37,.14,.11,.044)}
 batch(o);return o
}
function bow(g,c,d){
 for(let s of [-1,1]){
 const a=group(g);a.rotation.y=s*.22;
 let path=[[0,0,0],[s*.23,.218,0],[s*.411,.212,0],[s*.364,.082,0],[0,0,0]]
 for(let j=-3;j<=3;j++)tube(a,path.map(p=>[p[0],p[1],j*.017]),.012,c)
 tube(a,[[0,.041,0],[.22*s,.025,.2],[.27*s,.031,.45],[s*.226,-.11,.53]],.029,c)
 }
 box(g,c,0,.046,0,.181,.13,.161,.048)
}
const heart=new T.Shape();heart.moveTo(0,-.65);heart.bezierCurveTo(-1.43,.26,-.49,1.,0,.35);heart.bezierCurveTo(.49,1.,1.43,.26,0,-.65);
const hg=new T.ExtrudeGeometry(heart,{depth:.09,bevelSize:.05,bevelThickness:.051,bevelSegments:2,curveSegments:9})
export function parcel(g,x,z,id,scale,interactive=true){
 const root=group(g,x,.083,z),base=group(root),top=group(root,0,.818,0),wrap=group(root)
 root.rotation.y=(R()-.5)*.54;root.scale.setScalar(scale)
 let color=[0xc61b34,0x027854,0x2688bb,0xcd6783,0x8358b6][id],ribbon=[gold,mat(0xf2c474,.44,.34),cream,mat(0xffc96c,.53,.27),cream][id],cloth=interactive?fabric(color,id%2?'stars':'plaid'):mat(color)
 shadow(root,0,.024,0,2.96,2.96);shadow(root,.09,.029,.027,1.91,1.91)
 box(base,brass,0,.05,0,1,.09,1)
 for(let j=0;j<4;j++){
 let wall=group(base);wall.rotation.y=j*PI/2;
 box(wall,cloth,0,.403,.464,1,.746,.081,.019);box(wall,ribbon,0,.4,.51,.151,.755,.014)
 }
 box(top,cloth,0,0,0,1.084,.203,1.084,.026)
 for(let j=0;j<2;j++){
 let stripe=group(top);stripe.rotation.y=j*PI/2;
 box(stripe,ribbon,0,.106+j*.005,0,.16,.014,1.091)
 for(let s of [-1,1])box(stripe,ribbon,0,0,.543*s,.16,.201,.012)
 }
 bow(group(top,0,.123,0),ribbon);batch(top);batch(base);
 if(!interactive)return;
 let doll=figure(wrap,id),flare=halo(base,0,.821,0,2.9,0xffcb6b,.77);flare.visible=false;
 let puff=group(root),pieces=[];
 for(let n=0;n<44;n++){
 let a=Q*R(),radius=.66+R()*1.55,u=R();
 let c=[0xff395c,0xffce56,0x9cf5ff,0xff92c1,0xb7ffdc][n%5]
 let p=n%4===0?mesh(puff,hg,mat(c)):n%4===1?ball(puff,mat(c,.34,.25),0,0,0,.082):box(puff,lit(c),0,0,0,.066,.144,.014);
 pieces.push({scale:p.scale.clone(),p,a,radius,u,s:n%4===0?.138:1})
 }
 const entry={root,top,base,doll,id,x,z,wrap,start:-1,opened:false,update(t,yaw){
 let h=entry.start<0?-1:t-entry.start;
 const open=h>=0;
 top.rotation.z=open&&h<.28?.061*Math.sin(h*54):0;
 top.position.y=.818+(open?0:.008*Math.sin(t*2.6+id))
 wrap.visible=puff.visible=open;
 if(!open)return;
 const k=clip((h-.21)/.84,0,1);
 top.position.set(.266*k,.818+Math.sin(k*PI)*1.37-.693*k,-1.12*k)
 top.rotation.x=-k*PI*2;top.rotation.y=k*.41;top.rotation.z+=k*(1-k)*2.3;
 const q=clip((h-.28)/.88,0,1),hop=Math.sin(q*PI)*.69;
 const rest=Math.max(0,h-1.16);
 wrap.scale.setScalar(.0001+q*(1.076+.076*Math.sin(10*rest)*Math.exp(-3*rest)))
 wrap.position.set(0,.43+.35*q+hop+.037*Math.sin(rest*3),0)
 wrap.rotation.y=(q-1)*PI*2+yaw-root.rotation.y+.15*Math.sin(t*2+id)
 wrap.rotation.z=.05*Math.sin(t*2.5+id);
 flare.visible=h>.16&&h<1.23;flare.scale.setScalar(3.1*Math.max(0,Math.sin((h-.16)*PI/1.07)))
 puff.visible=h<3.6;
 if(puff.visible)for(const {scale,p,a,radius,u,s} of pieces){
 const dt=Math.max(0,h-.27-u*.2),speed=4.7+u*3.9,flight=(speed+Math.sqrt(speed*speed+17))/10;
 let y=.86+speed*dt-5*dt*dt;
 if(dt>flight){let d=dt-flight;y=Math.abs(Math.sin(8*d))*Math.exp(-2.9*d)*.95+.09}
 let r=radius*(1-Math.exp(-2.1*dt));
 p.position.set(Math.cos(a)*r,y,Math.sin(a)*r);p.rotation.set(dt*3*u,dt*4,dt*(a-2));p.scale.copy(scale).multiplyScalar(s*clip(dt*6,0,1)*clip((3.31-dt)*1.8,0,1))
 }
 }};entry.update(0,0);return entry
}
