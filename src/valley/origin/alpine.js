import * as T from 'three'
import {kingdomMaterials} from './kingdomMaterials.js'
import {mistBank, orchard} from './kingdomClouds.js'

const tau = Math.PI * 2
const { sin, cos } = Math

// Bake all the masonry, rails and miniature ornaments by material. Only the
// wheel needs a local coordinate system of its own.
class Batch {
  p = []
  uv = []
  index = []

  quad(a,b,c,d,u=1,v=1) {
    const i = this.p.length/3
    this.p.push(...a,...b,...c,...d)
    this.uv.push(0,0,u,0,u,v,0,v)
    this.index.push(i,i+1,i+2,i,i+2,i+3)
  }

  lathe(x,y,z,rings,n=12,depth=1,u=1,v=1) {
    const start = this.p.length/3
    const height = rings.at(-1)[0] - rings[0][0] || 1
    for(let j=0;j<rings.length;j++) {
      const [h,r] = rings[j]
      for(let i=0;i<=n;i++) {
        const a=(i-.5)*tau/n
        this.p.push(x+r*sin(a), y+h, z+r*depth*cos(a))
        this.uv.push((i/n-.5/n)*u+.5,(h-rings[0][0])/height*v)
        if(i>=n || j===rings.length-1)continue
        const k=start+j*(n+1)+i
        this.index.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
      }
    }
  }

  // A thin rod between two points. A common profile works for wheel spokes,
  // strings of pearls, lantern supports and ribbing on the roofs.
  bar(a,b,r,n=5) {
    const dir = new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize()
    const right = new T.Vector3(0,1,0)
    if(Math.abs(dir.y)>.95)right.set(0,0,1)
    right.cross(dir).normalize()
    const up = new T.Vector3().crossVectors(dir,right)
    const start=this.p.length/3
    for(const p of [a,b])for(let j=0;j<n;j++) {
      const s=sin(j*tau/n)*r,c=cos(j*tau/n)*r
      this.p.push(p[0]+c*right.x+s*up.x,p[1]+c*right.y+s*up.y,p[2]+c*right.z+s*up.z)
      this.uv.push(j/n, p===a?0:1)
    }
    for(let j=0;j<n;j++) {
      const k=start+j,l=start+(j+1)%n
      this.index.push(k,l,k+n,l,l+n,k+n)
    }
  }

  gem(x,y,z,r,h=r,n=6){
    this.lathe(x,y,z,[[-h,0],[0,r],[h,0]],n)
  }

  // Each ledge has the same creases from top to bottom. Secondary joints
  // vary with height, so the cliff reads as strata rather than a cone.
  cliff(x,y,z,r,depth,rings,n,random) {
    const start=this.p.length/3
    const fluting=Array.from({length:n},()=>random()-.5)
    const drop=Array.from({length:n},()=>random()-.5)
    for(let j=0;j<rings.length;j++){
      const [h,radius]=rings[j]
      for(let i=0;i<n;i++){
        const a=tau*i/n
        const phi=a+.026*sin(2*a+h*3)
        const spread=1+.08*sin(5*a)+.11*sin(9*a)+.36*fluting[i]+.075*(random()-.5)
        const w=radius*r*spread
        this.p.push(x+w*sin(phi)+h*.07*r,y+h*r*(1+.55*drop[i]),z+w*cos(phi)*depth)
        this.uv.push(i/n,j/(rings.length-1))
        if(!j)continue
        const k=start+(j-1)*n+i,m=start+(j-1)*n+(i+1)%n
        this.index.push(k,m,k+n,m,m+n,k+n)
      }
    }
  }

  bake(parent,material,copies=1) {
    if(!this.p.length)return
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.p,3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv,2))
    geo.setIndex(this.index)
    geo.computeVertexNormals()
    const object=copies===1 ? new T.Mesh(geo,material) : new T.InstancedMesh(geo,material,copies)
    if(material.name==='palace-falls')object.renderOrder=0
    parent.add(object)
    this.p=this.uv=this.index=null
    return object
  }
}

function batches() {
  return Object.fromEntries('stone wall roof gold lamp crystal basalt trees blossom falls road wheel'.split(' ').map(key=>[key,new Batch()]))
}

