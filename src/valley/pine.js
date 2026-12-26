/* Unlit points are kept in object space. The coloured whorls, branchlets, lights,
   globes and the spiral are independent constellations in the same coordinate system. */
const TAU=Math.PI*2, {sin,cos,pow,min,max,sqrt,abs,floor,exp}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const spike=(v,width)=>exp(-((v/width)**2));
const windowAt=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));
function seedRandom(seed){
    return ()=>{seed=(seed+0x6D2B79F5)|0;
        let v=Math.imul(seed^(seed>>>15),1|seed);
        v^=v+Math.imul(v^(v>>>7),61|v);
        return ((v^(v>>>14))>>>0)/4294967296;};
}
const scaleRGB=(c,m)=>[c[0]*m,c[1]*m,c[2]*m];
const tweenRGB=(c,d,m)=>c.map((q,i)=>mix(q,d[i],m));
function plantTree(){
    const rng=seedRandom(251226), rand=(lo,hi)=>mix(lo,hi,rng()), norm=()=>rng()+rng()+rng()-1.5;
    const R=seedRandom(31901), N=()=>R()+R()+R()-1.5;
    
    let vertices=[],globes=[],braid=[],stars=[],kernels=[];
    const puff=(list,x,y,z,kind,c,size,tag=0)=>{
        list.push(x,y,z,kind,c[0],c[1],c[2],size,R(),R(),R(),tag,0,0,0,0);
    };
    const palette=[
        [.017,.23,.125],[.014,.375,.168],[.022,.46,.278],[.033,.56,.255],
        [.083,.67,.383],[.195,.70,.414],[.438,.877,.605],[.57,.907,.777]];
    const pearl=[1,.815,.473],honey=[1,.462,.085],ember=[1,.155,.033],ice=[.68,.914,1];
    const gold=()=>tweenRGB(honey,pearl,rng());
    const ideal=u=>.395*pow(clamp(u),.86)+.005;
    const polar=(list,rad,a,y,kind,c,size,tag)=>puff(list,rad*cos(a),y,rad*sin(a),kind,c,size,tag);
    // A tree is built from staggered, expanding radial whorls. Each soft tip
    // carries a succession of forked fronds, each frond its own spray of light.
    const tiers=[.052,.105,.163,.226,.295,.371,.447,.531,.619,.711,.806,.902,.982];
    for(let h=0;h<tiers.length;h++){
        let u=tiers[h], count=7+Math.round(u*17),shift=h*2.4+rand(-.06,.06);
        let gap=TAU/count;
        for(let j=0;j<count;j++){
            const a=shift+gap*(j+rand(-.17,.17)), f=u+rand(-.026,.019)*(.4+u*.6), y=1-f;
            const rad=ideal(f)*rand(.90,1.062);
            const lean=rand(-.135,.135), length=.044+sqrt(u)*.148;
            let curl=rand(.011,.035)*(.5+u),bow=rand(.15,.37), tierHeat=rand(.66,1.2);
            const spine=(s)=>{
                const rr=rad*(.135+.865*s),aa=a+lean*(1-s)+.04*sin(5*s+j);
                return [rr*cos(aa),y+length*(pow(1-s,1.66)-bow*sin(s*Math.PI)) + curl*pow(s,5),rr*sin(aa),aa];
            };
            // alternate secondary branches, each with offset soft needles
            const pairs=7+floor(12*sqrt(u));
            for(let k=0;k<pairs;k++){
                const s=(k+.65+rng()*.39)/(pairs+.25),[x0,y0,z0,aa]=spine(s);
                const profile=pow(max(.01,sin(s*2.94)),.72);
                const w=(.010+.053*pow(u,.7))*profile;
                for(let side of [-1,1]){
                    const a1=aa+side*rand(.46,1.28), L=w*rand(.67,1.61), slope=rand(-.47,.39);
                    let samples=8+floor(rng()*5+u*7);
                    for(let n=0;n<samples;n++){
                        const r=(n+rng())/samples, d2=r*L,spread=.002+L*.116*(1-.5*r);
                        const th=a1+rand(-.14,.14);
                        const x=x0+cos(th)*d2+norm()*spread,z=z0+sin(th)*d2+norm()*spread;
                        const y=y0+slope*d2+L*.32*r*r+norm()*spread+.003*sin(n);
                        const lightBias=s*.56+r*.28+rng()*.33;
                        let pal=clamp(floor(lightBias*6.1-.48+norm()*1.94),0,7);
                        let c=palette[pal];
                        if(rng()<.062)c=tweenRGB(ice,pearl,rng());
                        if(rng()<.042)c=gold();
                        const heat=tierHeat*(.29+s*s*1.35)*rand(.64,1.49)*(n%5===0?1.48:1);
                        const d=rand(2.3,5.2)*(.78+.39*s);
                        puff(vertices,x,y,z,0,scaleRGB(c,heat),d,s);
                    }
                }
            }
            const [xx,yy,zz]=spine(.986);
            if(rng()<.84){
                const hot=rand(1.65,5.2);
                puff(stars,xx,yy+.003,zz,2,scaleRGB(rng()<.18?ice:gold(),hot),rand(10,22),rng());
            }
            if(h>0&&rng()<.39){
                const q=rng(), c=q<.4?[1,.053,.03]:q<.76?[1,.60,.16]:ice;
                polar(stars,rad*.91,a,y+rand(.02,.05),3,scaleRGB(c,rand(1.25,3.1)),rand(19,42),rng());
            }
        }
    }
    // Gaps between the boughs carry suspended motes of resin and fairy lights.
    for(let i=0;i<9900;i++){
        let u=pow(rng(),.69),a=rng()*TAU,rr=rand(.36,1.07)*ideal(u);
        let c=rng()<.58?gold():palette[3+floor(rng()*5)];
        polar(vertices,rr,a,1-u*.957,0,scaleRGB(c,rand(.41,1.28)),rand(1.55,4.35),.6);
    }
    for(let i=0;i<405;i++){
        const u=pow(rng(),.67)*.937;
        let c=rng();c=c<.22?[1,.055,.023]:c<.59?honey:c<.85?pearl:ice;
        polar(stars,ideal(u)*rand(.80,1.03),rng()*TAU,1-u,2,scaleRGB(c,rand(1.6,7.4)),rand(9.5,21),rng());
    }
    // Champagne glass and lacquered baubles are shaded analytically in the fragment shader.
    let orbs=[];
    for(let i=0;i<4000&&orbs.length<111;i++){
        const u=rand(.105,.949),a=rng()*TAU, rad=ideal(u)*rand(.92,1.042);
        const size=rand(.012,.036)*(.57+.53*sqrt(u))*(i<30?1.22:1.);
        const x=rad*cos(a),y=1-u,z=rad*sin(a);
        if(orbs.some(p=>(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2<((size+p[3])*.57+.027)**2))continue;
        const q=rng(),type=q<.55?0:q<.83?1:q<.94?2:3;
        const c=[[.99,.019,.025],[1,.59,.09],[.79,.86,.94],[.012,.56,.48]][type];
        puff(globes,x,y,z,1,c,size*1000,type);
        orbs.push([x,y,z,size]);
        for(let j=0;j<9;j++)puff(vertices,x+norm()*.0016,y+size*.43+j*.0019,z,0,gold(),2.4,1.);
    }
    // Three threads, a strand of pearls and their loose wake in a continuous helicoidal garland.
    const spiral=u=>{
        const a=TAU*(4.28*u+.44*sqrt(u)+.025*sin(13*u))+.36;
        const radius=ideal(u)*1.115+.010;
        return [a,1-.958*u+.016*u*sin(2*a+.26)+.009*sin(a*3.03)*u,radius];
    };
    for(let i=0;i<14400;i++){
        const u=rand(.025,.996),[a,y,r]=spiral(u),style=rng();
        const thread=style<.26?-1:style<.43?1:0, m=i%4===0?.017:thread===0?.004:.0017;
        const off=thread*.009*sin(a*.91+.7);
        let c=gold(),hot=(m>.01?.56:thread?.58:1.1)*rand(.34,1.52);
        polar(braid,r+norm()*m+thread*.004*cos(a),a,y+off+norm()*m,4,scaleRGB(c,hot),rand(1.94,4.51),u);
    }
    for(let j=0;j<285;j++){
        let u=sqrt((j+5)/291)*.989;
        const [a,y,r]=spiral(u);
        polar(braid,r,a,y,2,scaleRGB(gold(),rand(2.,4.55)),rand(8,14.1),u);
    }
    for(let i=0;i<7600;i++){
        let u=rng(),r=ideal(u)*1.06+abs(norm())*(rng()<.8?.084:.38),y=1-u+norm()*.1;
        const pal=rng()<.63?gold():rng()<.38?ice:palette[5],shine=rand(.18,1.19);
        polar(kernels,r,rng()*TAU,y,5,scaleRGB(pal,shine),rand(1.1,4.35),rng());
    }
    // Fine grains describing the golden star at the crown.
    for(let i=0;i<2010;i++){
        const f=rng()*10, j=floor(f), a=j*TAU/10, b=a+TAU/10;
        let r=j%2===0?.059:.025, s=j%2===0?.025:.059;
        let k=rng()<.5?1:sqrt(rng()),l=f-j;
        const x=mix(r*sin(a),s*sin(b),l)*k, y=mix(r*cos(a),s*cos(b),l)*k;
        puff(kernels,x,1.025+y,norm()*.009,6,scaleRGB(gold(),rand(.5,1.9)),rand(1.1,3.35),k);
    }
    const sets={leaves:vertices,veil:kernels,orbs:globes,garland:braid,lights:stars};
    for(const k in sets)sets[k]=new Float32Array(sets[k]);
    return {sets, total:Object.values(sets).reduce((a,b)=>a+b.length/16,0),ratio:1};
}

export {plantTree,seedRandom}