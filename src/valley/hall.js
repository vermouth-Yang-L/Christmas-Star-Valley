import {T,R,V,Q,PI,mesh,group,ball,mat,box,cyl,tube,texture,shadow,point,cream,gold,ruby,pine,warm,lit,brass,eye,halo,ring,batch,garland,star} from './kit'
import {ballroom} from './origin/ballroom'
import {lightTree} from './evergreen'
import {parcel,toy} from './toys'
const oak=mat(0x542626),plum=mat(0x270e1a),velvet=mat(0x8c1221),pinewall=mat(0x09363c)
export function floorMap(){
 let map=texture(1536,1536,(c,w,h)=>{
 c.fillStyle='#1b0d10';c.fillRect(0,0,w,h)
 for(let j=0;j<24;j++){
 let y=j*64;
 for(let i=-1;i<5;i++){
 let x=i*384+j%3*128;
 let p=R()*20;c.fillStyle='hsl('+(16+R()*7)+' 43% '+(19+p*.54)+'%)';c.fillRect(x,y,382,62)
 for(let k=0;k<99;k++){
 c.strokeStyle=R()<.5?'#230a0b25':'#faac6612';c.beginPath();let e=y+R()*61,start=x+R()*257;c.moveTo(start,e);c.quadraticCurveTo(start+64,e+R()*8-4,start+126,e);c.stroke()
 }
 c.fillStyle='#ffc67939';c.fillRect(x,y,382,1)
 }}})
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2.7,2.7);map.anisotropy=8;return new T.MeshStandardMaterial({map,roughness:.32,metalness:.14})
}
export function windowPane(g,sky,x,z,yaw,w=4.1){
 const a=group(g,x,0,z);a.rotation.y=yaw;let r=w/2;
 box(a,plum,0,4.23,0,w+.5,7.46,.23);
 box(a,sky,0,4.44,.125,w,6.54,.05)
 box(a,brass,0,1.19,.24,w+.35,.14,.28)
 let arc=[];for(let j=0;j<=44;j++)arc.push([r*Math.cos(PI*j/44),5.83+1.91*Math.sin(PI*j/44),.271])
 tube(a,arc,.086,gold)
 for(let k=-2;k<=2;k++)box(a,brass,k*r/2,4.45,.221,.062,6.63,.093)
 for(let y of [2.19,5.83,7.72])box(a,gold,0,y,.221,w,.065,.08)
 for(let s of [-1,1]){
 for(let j=0;j<5;j++){let m=ball(a,j%2?velvet:0x640e20,s*(r-.21+.117*j),4.56,.29+j*.014,.132,3.914,.222);m.rotation.z=-s*.05}
 ring(a,.176,.036,gold,s*r,3.11,.306).rotation.x=PI/2
 }
 garland(a,[[-r,7.86,.38],[0,7.33,.38],[r,7.86,.38]],6)
}
export function hearth(g,items){
 let f=group(g,-6.93,0,-.21);f.rotation.y=1.08;
 box(f,plum,0,4.8,-.424,4.35,9.6,.79)
 box(f,eye,0,1,.05,3.63,2,.27)
 for(let s of [-1,1]){box(f,oak,s*1.84,1,.28,.6,2.2,.92,.04);for(let i=0;i<3;i++)box(f,brass,s*(1.689+.141*i),1,.764,.056,2.2,.044)}
 box(f,oak,0,2.19,.271,4.59,.32,1.27,.046);box(f,gold,0,2.302,.287,4.65,.041,1.33)
 box(f,brass,0,.091,.54,4.46,.182,1.76,.07)
 for(let j=-2;j<=2;j++){
 let x=j*.79;
 let a=group(f,x,2.19,.959);a.rotation.z=-.19
 let c=j%2?ruby:pine;box(a,c,0,-.403,0,.372,.825,.188,.072);
 box(a,cream,0,-.092,0,.433,.19,.236,.045);ball(a,c,.128,-.77,.002,.298,.164,.1);ball(a,cream,.345,-.752,.002,.107,.147,.106);
 star(a,0,-.457,.101,.093,cream)
 }
 garland(f,[[-2.25,2.38,.868],[-1.12,2.245,.868],[0,2.38,.868],[1.12,2.245,.868],[2.25,2.38,.868]])
 for(let i=0;i<54;i++){
 let a=Q*i/54;ball(f,i%2?pine:0x226940,1.21*Math.cos(a),4.26+1.21*Math.sin(a),.19,.237,.237,.14)
 if(i%2===0)ball(f,i%6===0?ruby:warm,1.23*Math.cos(a),4.26+1.23*Math.sin(a),.331,.076)
 }
 star(f,0,4.26,.173,.665,gold);halo(f,0,4.26,.4,3)
 for(let j=-1;j<=1;j++){cyl(f,oak,0,.282,.681+j*.175,.148,2.48).rotation.z=PI*.5+j*.121}
 let hearth=group(items);hearth.position.copy(f.position);hearth.rotation.copy(f.rotation);
 let flame=[]
 for(let j=0;j<26;j++){let x=(R()-.5)*2.44;flame.push(ball(hearth,lit(j%3?0xff8116:0xffdd52),x,.559,.668+.26*R(),.091,.345,.111))}
 const fire=point(hearth,0,.88,1.24,0xff7023,11,7);halo(hearth,0,.877,1.1,4.74,0xff6818,1);
 return t=>{fire.intensity=13+2*Math.sin(t*6.43);flame.forEach((m,j)=>{m.scale.y=.31+.16*Math.sin(5*t+j*5)+.038*Math.sin(t*11);m.rotation.z=.26*Math.sin(j+t*4)})}
}
export function chandelier(g,x,y,z,r){
 const a=group(g,x,y,z);a.scale.setScalar(r);
 for(let j=0;j<2;j++){ring(a,1-j*.42,.044,gold,0,j*.48,0).rotation.x=PI/2}
 for(let j=0;j<12;j++){let x=Math.cos(j*Q/12),z=Math.sin(j*Q/12);
 if(j%3===0)tube(a,[[x,0,z],[x*.63,.61,z*.63],[0,1.52,0]],.019,brass)
 cyl(a,cream,x,.211,z,.048,.394);ball(a,warm,x,.486,z,.052,.114,.052);halo(a,x,.502,z,.91)
 mesh(a,new T.OctahedronGeometry(.112),gold,x,-.203,z).scale.y=1.92
 }cyl(a,brass,0,2.33,0,.027,2.91);ball(a,warm,0,.49,0,.21);halo(a,0,.47,0,2.8)
}
export function hall(low){
 let root=group(),g=group(root),decor=group(root)
 const img=new T.TextureLoader().load(LAND);img.colorSpace=T.SRGBColorSpace;
 const sky=new T.MeshBasicMaterial({map:img});
 box(g,floorMap(),0,-.12,2,20,.24,27);
 box(g,oak,0,10.84,2,20,.46,27)
 for(let j=0;j<4;j++){
 let a=group(g,0,0,1);a.rotation.y=j*PI/2;let d=j%2?10:(j===2?14.1:12),l=j%2?29:20
 if(j===2){
 for(let s of [-1,1]){
 box(a,pinewall,s*6.19,5.36,-d,7.62,10.74,.26)
 box(a,gold,s*2.43,2.83,-d+.23,.137,5.66,.36)
 }
 box(a,pinewall,0,8.14,-d,5.02,5.1,.26)
 }else{
 box(a,pinewall,0,5.36,-d,l,10.74,.261)
 box(a,oak,0,.69,-d+.175,l,1.38,.156)
 for(let y of [.12,1.27,1.419,8.42,8.69,10.11,10.43])box(a,y===8.42||y===1.27?brass:gold,0,y,-d+.27,l,.075,.174)
 for(let x=-l/2+.48;x<l/2;x+=1.11)box(a,brass,x,.69,-d+.288,.048,1.11,.04)
 }
 for(let x of [-8.65,-3,3,8.65]){
 cyl(a,oak,x,5,-d+.47,.223,10,.32)
 for(let y of [.12,.54,8.36,8.6,9.74])cyl(a,gold,x,y,-d+.47,.356,.122)
 }
 for(let x of [-5.88,0,5.88])if(!(j===2&&x===0))windowPane(a,sky,x,-d+.2,0,4.67)
 }
 for(let z=-9;z<=12;z+=4.8){box(g,plum,0,10.38,z,20,.556,.44);box(g,brass,0,10.062,z,20,.064,.46)}
 garland(g,[[-2.5,5.95,14.65],[0,5.6,14.65],[2.5,5.95,14.65]]);star(g,0,5.66,14.49,.41)
 for(let s of [-1,1]){
 chandelier(g,s*4.38,6.79,3.1,.956);chandelier(g,s*4.6,7.39,-5.66,.973)
 for(let i=0;i<3;i++){
 let a=group(g,8.47*s,0,7.8-i*6);a.rotation.y=-s*PI/2
 box(a,oak,0,.61,0,3.184,1.22,1.13,.082);box(a,brass,0,1.214,0,3.25,.101,1.171)
 for(let j=0;j<6;j++){let x=j*.34-1,h=.36+R()*.612;cyl(a,cream,x,1.26+h*.5,0,.086,h);ball(a,warm,x,1.34+h,0,.054,.109,.048);halo(a,x,1.36+h,0,.81)}
 }
 }
 const hearthFX=hearth(g,decor)
 const santa=toy(root,4);santa.position.set(-5.22,.082,1.59);santa.scale.setScalar(1.48);shadow(g,-5.22,.112,1.59,2.8,2.8);
 const platform=ballroom({low});platform.root.position.set(0,.047,-2.3);platform.root.scale.set(1.24,1.214,1.24);root.add(platform.root)
 box(g,velvet,0,.026,10,4.8,.032,10.11)
 for(let s of [-1,1])for(let w of [2.13,2.26])box(g,gold,s*w,.044,10,.033,.006,10.11)
 for(let j=0;j<26;j++){let a=Q*j/26,r=3.58;let p=group(g,r*Math.cos(a),.089,-2.3+r*Math.sin(a));p.rotation.y=-a;
 if(p.position.z<-1.1)parcel(p,0,0,j%4,.48+R()*.54,false)}
 const tree=lightTree(root)
 const gifts=[[-3.94,1.31,1.12],[-2.13,2.87,1.015],[0,3.48,1.17],[2.13,2.87,1.014],[3.94,1.31,1.12]].map(([x,z,s],id)=>parcel(root,x,z,id,s));
 for(let i=0;i<20;i++){
 const a=i*Q/20,r=3.11+.26*Math.sin(7*a);let x=r*Math.cos(a),z=r*Math.sin(a)-2.3;
 ball(g,i%2?ruby:gold,x,.238,z,.148);shadow(g,x,.109,z,.62,.62)
 }
 
 let sun=new T.DirectionalLight(0xffdfac,1.63);sun.position.set(3,8,7);
 point(root,1.4,5,3.47,0xffab5d,28,14);point(root,-3.64,3.29,4.66,0xffd89f,18,9);point(root,4.74,3.16,-1,0xffc77b,18,11)
 let air=new Float32Array(570*3);for(let j=0;j<air.length;j+=3){air[j]=R()*16-8;air[j+1]=R()*8+.25;air[j+2]=R()*16-8}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(air,3))
 const dust=new T.Points(geo,new T.PointsMaterial({size:.029,color:0xffda80,transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false}));root.add(dust)
 batch(g);
 return {root,gifts,tree,update(t,flash,turn){dust.rotation.y=t*.023;dust.position.y=.19*Math.sin(t*.62);hearthFX(t);santa.rotation.y=.68+.23*Math.sin(t);santa.rotation.z=.047*Math.sin(2*t);platform.update(t+14,flash>0?t+14-flash:null);tree.update(t,flash,turn)}}
}
