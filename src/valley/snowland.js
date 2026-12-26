import {T,V,PI,Q,group,mesh,box,ball,cyl,mat,lit,brass,warm,gold,ring,halo,clip,mix,texture,star} from './kit'
import {radius,clearWay,flightFloor} from './district'
import {welcome,friends} from './winterfriends'
import {kingdom} from './origin/alpine'
import {bake} from './team'
import {seedRandom} from './pine'
const {cos,sin,hypot,abs,max,min,pow}=Math
const R=seedRandom(31224),rnd=(a,b)=>mix(a,b,R()),ss=(a,b,x)=>{let r=clip((x-a)/(b-a),0,1);return r*r*(3-2*r)}
export const route=[[0,112,0],[24,82,0],[66,69,0],[109,45,0],[132,3,0],[126,-43,0],[96,-86,14],[48,-121,32],[-12,-131,39],[-65,-106,54],[-85,-65,61],[-57,-24,68],[0,-6,77],[60,-8,66],[98,-48,50],[93,-105,32],[45,-157,10],[-28,-166,0],[-95,-142,0],[-143,-91,0],[-158,-23,0],[-138,48,0],[-95,104,0],[-40,142,0],[0,158,0]]
export const course=new T.CatmullRomCurve3([[0,162,0],...route].map(([x,z,y])=>V(x,y,z)))
export const ground=(x,z)=>{
 let d=hypot(x,z),lake=ss(40,54,hypot((x-124)*1.23,z-6))
 return ss(29,39,radius(x,z))*(1-(1-ss(10,16,abs(x)))*(1-ss(68,81,z))*ss(-12,0,z))*lake*(.7*cos(x*.064+z*.051)+.68*sin(x*.074-z*.038)+.68*sin(x*.032+z*.087)+ss(155,300,d)*(6+6*sin(z*.041+x*.021)+3*cos(x*.047)))
}
export const worldTime={value:0}
export function sky(scene){
 const dome=mesh(scene,new T.SphereGeometry(650,48,36),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{t:worldTime},
 vertexShader:'varying vec3 v; void main(){ v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec3 v; uniform float t;
 void main(){
 vec3 n=normalize(v);float h=max(n.y,0.);
 vec3 col=mix(vec3(.47,.55,.81),vec3(.087,.184,.385),smoothstep(-.055,.26,h));
 col=mix(col,vec3(.012,.022,.108),smoothstep(.15,.7,h));
 col+=vec3(.24,.044,.08)*exp(-h*13.);
 vec2 a=normalize(n.xz);
 for(int i=0;i<3;i++){
 float k=float(i),u=a.x*3.+a.y*2.7+k*3.345+t*.048;
 float line=.24+.092*sin(u*1.8)+.054*sin(4.*u+.38*sin(u*12.))+k*.116;
 float z=h-line;
 float ribbon=exp(-abs(z)*10.)*smoothstep(-.045,.02,z)*(.48+.32*sin(6.2*u)+.14*sin(37.*u+t*.15)+.08*sin(93.*u));
 col+=mix(vec3(.0,.63,.48),vec3(.40,.13,.57),smoothstep(.21,.51,h))*ribbon;
 }
 float d=distance(n,normalize(vec3(-.727,.381,-1.)));
 col+=vec3(.17,.23,.28)*exp(-d*7.)+vec3(.48,.42,.31)*exp(-d*22.);
 col=mix(col,vec3(1.,.973,.86)-.029*sin(173.*n.x+sin(n.y*235.))*cos(n.y*105.),1.-smoothstep(.040,.041,d));
 gl_FragColor=vec4(col,1.);
 }`
 }))
 dome.renderOrder=-30
 const points=[],colors=[]
 for(let i=0;i<3200;i++){
 let h=R(),r=490*Math.sqrt(1-h*h),a=Q*R(),b=R()**3
 points.push(r*sin(a),h*490,r*cos(a)); colors.push(b*.87,b*.94,b)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const stars=new T.Points(geo,new T.PointsMaterial({fog:false,size:1.52,sizeAttenuation:false,transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending}));dome.add(stars)
 // Three differently lit ridgelines with wind-carved ravines.
 for(let j=0;j<3;j++){
 const pos=[],col=[],idx=[],n=400,H=12,delta=Q/n
 for(let i=0;i<=n;i++){
 let a=delta*i,m=3*j,peak=34+14*j+16*sin(7*a+m)+13*sin(19*a+m)+7*sin(36*a+m)+4*cos(54*a+m)+rnd(-2,2)
 for(let l=0;l<=H;l++){
 let f=l/H,r=263+j*64+106*f+14*sin(a*22+f*2)+8*sin(62*a+f)+rnd(-5,5)
 let h=mix(-13,peak,f)+sin(f*PI)*(rnd(-5,5)+7*cos(31*a+f))
 pos.push(r*sin(a),h,r*cos(a))
 let c=new T.Color(0x243861).lerp(new T.Color(0xcce6ff),ss(.51,.87,f+rnd(-.13,.13)))
 col.push(c.r,c.g,c.b)
 let k=i*(H+1)+l;if(i<n&&l<H)idx.push(k,k+1,k+H+1,k+1,k+H+2,k+H+1)
 }}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx)
 let ridge=mesh(scene,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));ridge.geometry.computeVertexNormals()
 }
 return dome
}
function fir(){
 const g=group(),wood=mat(0x392334),green=mat(0x103648),frost=mat(0xd0e5ff)
 cyl(g,wood,0,1,0,.088,2.2,.174,6)
 for(let i=0;i<6;i++){
 let Y=.69+.97*i,r=1.84-i*.207,n=16,h=2.74-i*.17
 const variation=Array.from({length:n},(_,k)=>(k%2?.81:1.03)*rnd(.9,1.11))
 for(let isSnow of [false,true]){
 const p=[],idx=[]
 for(let j=0;j<4;j++)for(let k=0;k<n;k++){
 let u=k*Q/n+.33*i,tip=variation[k],a=[.06,1,.48,.017][j]*tip*r*(isSnow?.931:1),b=Y+[.03,0,.389,1][j]*h+((1-tip)*.99+(isSnow?.186:0))*(1-.31*j)
 p.push(sin(u)*a,b,cos(u)*a)
 if(j<3){let t=j*n+k,l=j*n+(k+1)%n;idx.push(t,l,t+n,l,l+n,t+n)}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(g,geo,isSnow?frost:green)
 }}
 bake(g);return g
}
function house(){
 const bulb=new T.IcosahedronGeometry(.091,0);const g=group(),wood=mat(0x642634),edge=mat(0x321e35),roof=mat(0x163952),snow=mat(0xf6faff),light=lit(0xffca65)
 box(g,wood,0,1.36,0,6,4.06,5.7)
 cyl(g,wood,0,3.27,0,3.44,5.7,3.44,3).rotation.x=PI/2
 for(let s of [-1,1]){
 for(let i=0;i<9;i++)box(g,edge,0,i*.369,s*2.86,6.05,.043,.055)
 for(let [a,h,c] of [[0,.29,roof],[.23,.25,snow]])box(g,c,s*1.735,5.02+a,0,5.41,h,7).rotation.z=-s*.766
 for(let i=0;i<11;i++)for(let z of [-3.56,3.56])mesh(g,bulb,i%3?warm:light,(.04+i*.335)*s,6.494-i*.326,z)
 for(let i of [-1,1]){
 box(g,edge,2.926*s,1.683,i*2.911,.293,3.596,.204)
 for(let j of [0,1]){
 let unit=group(g,j?3.03*i:s*1.91,1.849,j?s*1.37:2.932*i);if(j)unit.rotation.y=PI/2
 box(unit,edge,0,0,0,1.38,1.72,.12)
 box(unit,light,0,0,0,1.095,1.471,.15)
 box(unit,edge,0,0,0,.097,1.492,.19);box(unit,edge,0,.19,0,1.21,.093,.19)
 box(unit,snow,0,-.867,0,1.558,.136,.39)
 }}
 box(g,edge,0,1.272,s*2.93,1.46,2.68,.21)
 box(g,light,0,1.93,s*3.051,.784,.716,.09)
 cyl(g,light,0,4.549,s*2.921,.61,.22,.61,12).rotation.x=PI/2
 box(g,edge,0,4.549,s*3.051,.079,1.253,.088);box(g,edge,0,4.549,s*3.051,1.253,.079,.088)
 }
 box(g,wood,1.87,5.84,-1,.83,2.64,.83);box(g,snow,1.87,7.19,-1,1.15,.29,1.14)
 bake(g);return g
}
export function woods(scene,trees,low){
 const detailed=fir(),mini=group(),frost=mat(0xd0e5ff),green=mat(0x103648)
 for(let i=0;i<4;i++){
 let r=1.87-i*.316,y=2.1+i*1.32
 cyl(mini,green,0,y,0,0,2.84,r,6)
 cyl(mini,frost,0,y+.23,0,0,2.87,r*.936,6)
 }
 bake(mini)
 const make=model=>model.children.filter(o=>o.isMesh).map(o=>{
 const m=new T.InstancedMesh(o.geometry,o.material,trees.length);scene.add(m);m.frustumCulled=false;return m})
 const large=make(detailed),small=make(mini)
 const obj=new T.Object3D(),cache=trees.map(([x,y,z,s,a])=>{obj.position.set(x,y,z);obj.scale.setScalar(s);obj.rotation.y=a;obj.updateMatrix();return obj.matrix.clone()})
 const f=new T.Frustum(),m=new T.Matrix4(),sphere=new T.Sphere()
 return cam=>{
 cam.updateMatrixWorld()
 f.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 let l=0,s=0
 for(let i=0;i<trees.length;i++){
 let [x,y,z,scale]=trees[i]
 sphere.center.set(x,y+3.65*scale,z);sphere.radius=4.25*scale
 if(!f.intersectsSphere(sphere))continue
 const d=cam.position.distanceToSquared(sphere.center)
 if(d>(low?85000:145000))continue
 let hi=d<(low?2600:6400),k=hi?l++:s++
 for(let item of hi?large:small)item.setMatrixAt(k,cache[i])
 }
 for(let o of large){o.count=l;o.instanceMatrix.needsUpdate=true}
 for(let o of small){o.count=s;o.instanceMatrix.needsUpdate=true}
 }
}
function array(g,model,data){
 model.traverse(m=>{if(m.isMesh){
 const out=new T.InstancedMesh(m.geometry,m.material,data.length),obj=new T.Object3D()
 data.forEach(([x,y,z,scale,rot],i)=>{obj.position.set(x,y,z);obj.scale.setScalar(scale);obj.rotation.y=rot;obj.updateMatrix();out.setMatrixAt(i,obj.matrix)})
 g.add(out)
 }})
}
function grove(scene,low){
 array(scene,welcome(),friends.map(([x,z,s,a])=>[x,ground(x,z),z,s,a]))
 const obs=[],homes=[],trees=[],lamps=[],sparkles=[],track=course.getSpacedPoints(230)
 const grain=texture(512,512,(c,w,h)=>{
 c.fillStyle='#e9edf9';c.fillRect(0,0,w,h)
 for(let i=0;i<45000;i++){c.fillStyle=i%2?'#ffffff66':'#445db11b';c.fillRect(w*R(),h*R(),R()*6,.35+R())}
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(80,80)
 const shade=texture(low?1536:3072,low?1536:3072,(c,w,h)=>{
 c.translate(w/2,h/2);c.scale(w/640,w/640)
 c.fillStyle='#bacef7';c.fillRect(-320,-320,640,640)
 function patch(x,z,rx,rz,color,rad=0){
 c.save();c.translate(x,z);c.rotate(rad);c.scale(rx,rz)
 let grad=c.createRadialGradient(0,0,.09,0,0,1);grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(let j=0;j<3500;j++)patch(rnd(-320,320),rnd(-320,320),rnd(5,52),rnd(1,18),j%2?'#fffffe27':'#625aac31',-.44)
 patch(0,0,90,82,'#382369f8')
 for(let [x,z] of friends){patch(x,z,4.2,2.22,'#322c74ec');patch(x-1,z+1,3,1.36,'#4d4982bd',-.71)}
 // Glacial ice and pale cracks under the snow rim.
 c.save();c.translate(124,6);c.scale(.81,1);patch(0,0,46,46,'#e7ffff')
 c.beginPath()
 for(let i=0;i<=180;i++){let a=Q*i/180,r=35+1.6*sin(a*7)+1.8*sin(a*5);c.lineTo(cos(a)*r,sin(a)*r)}
 c.clip();c.fillStyle='#4c95c9';c.fillRect(-44,-44,88,88)
 for(let i=0;i<159;i++)patch(rnd(-39,39),rnd(-39,39),rnd(6,30),rnd(.2,4),i%2?'#b9fbff56':'#313c893d',.34)
 c.strokeStyle='#cffaff66';c.lineWidth=.15
 for(let i=0;i<25;i++){c.beginPath();let x=rnd(-38,38),z=rnd(-38,38),a=Q*R();c.moveTo(x,z);for(let n=0;n<6;n++){a+=rnd(-.7,.7);x+=4*cos(a);z+=4*sin(a);c.lineTo(x,z)}c.stroke()}
 c.restore()
 for(let j=0;j<track.length;j++){
 let p=track[j];if(p.y>4)continue
 patch(p.x,p.z,10,10,'#f8faff48')
 if(j%4===0||j===1){
 const a=course.getTangentAt(j/230)
 for(let s of [-1,1]){let x=p.x+s*a.z*8,z=p.z-s*a.x*8
 if(clearWay(x,z)||(x>0&&x<23&&z>147)||track.some(v=>v.y<4&&hypot(x-v.x,z-v.z)<5.1))continue
 lamps.push([x,ground(x,z),z,1,0]);patch(x,z,4,4,'#ffd797fa')
 halo(scene,x,ground(x,z)+2.34,z,3.6,0xff9738,.98)
 }}
 }
 for(let [[x,z],[u,v]] of [[[0,161],[-39,119]],[[-39,119],[-44,112]],[[0,161],[0,65]],[[0,83],[-29,96]],[[-44,77],[-46,49]]]){
 let d=hypot(x-u,z-v)
 for(let i=0;i<d;i+=1.28){let f=i/d;patch(mix(x,u,f),mix(z,v,f),4.35,4.35,'#fff8e657')}
 }
 for(let [cx,cz] of [[-89,62],[55,124],[86,-34],[-108,-45],[-82,-82],[-111,1],[168,46],[-26,-95]]){
 for(let i=0;i<6;i++){
 let x=cx+(i%3-1)*14+rnd(-1,1),z=cz+(i<3?-8:8),s=rnd(.88,1.29)
 if(clearWay(x,z)||track.some(p=>p.y<10&&hypot(x-p.x,z-p.z)<14)||hypot(x,z)<73)continue
 let y=ground(x,z)
 homes.push([x,y,z,s,rnd(-.4,.4)]);obs.push([x,z,5*s,y+8*s])
 patch(x,z,10,10,'#2a1e5aff');patch(x,z+3.8*s,9,6,'#ffad49ef');patch(x,z-3.8*s,9,6,'#ffad49ef')
 halo(scene,x,y+2.6*s,z+3.32*s,8*s,0xff8033,.55)
 }}
 for(let i=0;i<(low?1250:2100);i++){
 let x=rnd(-290,290),z=rnd(-290,290),d=hypot(x,z),s=rnd(.47,1.71)
 if(clearWay(x,z)||friends.some(([u,v])=>hypot(x-u,z-v)<5)||d>306||d<65||abs(x)<15&&z>0||hypot((x-124)*1.24,z-6)<40||
    homes.some(([u,,v])=>hypot(x-u,z-v)<8)||track.some(p=>p.y<13&&hypot(x-p.x,z-p.z)<11.5)||
    (d<187&&R()>.43+.26*sin(x*.091)*sin(z*.055)))continue
 trees.push([x,ground(x,z)-.18,z,s,R()*Q]);patch(x,z,s*5,s*5,'#1e285ddc');patch(x-s*2,z+s*1.9,s*6,s*1.88,'#434688af',-.78)
 if(d<238)obs.push([x,z,1.8*s,ground(x,z)+7.52*s])
 if(d<180&&R()>.48){
 for(let k=0;k<45;k++){
 let a=k*.55,h=k/45,r=(1.81-h*1.32)*s
 sparkles.push([x+r*cos(a),ground(x,z)+(1.21+h*5.1)*s,z+r*sin(a),R()>.22?[1,.71,.21]:[1,.087,.043]])
 }}
 }
 })
 const lamp=group()
 cyl(lamp,brass,0,.92,0,.074,2.49,.117,8);cyl(lamp,gold,0,.16,0,.196,.79,.271,8)
 cyl(lamp,brass,0,1.98,0,.315,.21,.108,8)
 cyl(lamp,warm,0,2.341,0,.259,.56,.176,8);cyl(lamp,gold,0,2.747,0,.048,.282,.356,8)
 const red=mat(0xd31324)
 cyl(lamp,red,0,1.727,0,.128,.238,.124,8)
 for(let i=0;i<5;i++)cyl(lamp,i%2?red:mat(0xf6f1dd),0,.68+i*.203,0,.108,.205,.116,8)
 for(let s of [-1,1]){
 let bow=mesh(lamp,new T.OctahedronGeometry(.201),red,s*.168,1.704,.091);bow.scale.set(1.174,.826,.62)
 box(lamp,red,s*.139,1.477,.091,.088,.41,.057).rotation.z=s*.432
 }
 mesh(lamp,new T.IcosahedronGeometry(.082,0),gold,0,1.7,.17)
 bake(lamp);array(scene,lamp,lamps);const forest=woods(scene,trees,low);array(scene,house(),homes)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(sparkles.flatMap(p=>p.slice(0,3)),3));geo.setAttribute('color',new T.Float32BufferAttribute(sparkles.flatMap(p=>p[3]),3))
 scene.add(new T.Points(geo,new T.PointsMaterial({size:.164,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})))
 const plane=new T.PlaneGeometry(640,640,320,320);plane.rotateX(-PI/2)
 let pts=plane.attributes.position
 for(let i=0;i<pts.count;i++)pts.setY(i,ground(pts.getX(i),pts.getZ(i)))
 plane.computeVertexNormals()
 let snow=new T.MeshStandardMaterial({map:shade,roughness:.68,metalness:.02})
 snow.onBeforeCompile=s=>{
 s.uniforms.grain={value:grain}
 s.fragmentShader='uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec3 flake=texture2D(grain,vMapUv*80.).rgb;
 diffuseColor.rgb*=.85+.24*flake;
 diffuseColor.rgb+=.34*smoothstep(.84,.98,flake.r);
 `)
 }
 mesh(scene,plane,snow).receiveShadow=true
 return {obs,homes,lamps,forest}
}
export function flurry(scene){
 const geom=new T.BufferGeometry(),p=[]
 for(let i=0;i<2300;i++)p.push(R()*66,R()*46,R()*66)
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const s=new T.Points(geom,new T.ShaderMaterial({
 uniforms:{t:worldTime},transparent:true,depthWrite:false,
 vertexShader:`uniform float t;varying float o;
 void main(){
 vec3 extent=vec3(66.,46.,66.);
 vec3 p=position+vec3(sin(t*.96+position.z)*.64+t*.72,-t*(1.44+fract(position.y)*1.5),cos(t+position.x)*.56);
 p=mod(p-cameraPosition+extent*.5,extent)-extent*.5;
 vec4 v=viewMatrix*vec4(p+cameraPosition,1.);
 o=smoothstep(1.,5.,-v.z)*(1.-smoothstep(18.,32.,length(p)))*.9;
 gl_PointSize=clamp(39./max(-v.z,.1),1.,9.);
 gl_Position=projectionMatrix*v;
 }`,fragmentShader:`varying float o;void main(){gl_FragColor=vec4(.94,.97,1.,o*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5))));}`
 }));s.frustumCulled=false;scene.add(s)
}
export function snowland(low){
 const scene=new T.Scene(),dome=sky(scene),land=kingdom({low:true})
 scene.fog=new T.FogExp2(0x738ecb,.00279)
 const sun=new T.DirectionalLight(0xffe5c1,2.04),moon=new T.DirectionalLight(0xb9defe,1.55)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:60});sun.shadow.normalBias=.024;sun.shadow.bias=-.00038
 moon.position.set(-6,5,-7);scene.add(sun,sun.target,moon,new T.HemisphereLight(0xd4e1ff,0xb88fa6,1.23))
 land.root.scale.setScalar(3.2);land.root.position.y=1.35;scene.add(land.root)
 const theme={gold:'#ffd27c',pink:'#ffacbf',blue:'#90eeff',violet:'#8370f9'}
 const {obs,homes,lamps,forest}=grove(scene,low);flurry(scene)
 // Spatial grid limits collision tests to the immediate neighbourhood.
 const cells=new Map(),id=(x,z)=>Math.floor(x/16)*1000+Math.floor(z/16)
 for(let o of obs){let key=id(o[0],o[1]);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(o)}
 function clearance(x,z){
 const d=hypot(x,z+4)
 let h=max(flightFloor(x,z),-4,78*ss(75,9,d)-4,59*ss(48,10,hypot(max(0,abs(x)-40),z+3))-4,53*ss(44,10,hypot(x+51,z-29))-4,21*ss(22,9,hypot(x,max(0,z-63,27-z)))-4)
 const bin=id(x,z)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 let a=cells.get(bin+i*1000+j);if(!a)continue
 for(let [u,v,r,y] of a){
 const dist=hypot(x-u,z-v)
 if(dist<r+6)h=max(h,(y+4)*ss(r+6,r+1,dist)-3)
 }}
 return h
 }
 function touchdown(p,yaw){
 const a=sin(yaw),b=cos(yaw)
 for(let r=2;r<=106;r+=2){
 for(let j=0;j<36;j++){
 let angle=yaw+Q/36*Math.ceil(j/2)*(j%2?-1:1),x=p.x+r*sin(angle),z=p.z-r*cos(angle)
 if(hypot(x,z)>228)continue
 let floor=ground(x,z)
 if(max(clearance(x,z),clearance(x+a*5,z-b*5),clearance(x-a*2,z+b*2))<floor-.14)return {x,z}
 }}
 }
 return {scene,homes,obs,lamps,land,clearance,touchdown,update(t,cam,p,phase){
 forest(cam);worldTime.value=t;dome.position.copy(cam.position);land.update(t,1,theme,false,phase)
 sun.target.position.copy(p);sun.position.copy(p).add(V(12,21,-12))
 }}
}
