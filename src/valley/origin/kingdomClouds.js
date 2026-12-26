import * as T from 'three'

// Bake a lit billow from a height field once. The same texture can then be
// reused by all the layers of mist, including on phones without float targets.
function cloudTexture(random) {
  const n=192
  const values=Float32Array.from({length:128*128},()=>random()-.5)
  const at=(x,y)=>values[(x&127)+(y&127)*128]
  const smooth=t=>t*t*(3-2*t)
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
    return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1))
  }
  const field=new Float32Array(n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n
    let density=.69-4*((u-.5)**2+(v-.5)**2)
    for(let octave=0;octave<6;octave++){
      const scale=3.4*2**octave
      density+=noise(u*scale+.73,v*scale-.4)*.56*.51**octave
    }
    field[x+y*n]=density
  }
  const bytes=new Uint8Array(n*n*4)
  const saturate=t=>Math.min(1,Math.max(0,t))
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
    const i=x+y*n
    const alpha=smooth(saturate((field[i]+.12)*2.84))
    const slope=(field[i-n]-field[i+n])*3.4+(field[i-1]-field[i+1])*1.2
    const light=saturate((y/n-.18)*1.38+slope)
    const silver=saturate(1-Math.abs(field[i]-.09)*5)*light
    bytes[4*i]=Math.floor(light*255)
    bytes[4*i+1]=Math.floor(silver*255)
    bytes[4*i+2]=Math.floor(saturate(field[i])*255)
    bytes[4*i+3]=Math.floor(alpha*255)
  }
  const texture=new T.DataTexture(bytes,n,n)
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}

export function mistBank(root,low,random){
  const layers=[]
  function row(count,span,y,z,width,height,strength){
    for(let i=0;i<count;i++) {
      const x=((i+random()*.76)/count-.5)*span
      layers.push({
        x,y:y+(random()-.5)*height*.37,z:z+random()*3,
        width:width*(.7+random()*.65),height:height*(.68+random()*.6),strength
      })
    }
  }
  row(17,162,-2.3,-43,27,9,.96)
  row(14,124,-4.1,-25,21,11,.93)
  row(14,94,-6.8,-6,20,12,.91)
  row(12,72,-6.5,6,17,9,.96)
  row(12,68,-7.2,14,15,10,.92)
  row(12,55,-5.2,21,11,7,.85)
  row(10,48,-5.1,28,13,7,.85)
  row(9,47,-5.2,34,13,7,.9)
  row(10,41,-4.5,42,11,7,.86)
  if(!low) {
    row(15,65,-2.3,9,10,3,.48)
    row(12,60,-2.4,18,9,4,.59)
    row(9,41,-2.1,30,7,3,.45)
  }
  layers.sort((a,b)=>a.z-b.z)
  const mist=new T.MeshBasicMaterial({
    map:cloudTexture(random),transparent:true,depthWrite:false,fog:false
  })
  const time={value:0}
  const hue={value:new T.Color()}
  mist.onBeforeCompile=shader=>{
    shader.uniforms.mistTime=time
    shader.uniforms.haze=hue
    shader.vertexShader='uniform float mistTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=instanceMatrix[3].x+.93*instanceMatrix[3].z;
      transformed.x+=.06*sin(mistTime*.23+phase);
      transformed.y+=.055*cos(mistTime*.16+phase*.81);
    `)
    shader.fragmentShader='uniform vec3 haze;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 cloud=texture2D(map,vMapUv);
      vec3 shadow=vec3(.076,.05,.19);
      vec3 mid=haze*.75+vec3(.082,.019,.041);
      vec3 color=mix(shadow,mid,cloud.r);
      color+=vec3(.64,.26,.24)*cloud.g*cloud.g;
      color+=haze*.06*cloud.b;
      diffuseColor*=vec4(color,cloud.a);
    `)
  }
  const bank=new T.InstancedMesh(new T.PlaneGeometry(1,1),mist,layers.length)
  const pose=new T.Object3D()
  layers.forEach(({x,y,z,width,height,strength},i)=>{
    pose.position.set(x,y,z)
    pose.scale.set(width,height,1)
    pose.rotation.set(-.22,0,(random()-.5)*.2)
    pose.updateMatrix()
    bank.setMatrixAt(i,pose.matrix)
    bank.setColorAt(i,new T.Color().setScalar(strength))
  })
  bank.renderOrder=-1
  root.add(bank)
  return (t,theme)=>{
    time.value=t
    hue.value.set(theme.violet)
  }
}

// Each small spray in the canopy is shaded in world space, preserving the
// texture and shape of the trees even when the camera is close to the bridge.
export function orchard(root,clusters,low,random){
  const count=low?19:38
  const positions=[],shades=[]
  for(const [x,y,z,r] of clusters)for(let i=0;i<count;i++){
    const a=random()*Math.PI*2,v=random()*2-1,h=Math.sqrt(1-v*v)
    positions.push(x+r*h*Math.sin(a),y+r*.7*v,z+r*h*Math.cos(a))
    shades.push(.38+random()*.63+v*.32,r*(.26+random()*.33))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('cluster',new T.Float32BufferAttribute(shades,2))
  const mat=new T.ShaderMaterial({
    uniforms:{rose:{value:new T.Color()},time:{value:0},resolution:{value:720}},
    vertexShader:`
      uniform float time,resolution;
      attribute vec2 cluster;
      varying float shade;
      void main(){
        vec3 p=position;
        p.x+=.034*sin(p.z+p.y+time*1.52);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(cluster.y*resolution*projectionMatrix[1][1]*.5/-mv.z,1.,44.);
        shade=cluster.x;
      }`,
    fragmentShader:`
      uniform vec3 rose;
      varying float shade;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float r=length(p);
        float scallop=.415+.073*cos(atan(p.y,p.x)*5.);
        if(r>scallop)discard;
        vec3 shadeColor=mix(rose*vec3(.17,.1,.26),rose*1.25+vec3(.41,.13,.15),clamp(shade*.84-p.y*.54,0.,1.));
        gl_FragColor=vec4(shadeColor,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const blooms=new T.Points(geo,mat)
  const dimensions=new T.Vector2()
  blooms.onBeforeRender=renderer=>{
    const target=renderer.getRenderTarget()
    mat.uniforms.resolution.value=target?target.height:renderer.getDrawingBufferSize(dimensions).y
  }
  root.add(blooms)
  return (t,theme)=>{
    mat.uniforms.rose.value.set(theme.pink)
    mat.uniforms.time.value=t
  }
}
