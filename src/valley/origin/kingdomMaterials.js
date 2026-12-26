import * as T from 'three'

// The windows are drawn on the stone with distance fields. One set of UVs
// encodes the bay and storey of each room, including those on round towers.
const declarations = /* glsl */`
  uniform float courtTime, illumination;
  uniform vec3 champagne, rose, iris, ice;
  varying vec2 facade;
  varying vec3 site;
`

const surfaces = {
  wall: /* glsl */`
    vec2 arch = fract(facade)-.5;
    float x=abs(arch.x), y=arch.y;
    float aa=clamp(length(fwidth(facade))*.48,.002,.16);
    float edge=max(-y-.316,length(vec2(x+.154,max(y-.02,0.)*1.03))-.403);
    vec2 room=floor(facade);
    float variation=fract(sin(dot(room,vec2(73.4,32.1)))*839.71);
    float start=clamp(.34+.43*variation+.018*site.y-.016*abs(site.x),.09,.87);
    float on=smoothstep(start-.02,start+.08,illumination);
    float glass=1.-smoothstep(-aa,aa,edge);
    float frame=1.-smoothstep(.044-aa,.044+aa,abs(edge-.039));
    float transom=min(abs(y+.09),abs(y+.231));
    float tracery=length(vec2(x-.119,max(0.,y+.016)*1.2))-.112;
    float roseWindow=abs(length(vec2(x*.74,y-.18))-.057);
    float mullion=min(min(abs(tracery),roseWindow),min(x+.42*max(0.,y-.02),transom));
    float lattice=smoothstep(.003-aa,.022+aa,mullion);
    float recess=smoothstep(-.05,.056,edge);
    float molding=smoothstep(.444-aa,.465+aa,abs(y));
    float rib=smoothstep(.408-aa,.437+aa,x);

    // Recessed arches, ribbed pilasters, a cornice and gilded spandrels.
    vec3 stoneColor=diffuseColor.rgb*(.58+.31*sin(x*66.)*rib+.1*arch.y);
    stoneColor*=.47+.53*recess;
    stoneColor*=1.-.42*smoothstep(.32,.5,y);
    stoneColor*=.86+.14*smoothstep(.0,.06,abs(abs(y)-.428));
    float trim=max(frame,molding);
    stoneColor=mix(stoneColor,champagne*vec3(.58,.42,.25),trim);
    float jewel=1.-smoothstep(.052-aa,.054+aa,abs(x-.376)+abs(y-.305));
    diffuseColor.rgb=mix(stoneColor,vec3(.044,.028,.098),glass);
    vec3 candle=mix(champagne*vec3(1.,.47,.16),champagne,variation)*(.82-.64*y);
    candle*=.47+.59*smoothstep(.09,.45,variation);
    totalEmissiveRadiance+=candle*(.5*jewel+.088*trim+on*(
      glass*(.22+lattice*(1.51+variation*.83))+.13*exp(-11.*max(0.,edge))));
    totalEmissiveRadiance+=iris*.055*(.5-y);
  `,
  roof: /* glsl */`
    float row=facade.y;
    vec2 tile=fract(vec2(facade.x*2.+floor(row)*.5,row))-.5;
    float scallop=tile.y+.44*tile.x*tile.x;
    float seam=smoothstep(.34,.43,abs(scallop));
    float rib=smoothstep(.45,.49,abs(fract(facade.x)-.5));
    float textureWeight=1.-smoothstep(.44,1.7,length(fwidth(facade)));
    float bottom=smoothstep(0.,3.,row);
    diffuseColor.rgb*=.36+.69*bottom;
    diffuseColor.rgb*=1.-textureWeight*(.37*seam-.15*tile.y);
    diffuseColor.rgb+=iris*.065;
    totalEmissiveRadiance+=iris*.023+ice*textureWeight*.057*rib;
  `,
  road: /* glsl */`
    // Mother-of-pearl parquet, inset brass stars, reflected light.
    vec2 uv=site.xz;
    float x=abs(uv.x),z=uv.y;
    float light=smoothstep(.025,.33,illumination+.005*(z-37.));
    float aa=clamp(length(fwidth(uv))*.36,.003,.09);
    vec2 diagonal=vec2(uv.x+uv.y,uv.x-uv.y)*.625;
    vec2 panel=abs(fract(diagonal)-.5);
    float paving=max(panel.x,panel.y);
    float grout=smoothstep(.481-aa,.481+aa,paving);
    float inlay=1.-smoothstep(.011,.011+aa,abs(paving-.423));
    vec2 p=vec2(x,mod(z+1.6,3.2)-1.6);
    float d=length(p),angle=atan(p.y,p.x+.00001);
    float flower=abs(d-.79-.12*cos(8.*angle));
    float arabesque=1.-smoothstep(.019,.019+aa,
      min(min(abs(d-1.),flower),abs(d-.51-.31*cos(angle*4.))));
    float line=1.-smoothstep(.026,.026+aa,abs(x-1.54-.045*cos(7.85*z)));
    float gold=max(arabesque,max(line,.35*inlay));
    float caustics=sin(x*6.+z*.45+1.1*sin(z*.81)+courtTime*.5);
    float shine=pow(.5+.5*caustics,4.);
    float pool=exp(-.9*length(vec2(x-3.,mod(z-1.,6.)-3.)));
    vec3 base=mix(vec3(.52,.244,.137),vec3(.081,.056,.17),smoothstep(1.64,1.79,x));
    diffuseColor.rgb=mix(base,champagne*vec3(.9,.64,.45),gold);
    float shadow=.59+.41*smoothstep(0.,.46,abs(2.89-x));
    diffuseColor.rgb*=shadow*(1.-.35*grout);
    float shimmer=pow(.5+.5*cos(z*4.7+courtTime*3.5),6.);
    float scintillation=exp(-4.*abs(x-2.78))*shimmer;
    totalEmissiveRadiance+=champagne*vec3(1.,.68,.36)*(
      (.04+.16*light+.06*shine)*(1.-smoothstep(1.6,1.8,x))
      +gold*light*.82+pool*light*1.1+scintillation*light*.7);
    totalEmissiveRadiance+=iris*.094*(1.+shine);
  `,
  gold: /* glsl */`
    float edge=smoothstep(1.2,2.4,site.y);
    float gleam=.5+.5*cos(site.y*7.+site.z*2.+site.x*3.-courtTime*1.9);
    diffuseColor.rgb*=champagne;
    totalEmissiveRadiance+=champagne*vec3(1.,.61,.26)*(
      .052+illumination*(.14+.12*edge+.58*pow(gleam,9.)));
  `,
  lamp: /* glsl */`
    float activation=smoothstep(.02,.44,illumination+.006*(site.z-16.));
    float flame=.92+.08*sin(courtTime*3.+site.z);
    totalEmissiveRadiance+=champagne*flame*(.32+activation*2.9);
  `,
  wheel: /* glsl */`
    float phase=site.x+site.y+courtTime*2.;
    totalEmissiveRadiance+=mix(champagne,rose,.5+.5*sin(phase))*(.49+illumination*1.72);
  `,
  crystal: /* glsl */`
    float center=1.-smoothstep(1.,1.4,abs(site.x));
    float shine=.5+.5*sin(17.*site.z+site.y*24.+site.x*6.-courtTime);
    float bright=.25+.75*illumination;
    diffuseColor.rgb=mix(ice,champagne,center)*.36;
    float cut=abs(fract(site.z*1.33)-.5);
    float cutLine=1.-smoothstep(.018,.038,abs(cut-abs(site.y-.29)*1.82));
    diffuseColor.a=mix(.23+.18*shine+.29*cutLine,1.,center);
    totalEmissiveRadiance+=mix(ice*(.13+.33*shine+.78*cutLine),champagne*vec3(1.,.55,.27)*(
      1.5+.64*sin(site.y*1.9)+.44*cos(site.x*2.8)),center)*bright;
  `,
  blossom: /* glsl */`
    float tuft=.55+.45*sin(site.y*19.+3.*sin(site.x*18.)+3.*sin(site.z*18.));
    float shade=smoothstep(.2,2.5,site.y);
    diffuseColor.rgb=rose*(.39+.38*tuft)*(.46+.54*shade);
    totalEmissiveRadiance+=rose*tuft*.1;
  `,
  trees: /* glsl */`
    float leaves=.5+.5*cos(site.x*17.+cos(site.z*18.)+4.*sin(site.y*16.));
    diffuseColor.rgb=mix(vec3(.017,.019,.082),vec3(.084,.098,.15),leaves);
    totalEmissiveRadiance+=iris*.029+rose*pow(leaves,18.)*.047;
  `,
  basalt: /* glsl */`
    float ridge=site.x*1.6+site.z*1.35+.26*site.y+sin(2.1*site.x-site.z*.8);
    float seam=2.7*site.y+sin(ridge*.6)+.08*sin(ridge*6.);
    float fracture=sin(ridge*7.+sin(seam*.58))*.27+sin(ridge*2.3)*.28+.36*sin(ridge*.9);
    float ao=.4+.6*smoothstep(-7.,.0,site.y);
    float veins=pow(.5+.5*sin(seam),18.);
    diffuseColor.rgb*=ao*(.76+.53*fracture+.16*veins);
    totalEmissiveRadiance+=iris*(.022+.018*fracture+.027*veins);
    totalEmissiveRadiance+=ice*.024*smoothstep(0.,1.,fracture)*ao;
  `,
  falls: /* glsl */`
    float x=facade.x,y=facade.y;
    float line=x*13.+.1*sin(5.*y+site.x*3.1+courtTime*.96);
    float thread=sin(5.*line+sin(2.*line))+.54*cos(13.*line+1.9*sin(line*1.7));
    float flow=.5+.5*cos(y*17.+courtTime*3.8+3.85*line+thread);
    float edge=smoothstep(.02,.24,min(x,1.-x));
    float froth=smoothstep(.75,.99,y);
    float sparkle=pow(max(0.,thread*.52+.26),8.)*pow(flow,4.);
    diffuseColor.a=edge*smoothstep(.24,.76,y)*(.39+.124*thread+.12*flow+.23*froth);
    totalEmissiveRadiance+=mix(ice,iris,.44+.26*sin(line*2.))*(.65+.33*flow+.34*thread);
    totalEmissiveRadiance+=ice*(.68*froth+1.76*sparkle);
  `
}