function palace(b,low) {
  const {wall,stone,roof,gold,lamp,crystal} = b
  function tower(x,y,z,r,h,spire,detail) {
    const n = detail ? (low?14:24) : (low?8:12)
    const ledge = y+h
    const upper = r*1.16
    stone.lathe(x,y,z,[[0,1.13*r],[.18*r,1.13*r],[.43*r,r]],n)
    wall.lathe(x,y,z,[[.4*r,r],[h,r]],n,1,Math.max(5,Math.round(7*r)),Math.max(1,Math.floor(h/1.52)))
    stone.lathe(x,ledge,z,[[-.38*r,r],[-.15*r,upper],[0,upper],[.08*r,r]],n)
    gold.lathe(x,ledge,z,[[-.11*r,upper+.02],[0,upper+.02]],n)
    const roofProfile=[[0,upper*1.04],[spire*.09,r*.92],[spire*.4,r*.55],[spire*.77,r*.19],[spire*.97,.04*r]]
    roof.lathe(x,ledge,z,roofProfile,n,1,n,Math.max(6,spire*5))
    const peak=ledge+spire
    gold.lathe(x,peak,z,[[-.26*spire,.23*r],[-.19*spire,.19*r],[-.16*spire,.14*r],[-.06*spire,.08*r],[.24*r,.024*r],[.85*r,0]],n)
    lamp.gem(x,peak+.08*r,z,.09*r,.19*r)
    if(!detail)return
    for(let i=0;i<n;i+=2) {
      const a=(i-.5)*tau/n
      const line=roofProfile.map(([off,rad])=>[x+sin(a)*rad,ledge+off,z+cos(a)*rad])
      for(let j=1;j<line.length-1;j++)gold.bar(line[j-1],line[j],.014*r,3)
      const u=x+sin(a)*1.1*r,v=z+cos(a)*1.1*r
      gold.bar([u,ledge-.12*r,v],[u,ledge+.23*r,v],r*.018,4)
      lamp.gem(u,ledge+.24*r,v,r*.04,r*.095,4)
    }
    gold.lathe(x,ledge,z,[[-.41*r,r*1.016],[-.34*r,r*1.016]],n)
    // Raking buttresses frame the stone cornice, with a raised fillet
    // beneath the lip of each roof and a second tier on the central keep.
    if(r>1.15){
      stone.lathe(x,ledge,z,[[-.55*r,r],[-.51*r,r*1.07],[-.45*r,r*1.07],[-.43*r,r]],n)
      for(let j=-3;j<=3;j++){
        const a=j*.48,s=sin(a),c=cos(a)
        gold.bar([x+r*s,ledge-.76*r,z+r*c],[x+1.16*r*s,ledge-.06*r,z+1.16*r*c],.032*r,4)
        lamp.gem(x+r*1.07*s,ledge-.51*r,z+r*1.07*c,.041*r,.067*r,4)
      }
      gold.lathe(x,ledge,z,[[spire*.32,.681*r],[spire*.345,.655*r]],n)
      if(!low){
        // Front-facing dormers break up the large tapering roof surfaces.
        for(let j=-1;j<=1;j++){
          const a=j*.87,u=x+sin(a)*.78*r,v=z+cos(a)*.78*r
          const py=ledge+.14*spire
          stone.lathe(u,py,v,[[-.04*r,.13*r],[.235*r,.16*r],[.275*r,.19*r]],8)
          roof.lathe(u,py,v,[[.271*r,.214*r],[.34*r,.14*r],[.6*r,.01*r]],8,1,6,5)
          lamp.gem(u+sin(a)*.145*r,py+.117*r,v+cos(a)*.145*r,.048*r,.104*r,6)
          gold.gem(u,py+.61*r,v,.032*r,.11*r,5)
        }
      }
    }
  }
  // A layered keep, flanked by paired galleries. Offset the rear turrets so
  // their silhouettes separate when viewed from the end of the causeway.
  stone.lathe(0,0,0,[[0,14.8],[.55,14.6],[.72,14.3],[.72,0]],48,.54)
  tower(0,.7,-1.6,3.15,8.5,4.6,true)
  tower(0,10.6,-1.6,1.21,2.8,5,true)
  tower(0,.7,4.6,2.25,4.82,2.55,true)
  for(const side of [-1,1]){
    for(const [x,y,z,r,h,spire] of [
      [2.65,.7,-2.6,1.07,10.33,4.4],[4.45,.7,.1,1.58,7.23,4.62],
      [6.28,.7,-1.26,.95,8.63,3.7],[9.25,.7,-1.7,1.7,6.7,4.64],
      [11.35,.7,-2.5,.77,7.12,3.36],[13.1,.7,-.95,1.19,4.68,3.7],
      [2.37,.7,4.4,.84,5.58,3.79],[5.8,.7,4.6,1.1,3.45,3.6],
      [10,.7,3.35,.99,3.51,3.05],[1.82,3.2,1.94,.67,5.45,3.58],
    ])tower(side*x,y,z,r,h,spire,r>1 || x===2.37)
    for(let i=0;i<3;i++){
      const x=side*(2+i*4),z=4.55-i*.6,w=2.15,height=4.65-i*.52
      wall.quad([x-w,.72,z],[x+w,.72,z],[x+w,height,z],[x-w,height,z],6,2)
      roof.quad([x-w,height,z],[x+w,height,z],[x+w,height+1.64,z-1.4],[x-w,height+1.64,z-1.4],9,9)
      gold.bar([x-w,height,z],[x+w,height,z],.075)
      for(let j=0;j<=6;j++)lamp.gem(x-w+j*w/3,height+.07,z,.055,.09)
    }
    for(let i=0;i<5;i++)tower(side*(7.3+i*1.8),.6,-4.2,.52,5.1-i*.56,2.9-i*.25,false)
  }
  // Gilded balcony over the doorway, scrolling arch and gatehouse columns.
  for(const side of [-1,1]){
    const x=1.31*side
    const profile=[[.71,.25],[.96,.25],[1.08,.14],[2.69,.14],[2.8,.21],[2.96,.21],[3.01,.13]]
    stone.lathe(x,0,6.64,profile,12)
    gold.lathe(x,0,6.64,[[2.81,.23],[2.87,.23],[2.94,.22]],12)
    for(let j=0;j<3;j++){
      const u=x+.41*side*j
      gold.bar([u,.72,6.66-j*.19],[u,3.12-j*.19,6.66-j*.19],.05)
      lamp.gem(u,3.16-j*.19,6.66-j*.19,.074,.18)
    }
  }
  for(let i=0;i<22;i++){
    const p=(j,h)=>[2.58*sin((j-11)*.081),h,4.6+2.58*cos((j-11)*.081)]
    gold.bar(p(i,5.15),p(i+1,5.15),.032)
    gold.bar(p(i,5.15),p(i+.5,5.49),.014,3)
    gold.bar(p(i+.5,5.49),p(i+1,5.15),.014,3)
    if(i%2===0)lamp.gem(...p(i+.5,5.49),.039,.071,4)
  }
  // Ceremonial central portal and gold voussoirs.
  const gate = a=>[1.05*cos(a),2.75+1.51*sin(a),6.91]
  for(let j=0;j<24;j++){
    const a=gate(Math.PI*j/24),c=gate(Math.PI*(j+1)/24)
    gold.bar(a,c,.09)
    crystal.quad([c[0],.71,6.87],[a[0],.71,6.87],a,c)
    lamp.gem(...a,.057)
  }
  for(const s of [-1,1])gold.bar([1.05*s,.71,6.91],[1.05*s,2.75,6.91],.09)
  for(let i=0;i<32;i++){
    const rosette=(a,r)=>[r*cos(a*tau/32),4.79+r*sin(a*tau/32),6.96]
    gold.bar(rosette(i,.39),rosette(i+1,.39),.043)
    if(i%2===0)gold.bar(rosette(i,.39),rosette(i+8,.39),.024)
    if(i%4===0)lamp.gem(...rosette(i,.39),.065)
  }
  lamp.gem(0,4.79,6.96,.18,.18,8)
  for(let j=-2;j<=2;j++){
    const x=j*.336
    gold.bar([x,.72,7],[x,2.75+1.51*Math.sqrt(1-(x/1.05)**2),7],.027)
    gold.bar([x-.166,1.92,7],[x+.166,2.63,7],.019)
    gold.bar([x+.166,1.92,7],[x-.166,2.63,7],.019)
    lamp.gem(x,2.28,7,.056,.105)
  }
  for(let i=0;i<8;i++) {
    const z=7+i*.34,h=.72-i*.09,w=2.5+i*.1
    stone.quad([-w,h-.09,z],[w,h-.09,z],[w,h,z],[-w,h,z])
    stone.quad([-w,h,z],[w,h,z],[w,h,z-.34],[-w,h,z-.34])
    gold.bar([-w,h,z],[w,h,z],.02)
  }
  return tower
}

