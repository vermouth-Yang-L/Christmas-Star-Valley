import {T,PI,Q,V,group,mesh,mat,lit,ball,box,cyl,ring,tube,shadow,batch,cream,eye,pine,gold,warm} from './kit'
const white=mat(0xfff8f3),red=mat(0xe51b31),skin=mat(0xffdaca),pink=mat(0xffabac),honey=mat(0xffd339),ink=mat(0x1b1021,.12,.19),blue=mat(0x365293),navy=mat(0x202d58),lav=mat(0xddd9ff),brown=mat(0x642f26),shine=lit(0xfffaff)
export const names=['蛋仔','兔子','小鲸','豆包','小龙女']
function strand(g,coords,rs,material,flat=1){
 const curve=new T.CatmullRomCurve3(coords.map(p=>V(...p))),geom=new T.TubeGeometry(curve,24,1,12,false),p=geom.attributes.position
 for(let j=0;j<=24;j++){let m=curve.getPointAt(j/24),ss=(rs.length-1)*j/24,k=Math.floor(ss),r=rs[k]+((rs[k+1]??rs[k])-rs[k])*(ss-k)
 for(let a=0;a<=12;a++){let i=j*13+a;p.setXYZ(i,m.x+(p.getX(i)-m.x)*r,m.y+(p.getY(i)-m.y)*r,m.z+(p.getZ(i)-m.z)*r*flat)}}
 geom.computeVertexNormals();material=mat(material);material.side=T.DoubleSide;
 return mesh(g,geom,material)
}
function trim(g,r,y,z,size,c=white,n=34){for(let j=0;j<n;j++)ball(g,c,Math.sin(j*Q/n)*r,y,Math.cos(j*Q/n)*z,size,size*.95,size)}
function bow(g,x,y,z,u,c){
 const b=group(g,x,y,z);b.scale.setScalar(u);
 for(let s of [-1,1]){
 let m=cyl(b,c,.085*s,0,0,.095,.157,.026,24);m.rotation.z=-s*PI/2;m.scale.z=.66;
 box(b,c,s*.07,-.091,0,.066,.175,.037,.014).rotation.z=s*.61}
 ball(b,gold,0,0,.045,.045)
}
function bell(g,x,y,z,r){
 ball(g,gold,x,y,z,r);ring(g,r,.009,gold,x,y-.014,z).rotation.x=PI/2;ball(g,eye,x,y-.016,z+r,.014,.02,.006)
}
function cap(h,r,y,small=false){
 const hat=group(h,0,y,.025);hat.rotation.z=-.11;hat.scale.set(r,r*.87,r*1.085)
 strand(hat,[[0,-.06,0],[0,.24,0],[.12,.5,0],[.53,.62,0],[.91,.37,0],[1.16,.048,.056]],[1.02,.919,.66,.437,.292,.035],red,.91)
 ball(hat,red,0,.073,0,1.005,.516,.957);trim(hat,1.004,0,.961,.137,white,60)
 ball(hat,white,1.14,.037,.05,.245)
 if(small)for(let j=0;j<5;j++){let m=ball(hat,pine,.732,.064,.817,.078,.265,.061);m.rotation.z=Q*j/5}
 if(small)for(let i=-1;i<2;i++)ball(hat,red,.722+.085*i,.077-.056*Math.abs(i),.876,.076)
}
function scarf(g,y,r){
 for(let d of [-.031,.027]){let m=ring(g,r,.059,red,0,y+d,0);m.rotation.x=PI/2;m.scale.y=.94}
 box(g,red,.114,y-.132,r+.026,.139,.347,.076,.034).rotation.z=.085;
 for(let f of [-1,1])ball(g,white,.124+f*.042,y-.308,r+.024,.047)
 for(let n=0;n<11;n++){
 let a=n*Q/11,q=group(g,(r+.055)*Math.sin(a),y,(r*.94+.055)*Math.cos(a));q.rotation.y=a;
 for(let i=0;i<3;i++)box(q,white,0,0,0,.011,.084,.008).rotation.z=PI*i/3
 }
 for(let m of [-.07,-.205])for(let i=0;i<3;i++)box(g,white,.121,y+m,r+.069,.009,.081,.008).rotation.z=PI*i/3
}
function face(h,id){
 let iris=[0x08040a,0x12c5f5,0x4582ed,0x7d372e,0x916bec][id];
 for(let s of [-1,1]){
 let b=group(h,s*(id===1?.244:.153),id===0?.04:0,id===1?.269:.325);b.rotation.y=s*(id===1?.34:.232)
 if(id===1){ball(b,0xffecd9,0,0,0,.114,.102,.106);ball(b,iris,0,0,.089,.056,.059,.023);ball(b,ink,0,0,.107,.033,.034,.013);
 for(let d of [-1,1])tube(b,[[-.1,d*.038,.042],[0,d*.051,.097],[.1,d*.038,.042]],.005,mat(0xb38772))}
 else if(!id){ball(b,cream,0,.012,0,.091,.105,.05);ball(b,ink,0,-.003,.03,.071,.078,.047)}
 else{
 ball(b,white,0,0,.003,.099,.089,.036)
 ball(b,ink,0,0,.024,.076,.084,.03)
 ball(b,iris,0,-.008,.034,.066,.074,.029)
 ball(b,ink,0,.017,.048,.046,.053,.018)
 ball(b,id===2?0x8ee9ff:id===3?0xe98e65:0xe6baff,0,-.049,.06,.033,.014,.006)
 strand(b,[[-s*.095,.016,.037],[0,.085,.039],[s*.077,.057,.028],[s*.127,.089,.014]],[.004,.017,.017,.001],ink)
 tube(b,[[-.06,.137,.001],[0,.15,.004],[.056,.14,0]],.008,id===3?brown:blue)
 ball(h,pink,s*.216,-.075,.287,.062,.029,.018)
 }
 ball(b,shine,-.018,.027,id===1?.121:id===0?.079:.068,id===1?.01:.018)
 }
 if(id===1)ball(h,0xffb6aa,0,-.129,.327,.136,.128,.058)
 let y=id===1?-.126:-.095,z=id===1?.391:.371;
 tube(h,[[-.043,y,z-.006],[0,y-(id>1?.012:0),z],[.043,y,z-.006]],.006,mat(id?0xb56152:0x412816))
}
function hair(h,id){
 const whale=id===2,dou=id===3,hue=whale?blue:dou?brown:lav;
 ball(h,hue,0,.08,-.097,.463,.447,.425)
 if(dou)box(h,brown,0,-.054,-.158,.864,.687,.502,.171)
 for(let s of [-1,1]){
 if(!dou){
 for(let j=0;j<4;j++){
 const m=s*(.26+.054*j),end=-.83-.112*Math.cos(j*3.);
 strand(h,[[m*.66,.19,-.17],[m,-.248,-.204],[m*1.24,-.56,-.24],[m*.98,end,-.239],[m*1.48,end-.055,-.112],[m*1.53,end+.067,-.076]],[.136,.125,.103,.1,.053,.002],hue)
 }
 }
 const sx=s*.37
 strand(h,[[.046*s,.461,.019],[sx*.72,.303,.233],[sx,.105,.192],[sx*1.03,-.131,.176],[sx*(dou?1.04:.81),-.304,.17]],[.088,.127,.102,.081,dou?.046:.001],hue,.83)
 if(!dou){
 strand(h,[[s*.071,.406,.217],[s*.137,.252,.305],[s*.216,.164,.314],[s*.316,.069,.278]],[.084,.103,.066,.001],hue,.62)
 strand(h,[[s*.37,.066,-.03],[s*.488,-.047,-.028],[s*.622,-.017,-.014]],[.09,.071,.001],hue)
 if(whale){bow(h,s*.413,.23,.371,.61,0x77b4ff)
 for(let n=0;n<4;n++)ball(h,white,s*(.407+n*.047),-.068,.023,.037)}
 else{strand(h,[[s*.295,.234,-.08],[s*.447,.371,-.065],[s*.436,.548,-.042],[s*.382,.625,-.04]],[.107,.092,.051,.001],white)
 for(let j=0;j<6;j++)ball(h,red,s*.363+.059*Math.cos(Q*j/6),.264+.06*Math.sin(Q*j/6),.387,.044);ball(h,gold,s*.363,.264,.433,.027)}
 }else{ball(h,skin,s*.387,-.061,.148,.065,.081,.065)}
 }
 if(dou)strand(h,[[.183,.367,.144],[.035,.326,.272],[-.189,.233,.294],[-.343,.02,.239],[-.354,-.255,.19]],[.106,.103,.101,.069,.02],brown,.72)
 else strand(h,[[-.075,.433,.131],[-.081,.278,.31],[-.026,.167,.392],[.087,.066,.378]],[.085,.103,.083,.001],hue,.63)
}
export function figure(g,id){
 const o=group(g),k=id<2,rabbit=id===1,whale=id===2,dou=id===3,dragon=id===4;
 const fur=rabbit?white:honey
 const h=group(o,0,k?.912:1.064,0)
 ball(h,k?fur:skin,0,0,0,id===0?.421:.397,rabbit?.446:.4,.365)
 face(h,id)
 if(!k)hair(h,id)
 if(rabbit){
 for(let s of [-1,1]){const ear=group(h,s*.205,.361,-.012);ear.rotation.z=-s*.391;
 ball(ear,white,0,.163,0,.13,.283,.098);ball(ear,pink,0,.17,.046,.088,.212,.06)}
 cap(h,.316,.336)
 }else cap(h,k?.401:.424,k?.261:.342,dou);
 if(k){
 ball(o,fur,0,.389,0,rabbit?.292:.4,.347,.302)
 if(rabbit){ball(o,0xffccc1,0,.34,.243,.164,.181,.067);ball(o,white,0,.28,-.311,.079);scarf(o,.599,.26)}
 for(let s of [-1,1]){
 ball(o,fur,.149*s,.096,.031,.145,.124,.168)
 ball(o,fur,(rabbit?.293:.393)*s,.388,.045,.082,rabbit?.168:.119,.082).rotation.z=s*.191
 }}
 else{
 ball(o,whale?navy:white,0,.59,0,.241,.239,.183)
 for(let s of [-1,1]){
 cyl(o,dou?eye:white,s*.119,.234,0,dou?.112:.083,.35,.077)
 ball(o,dragon?red:eye,s*.121,.063,.037,.11,.078,.147)
 bow(o,.122*s,.115,.138,.227,dou?red:gold)
 let arm=group(o,s*.207,.649,.008);arm.rotation.z=s*(whale&&s>0?2.29:.54);
 ball(arm,whale?navy:red,0,-.122,0,.081,.17,.084);cyl(arm,white,0,-.242,0,.087,.057);ball(arm,skin,0,-.287,0,.068)
 }
 if(!dou){
 cyl(o,whale?navy:red,0,.453,0,.183,.326,.375,48);trim(o,.351,.289,.343,.056)
 ring(o,.337,.009,gold,0,.351,0).rotation.x=PI/2;
 bow(o,0,.512,-.302,1.24,whale?blue:red)
 }
 if(whale){
 scarf(o,.719,.228);bell(o,0,.608,.276,.061)
 ball(o,white,0,.483,.277,.18,.145,.058);ball(o,0x548ada,0,.487,.334,.086,.051,.012)
 ball(o,ink,-.047,.49,.347,.009);ball(o,blue,.094,.519,.329,.025,.048,.017).rotation.z=-.62;
 strand(o,[[.19,.36,-.126],[.345,.223,-.254],[.503,.249,-.238]],[.082,.096,.032],blue)
 for(let s of [-1,1])ball(o,blue,.546,.258+s*.073,-.24,.059,.114,.056).rotation.z=-s*.846
 }
 if(dragon)for(let s of [-1,1]){
 const wing=new T.Shape();wing.moveTo(0,0);wing.quadraticCurveTo(.31,.24,.471,-.115);wing.quadraticCurveTo(.309,-.064,.314,-.22);wing.quadraticCurveTo(.209,-.14,.16,-.294);wing.lineTo(0,-.222);wing.closePath()
 const m=mesh(o,new T.ExtrudeGeometry(wing,{depth:.02,bevelThickness:.008,bevelSize:.01,bevelSegments:2}),mat(0xb2a4ec),s*.23,.729,-.161);m.scale.x=s
 }}
 if(!id||dou||dragon){
 const y=k?.68:.761,r=k?.483:.343;
 cyl(o,red,0,y-.134,0,r*.756,.239,r,48).scale.z=.827;
 trim(o,r*.746,y-.017,r*.622,.042);trim(o,r,y-.248,r*.826,.04)
 bow(o,0,y-.119,r*.82,.99,dou?pine:0xe13f1d);bell(o,0,y-.237,r*.87,.077)
 }
 batch(o);return o
}
