import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group, mesh, metal, glow, ring, tau, texture, clamp} from './shapes'

function porcelain(){
  const map=texture(1024,1024,(c,w,h)=>{
    const base=c.createRadialGradient(w/2,h/2,60,w/2,h/2,w/2)
    base.addColorStop(0,'#170d34')
    base.addColorStop(.57,'#3a2852')
    base.addColorStop(.76,'#766592')
    base.addColorStop(1,'#24154c')
    c.fillStyle=base
    c.fillRect(0,0,w,h)
    c.translate(w/2,h/2)
    c.strokeStyle='#e9bb75'
    for(let i=0;i<48;i++){
      c.rotate(tau/48)
      c.lineWidth=2
      c.beginPath()
      c.moveTo(0,327)
      c.bezierCurveTo(-46,374,-16,423,0,460)
      c.bezierCurveTo(16,423,46,374,0,327)
      c.stroke()
      c.lineWidth=1
      c.beginPath()
      c.moveTo(0,359)
      c.lineTo(0,440)
      c.stroke()
      c.fillStyle='#ffe8ad'
      c.beginPath()
      c.ellipse(0,472,4,9,0,0,tau)
      c.fill()
    }
    for (const r of [304,314,325,451,456,490,496]){
      c.lineWidth=2
      c.beginPath(); c.arc(0,0,r,0,tau); c.stroke()
    }
  })
  const surface=metal(0xffffff,.29,.24)
  surface.map=map
  return surface
}

export function ballroom({low}){
  const root=group(null,0,-.05,24)
  const gold=metal('#f5ac47',.7,.24)
  const ivory=metal('#ddc9eb',.42,.26)
  const light=glow('#ffcf81',2)
  const crystal=metal('#a877ce',.57,.11)
  crystal.emissive.set('#301949')
  const stage=mesh(root,new T.CircleGeometry(6.76,128),porcelain(),0,.01,0)
  stage.rotation.x=-Math.PI/2
  mesh(root,new T.CylinderGeometry(6.77,6.3,.45,128,1,true),crystal,0,-.224,0)
  for (const [radius,y,width,material] of [[4.28,.033,.014,light],[6.57,.02,.015,light],[6.73,0,.047,gold],[6.66,-.18,.018,light],[6.33,-.39,.08,gold]]){
    ring(root,radius,width,material,0,y,0).rotation.x=Math.PI/2
  }

  // The canopy is a chain of catenaries. Each crystal is instanced from
  // the same cut rather than allocating a mesh for every crystal.
  const shapes=new Map()
  function place(geometry,material,x,y,z,sx=1,sy=sx,sz=sx,roll=0) {
    if(!shapes.has(geometry))shapes.set(geometry,{material,matrices:[]})
    const matrix=new T.Matrix4().makeRotationZ(roll)
    matrix.scale(new T.Vector3(sx,sy,sz)).setPosition(x,y,z)
    shapes.get(geometry).matrices.push(matrix)
  }
  const pillar=new T.CylinderGeometry(.09,.17,7.6,12)
  const post=new T.LatheGeometry([[0,0],[.43,0],[.42,.11],[.31,.18],[.24,.34],[.18,.37],[.19,.62],[.22,.71],[.21,.75],[0,.75]].map(p=>new T.Vector2(...p)),24)
  const jewel=new T.OctahedronGeometry(1)
  const pearl=new T.SphereGeometry(1,8,5)
  const cage=new T.TorusGeometry(.25,.029,6,20)
  const arcs=[]
  const positions=[]
  for(const angle of [-1.93,-1.36,-.83,.83,1.36,1.93]){
    const x=6.34*Math.sin(angle), z=-6.34*Math.cos(angle)
    positions.push([x,z])
    place(post,gold,x,0,z)
    place(post,gold,x,7.74,z,1,1,1,Math.PI)
    place(pillar,ivory,x,3.8,z)
    for(let i=0;i<15;i++){
      const a=i*1.03
      const width=.19-i*.004
      place(pearl,light,x+width*Math.cos(a),.82+i*.41,z+width*Math.sin(a),.033)
    }
    for(const y of [.86,.97,6.45,6.89,7.05]){
      place(cage,gold,x,y,z)
    }
    place(jewel,crystal,x,6.64,z,.28,.54,.28)
    place(pearl,light,x,7.89,z,.16)
  }
  for(let i=0;i<positions.length-1;i++){
    const [x0,z0]=positions[i], [x1,z1]=positions[i+1]
    const center=i===2
    const count=center?52:24
    for(let layer=0;layer<3;layer++){
      const path=[]
      for(let n=0;n<=count;n++){
        const u=n/count
        const x=x0+(x1-x0)*u
        const sag=1-Math.pow(2*u-1,2)
        const z=z0+(z1-z0)*u-(center?1.8:.45)*sag
        const y=7.72-(.45+layer*.37)*sag-.05*layer
        path.push(new T.Vector3(x,y,z))
        if(layer===0)continue
        place(pearl,light,x,y,z,n%3===0?.047:.028)
        if(layer===2&&n%3===1){
          const length=.22+.71*Math.pow(Math.sin(n*2.54),2)
          for(let j=0;j<5;j++)place(pearl,light,x,y-j*length/5,z,.02)
          place(jewel,crystal,x,y-length,z,.1,.27,.1)
          place(pearl,light,x,y-length-.27,z,.038)
        }
      }
      arcs.push(new T.TubeGeometry(new T.CatmullRomCurve3(path),count,.013,5))
    }
  }
  mesh(root,mergeGeometries(arcs),gold)
  arcs.forEach(a=>a.dispose())
  for(const [geo,{material,matrices}] of shapes){
    const instances=new T.InstancedMesh(geo,material,matrices.length)
    matrices.forEach((m,i)=>instances.setMatrixAt(i,m))
    root.add(instances)
  }
  const glitter=jets(root,low)
  return {root,update(t,wishTime){
    const wish=wishTime===null?0:clamp(1-(t-wishTime)/4)
    light.color.set('#ffd58c').multiplyScalar(.42+1.68*clamp(t/4)+.2*Math.sin(2*t)+wish)
    glitter(t,wish)
  }}
}

function jets(root,low){
  const count=low?700:2100
  const geometry=new T.BufferGeometry()
  const attributes=Float32Array.from({length:count*3},()=>Math.random())
  geometry.setAttribute('position',new T.BufferAttribute(attributes,3))
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0},power:{value:0}},blending:T.AdditiveBlending,
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform float time, power;
      varying float light;
      void main(){
        float a=position.y*6.283;
        float side=position.x>.5?1.:-1.;
        float v=fract(position.z+time*(.53+.17*position.y));
        float speed=fract(position.x*14.);
        float radius=v*(.35+1.1*speed);
        vec3 p=vec3(side*(3.92+.66*v)+radius*cos(a),.04,-.44+radius*sin(a));
        p.y+=v*(1.-v)*4.*(2.1+speed*4.)*power;
        light=power*(1.-v)*(.6+.4*sin(position.x*55.+time*12.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=1.8+4.9*speed;
      }`,
    fragmentShader:`
      varying float light;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float spark=max(0.,1.-length(p*vec2(3.8,1.94)));
        gl_FragColor=vec4(3.,1.45,.37,light*spark);
        #include <colorspace_fragment>
      }`
  })
  const spray=new T.Points(geometry,material)
  spray.frustumCulled=false
  root.add(spray)
  return (t,wish)=>{
    const peak=clamp(1-Math.abs(t-6.5)/3)
    material.uniforms.power.value=Math.max(peak,wish,.19*clamp(t/3))
    material.uniforms.time.value=t
  }
}