function terrain(b,low,tower,random) {
  const {basalt,trees,blossom,falls,lamp,gold} = b
  const clusters=[]
  // A tapered sheet with a rounded lip. The upper part is almost horizontal,
  // then gravity takes over and the diverging streams dissolve into mist.
  function cascade(x,y,z,w,h){
    const start=falls.p.length/3
    const segments=low?10:20
    const cols=low?3:6
    for(let j=0;j<=segments;j++){
      const v=j/segments
      for(let k=0;k<=cols;k++){
        const u=k/cols
        const flare=w*(.67+.14*v+.56*v*v)
        falls.p.push(
          x+(2*u-1)*flare,
          y+.065-h*v*v,
          z+v*2.65+.14*Math.sin(7*u+v*3)
        )
        falls.uv.push(u,1-v)
        const i=start+j*(cols+1)+k
        if(j<segments&&k<cols)falls.index.push(i,i+cols+1,i+1,i+1,i+cols+1,i+cols+2)
      }
    }
  }
  function cherry(x,y,z,size){
    const height=size*(.97+.35*random())
    const trunkTop=[x+(random()-.5)*.38,y+height*.63,z]
    trees.bar([x,y-.27,z],trunkTop,.087*size)
    for(let i=0;i<4;i++){
      const a=i*2.4+x
      const r=size*(.36+.2*random())
      const radius=i===0?.2:size*.47
      const u=x+radius*sin(a),v=z+radius*cos(a)
      const h=y+height+size*((i===0?.36:0)+random()*.19)
      trees.bar(trunkTop,[u,h,v],size*.034,4)
      blossom.lathe(u,h,v,[[-.61*r,0],[-.15*r,r*.85],[.34*r,.72*r],[r*.62,0]],6)
      clusters.push([u,h,v,r])
      if(i===1||i===3){
        const end=[u,h-r*.86,v+.22]
        gold.bar([u,h,v],end,.009,3)
        lamp.gem(...end,.038,.089,4)
      }
    }
  }
  function island(x,y,z,r,depth,grove){
    basalt.cliff(x,y,z,r,depth,[[-.9,0],[-.57,.33],[-.45,.41],[-.4,.64],[-.24,.78],[-.1,.94],[-.02,.86]],low?24:52,random)
    trees.lathe(x,y,z,[[-.082*r,.82*r],[-.018*r,.97*r],[0,r*.965],[0,0]],32,depth)
    const count=Math.round((low?13:20)+r*.9)
    for(let i=0;i<count;i++){
      const a=(i+random()*.7)*tau/count,s=(.067+.096*random())*r
      const u=x+.89*r*sin(a),v=z+.89*r*cos(a)*depth
      basalt.cliff(u,y,v,s,.92,[[-(1.6+random()*2.6),0],[-1.51,.46],[-1.06,.94],[-.38,1],[0,.69]],low?5:8,random)
      const crown=s*(.58+random()*.42)
      if(Math.abs(u)<3.4)continue
      trees.lathe(u,y,v,[[-.35*s,.28*s],[-.1*s,crown],[.16*s,crown*.76],[.27*s,0]],7)
      if(cos(a)<-.36)continue
      const bush=Math.min(1.5,r*.14)
      if((grove || i%2===0) && Math.abs(u)>4){
        cherry(u,y+.08*s,v,bush*(.7+random()*.72))
      }
      const total=low?2:4
      for(let j=0;j<total;j++){
        const scale=bush*(.15+.25*random())
        const px=u+(random()-.5)*crown*2
        const pz=v+crown*(.45+random()*.57)
        clusters.push([px,y+scale*.44,pz,scale])
        if(j%2===0){
          const length=scale*(2.1+random()*3)
          trees.lathe(px,y,pz,[[-length,0],[-length*.43,scale*.36],[0,scale],[.23,0]],5)
          if(!low)lamp.gem(px,y-length,pz,.03,.061,4)
        }
      }
    }
  }
  island(0,-.014,-1.25,17.4,.68,true)
  island(-16,-.95,9,5.03,.54,false)
  return clusters
}