const finishes={
  // color, metalness and roughness
  stone: [0xc5c1f0,.18,.42],wall:[0xe9c2b9,.18,.47],gold:[0xffbe59,.76,.21],
  lamp:[0xffdb98,.12,.5],crystal:[0x9ac9ff,.5,.16],roof:[0x353370,.54,.3],
  basalt:[0x312757,.14,.68],trees:[0x343269,.09,.62],blossom:[0xfd96c3,.09,.53],
  falls:[0x9ac9ff,.15,.31],road:[0xe2bf8f,.58,.28],wheel:[0xf8a4d1,.1,.4]
}

export function kingdomMaterials(){
  const uniforms={
    courtTime:{value:0},illumination:{value:0},
    champagne:{value:new T.Color()},rose:{value:new T.Color()},
    iris:{value:new T.Color()},ice:{value:new T.Color()}
  }
  const materials={}
  for(const [key,[color,metalness,roughness]] of Object.entries(finishes)){
    const transparent=key==='falls'||key==='crystal'
    const mat=new T.MeshStandardMaterial({
      color,metalness,roughness,transparent,
      depthWrite:!transparent,side:T.DoubleSide,
      blending:key==='falls'?T.AdditiveBlending:T.NormalBlending
    })
    materials[key]=mat
    mat.name='palace-'+key
    mat.forceSinglePass=true
    if(!surfaces[key])continue
    mat.customProgramCacheKey=()=>mat.name
    mat.onBeforeCompile=program=>{
      Object.assign(program.uniforms,uniforms)
      program.vertexShader=declarations+program.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        facade=uv;
        #ifdef USE_INSTANCING
          site=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        #else
          site=(modelMatrix*vec4(position,1.)).xyz;
        #endif
        ${key==='falls'? 'transformed.x+=.14*(1.-uv.y)*sin(uv.y*6.+courtTime*1.45+site.z);':''}
      `)
      program.fragmentShader=declarations+program.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        { ${surfaces[key]} }
      `)
    }
  }
  return {materials,update(t,lit,theme){
    uniforms.courtTime.value=t
    uniforms.illumination.value=lit
    uniforms.champagne.value.set(theme.gold)
    uniforms.rose.value.set(theme.pink)
    uniforms.iris.value.set(theme.violet)
    uniforms.ice.value.set(theme.blue)
  }}
}
