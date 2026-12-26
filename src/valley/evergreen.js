import {T,V,R,PI,Q,group,mat,lit,mesh,ball,cyl,halo,gold,brass,warm,star,ring,batch,shadow,tube} from './kit'
import {plantTree} from './pine'
export function lightTree(parent){
 let root=group(parent,0,0,-2.3),core=group(root),tree=plantTree(),t={value:0},wish={value:0};
 const H=7.3
 shadow(root,0,.097,0,11,11);cyl(core,brass,0,.32,0,.27,.56,.42);
 for(let i=0;i<13;i++){
 let u=(i+1)/13;
 cyl(core,mat(i%2?0x073127:0x084633),0,(1-u)*6.67+1.17,0,.04,1.17,2.05*Math.pow(u,.91),28)
 }
 const arrays=[]
 for(const [k,arr] of Object.entries(tree.sets)){
 for(let j=0;j<arr.length;j+=16){
 let [x,y,z,type,r,g,b,d,f,h,v,n]=arr.subarray(j,j+12);
 let pos=[x*H,.52+y*H,z*H];
 if(type===1){
 let rad=d*.0047;
 ball(core,mat([0xc4121a,0xffaf27,0xfff2d4,0x008282][n],.41,.21),...pos,rad)
 cyl(core,gold,pos[0],pos[1]+rad,pos[2],.038,.062);ball(core,warm,pos[0]-.24*rad,pos[1]+rad*.5,pos[2]+.8*rad,rad*.11);
 continue
 }
 let k1=type===0?.48:type===5?.77:type===4?.49:.71;
 arrays.push(...pos,r*k1,g*k1,b*k1,d*(type===4?.0069:type===2||type===3?.009:.0115),f,h,type)
 if(type===3&&h>.43)halo(core,...pos,.85,0xff9d36,.57)
 }}
 let palette={value:new T.Color(1,1,1)},explode={value:0};let data=new T.InterleavedBuffer(new Float32Array(arrays),10),geo=new T.BufferGeometry();
 for(let [n,len,off] of [['position',3,0],['tint',3,3],['seed',4,6]])geo.setAttribute(n,new T.InterleavedBufferAttribute(data,len,off));
 const material=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{time:t,wish,palette,explode,pixels:{value:650}},vertexShader:`
 attribute vec3 tint;attribute vec4 seed;uniform float time,wish,pixels,explode;uniform vec3 palette;
 varying vec3 lum; varying float mode;
 void main(){
 vec3 p=position; mode=seed.w;
 float tw=.54+.46*cos(time*(1.5+seed.z*2.)+seed.y*37.);
 float sh=pow(tw,6.);
 float band=exp(-pow(abs(p.y-wish*10.)*1.72,2.));
 if(mode==5.)p+=.14*vec3(sin(time+seed.z*18.),tw,sin(seed.y*25.+time));
 p.xz*=1.+.04*band;float a=2.094395*mod(floor(seed.y*83.),3.)+time*.71+p.y*.57;vec3 neb=vec3(sin(a),0.,cos(a))*(p.y*1.15+.24)+vec3(p.x*.69,4.2+p.z*.48,p.z*.69);p=mix(p,neb,explode);
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(seed.x*pixels/max(.1,-v.z)*(.89+sh*.45),1.22,53.);
 lum=tint*(.47+.33*tw+.37*sh)+vec3(1.,.58,.15)*band*.22;
 lum*=palette;if(mode==4.)lum*=.85;
 }`,fragmentShader:`
 varying vec3 lum; varying float mode;
 void main(){
 vec2 p=2.*gl_PointCoord-1.;float r=dot(p,p);if(r>1.)discard;
 float f=exp(-r*3.9);
 if(mode==2.||mode==3.)f=.52*exp(-49.*r)+.055*exp(-4.*r)+.13*exp(-abs(p.x*p.y)*123.-r*5.);
 gl_FragColor=vec4(lum*f,1.);
 }`});
 let cloud=new T.Points(geo,material);cloud.onBeforeRender=(renderer,scene,camera)=>{material.uniforms.pixels.value=Math.max(320,Math.min(1400,renderer.domElement.height*.445/Math.tan(camera.fov*Math.PI/360)))};core.add(cloud);
 for(let j=0;j<2;j++){
 let pts=[];
 for(let i=1;i<=410;i++){
 let u=i/410,a=Q*(4.28*u+.44*Math.sqrt(u)+.025*Math.sin(13*u))+.36,r=(.395*u**.86+.005)*1.115+.010;
 let y=1-.958*u+.016*u*Math.sin(2*a+.26)+.009*Math.sin(a*3.03)*u;
 let p=[H*r*Math.cos(a),.52+y*H-.07*j,H*r*Math.sin(a)];pts.push(p)
 if(j===0&&i%3===0){ball(core,warm,...p,.043);if(i%9===0)halo(core,...p,.84)}
 }
 tube(core,pts,j?.009:.018,j?warm:gold)
 }
 const cap=group(root,0,8.025,0);star(cap,0,0,0,.512,gold);star(cap,0,0,.106,.416,warm);halo(cap,0,0,.25,2.7,0xffbf42,.94);
 batch(core);
 return {root,style(color,scatter=0){palette.value.set(color);explode.value=scatter;core.children.forEach(o=>{if(o!==cloud)o.visible=scatter<.48});cap.visible=scatter<.7},update(time,flash,rot){core.rotation.y=time*.085+rot;cap.rotation.y=.24*Math.sin(time);cap.rotation.z=.05*Math.cos(1.3*time);t.value=time;wish.value=flash>0&&flash<2?flash*.5:-1}}
}