function causeway(b,low){
  const {stone,crystal,lamp,gold,road} = b
  road.quad([-3,0,20],[3,0,20],[3,0,9.36],[-3,0,9.36],1,20)
  for(const s of [-1,1]){
    const x=s*2.89
    stone.quad([s*3,-.34,20],[s*3,-.34,9.36],[s*3,0,9.36],[s*3,0,20])
    gold.bar([s*3,-.3,9.36],[s*3,-.3,20],.063)
    for(const line of [1.66,1.8,2.71,2.96])gold.bar([line*s,0,9.36],[line*s,0,20],line>2?.044:.023)
    for(let z=10;z<20;z+=3){
      const xx=s*(2.15+Math.sin(z*.35)*.2)
      for(const [a,c] of [[9,19],[29,20]]){
        if(z<a || z+3>c)continue
        crystal.quad([x,.04,z+3],[x,.04,z],[x,.54,z],[x,.54,z+3])
        gold.bar([x,.56,z],[x,.56,z+3],.034)
        gold.bar([x,.075,z],[x,.075,z+3],.029)
        if(!low){
          for(let i=0;i<4;i++){
            const off=z+.75*i
            gold.bar([x,.11,off],[x,.51,off+.375],.014,3)
            gold.bar([x,.51,off+.375],[x,.11,off+.75],.014,3)
            lamp.gem(x,.48,off+.375,.034,.071,4)
          }
        }
      }
      if(z>19&&z<29)continue
      stone.lathe(x,0,z,[[0,.21],[.14,.21],[.3,.124],[.53,.124],[.6,.17],[.7,.17]],8)
      gold.lathe(x,0,z,[[.65,.19],[.72,.18],[.77,.12],[.81,0]],8)
      lamp.gem(x,.9,z,.124,.185,8)
      gold.bar([xx,.01,z-.45],[xx-.25,.01,z],.016)
      gold.bar([xx,.01,z+.45],[xx-.25,.01,z],.016)
      gold.bar([xx,.01,z-.45],[xx+.25,.01,z],.016)
      gold.bar([xx,.01,z+.45],[xx+.25,.01,z],.016)
      if((z-10)%6!==0)continue
      const u=s*3.18
      gold.lathe(u,0,z,[[0,.29],[.21,.29],[.31,.15],[1.02,.09],[1.25,.14],[1.36,.082],[2.75,.058],[2.91,.26],[3,.28]],10)
      lamp.lathe(u,0,z,[[2.97,.16],[3.24,.245],[3.47,.15],[3.56,0]],8)
      gold.lathe(u,0,z,[[3.38,.23],[3.54,.105],[3.61,.11],[3.94,0]],10)
      if(!low)for(let i=0;i<6;i++){
        const a=i*tau/6
        gold.bar([u+.23*sin(a),2.95,z+.23*cos(a)],[u+.24*sin(a),3.39,z+.24*cos(a)],.018)
      }
      if(z<16||z>=31){
        for(let i=0;i<12;i++){
          const p=j=>[u,2.75-1.45*sin(j*Math.PI/12),z+j*.5]
          gold.bar(p(i),p(i+1),.012,3)
          lamp.gem(...p(i),.053)
        }
      }
    }
  }
}

function ferris(b,low) {
  const x=-16,y=7,z=9
  const spin = new T.Group(),w=batches(),pod=batches()
  spin.position.set(x,y,z)
  spin.rotation.y=.27
  for(const s of [-1,1]){
    const foot=x+s*3
    b.gold.bar([x,y,z],[foot,-1,z-s*1.1],.136)
    b.gold.bar([x,y,z-.42],[foot+s*.37,-1,z-s*1.1-.52],.075)
    b.stone.lathe(foot,-.96,z-s*1.1,[[0,.47],[.22,.47],[.55,.34],[.69,.24]],8)
  }
  const point=(i,r,d)=>[r*cos(tau*i/72),r*sin(tau*i/72),d]
  for(let i=0;i<72;i++){
    for(const r of [.67,1.02,4.71,5.27]) {
      w.gold.bar(point(i,r,0),point(i+1,r,0),.052)
      if(r>1.03)w.wheel.gem(...point(i,r,.056),.072)
    }
    if(i%4===0){
      for(const s of [-1,1]){
        w.gold.bar(point(i,.75,0),point(i+s*2,5.27,0),.022,3)
        w.gold.bar(point(i,4.71,0),point(i+s*2,5.27,0),.042,3)
      }
      const [u,v]=point(i,5.27,0)
      w.gold.bar([u,v,0],[u,v,.55],.028)
      w.wheel.gem(u,v,.49,.07)
      w.gold.bar(point(i,.68,.21),point(i+2,1.42,.11),.033,4)
      w.gold.bar(point(i+2,1.42,.11),point(i+4,.68,.21),.033,4)
    }
  }
  w.gold.bar([0,0,-.23],[0,0,.14],.63,18)
  for(let j=0;j<16;j++){
    const a=j*tau/16,r=j%2?.25:.59
    const next=(j+1)*tau/16,q=j%2?.59:.25
    w.wheel.quad([0,0,.28],[r*cos(a),r*sin(a),.15],[q*cos(next),q*sin(next),.15],[0,0,.28])
  }
  // Gimballed lantern gondolas. Each rides on the turning rim but keeps
  // its roof up and its floor level as it circles the hub.
  pod.gold.lathe(0,0,0,[[-.72,.037],[-.59,.31],[-.44,.33],[-.39,.31]],8)
  pod.wheel.lathe(0,0,0,[[-.4,.293],[-.127,.293]],8)
  pod.roof.lathe(0,0,0,[[-.154,.36],[-.082,.23],[.039,.052]],8,1,4,3)
  pod.lamp.gem(0,-.727,0,.061,.092,5)
  if(!low)for(let j=0;j<6;j++){
    const u=sin(j*tau/6)*.304,v=cos(j*tau/6)*.304
    pod.gold.bar([u,-.49,v],[u,-.134,v],.021,4)
  }
  const axis=new T.Group()
  axis.position.copy(spin.position)
  axis.rotation.y=spin.rotation.y
  const matrix=new T.Matrix4()
  const gondolas=[]
  function assemble(materials){
    for(const key of ['gold','roof','lamp','wheel']){
      gondolas.push(pod[key].bake(axis,materials[key],18))
    }
  }
  function revolve(t,phase){
    spin.rotation.z=phase??t*.081
    for(let i=0;i<18;i++){
      const a=tau*i/18+spin.rotation.z
      matrix.makeTranslation(5.27*cos(a),5.27*sin(a),.49)
      for(const cabin of gondolas)cabin.setMatrixAt(i,matrix)
    }
    for(const cabin of gondolas)cabin.instanceMatrix.needsUpdate=true
  }
  return {spin,w,axis,assemble,revolve}
}

export function kingdom({low=false}={}){
  const root=new T.Group(),b=batches()
  root.name='玫瑰星堡'
  let seed=1216
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const tower=palace(b,low)
  const clusters=terrain(b,low,tower,random)
  const bridge=new T.Group(),rails=batches()
  causeway(rails,low)
  const {spin,w,axis,assemble,revolve}=ferris(b,low)
  root.add(spin,axis,bridge)
  const drift=()=>{}
  const rustle=orchard(root,clusters,low,random)
  const {materials,update}=kingdomMaterials()
 // Carve the playable ballroom and its vestibule out of the layered palace meshes.
 for(const material of Object.values(materials)){
 const before=material.onBeforeCompile
 material.customProgramCacheKey=()=>material.name+'-interior'
 material.onBeforeCompile=function(shader,builder){
 before.call(this,shader,builder)
 shader.vertexShader='varying vec3 shellPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n shellPos=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='varying vec3 shellPos;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
 #include <clipping_planes_fragment>
 if(shellPos.z>=22.25&&shellPos.z<=30.65&&abs(shellPos.x)<2.418&&shellPos.y<4.04)discard;
 if(shellPos.y>3.68 && shellPos.y<14.70 && shellPos.z>-6.7 && ((shellPos.z<20.0 && abs(shellPos.x)<10.1)||(shellPos.z<22.85 && abs(shellPos.x)<2.54 && shellPos.y<9.4))) discard;
 `)
 }
 }
  assemble(materials)
  for(const [key,material] of Object.entries(materials)){
    b[key].bake(root,material)
    w[key].bake(spin,material)
    rails[key].bake(bridge,material)
  }
  return {root,axis,spin,update(t,lit,theme,hideBridge=false,phase){
    bridge.visible=!hideBridge
    update(t,lit,theme)
    drift(t,theme)
    rustle(t,theme)
    revolve(t,phase)
  }}
}
