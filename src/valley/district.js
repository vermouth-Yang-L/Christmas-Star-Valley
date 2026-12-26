export const X=-44,Z=99, H=3.73, D=5
const {hypot,abs,cos,sin,PI}=Math
export const arc=Array.from({length:10},(_,i)=>{const a=PI*(-.96+i*.92/9);return [17.6*cos(a),17.6*sin(a),.36,6.3]})
export const objects=[[0,0,3.54,15],[-15.8,-9.2,3.65,6.8],[17.5,-15.5,2.9,15],[16.45,5.94,1.44,3.1],[17.92,2.37,1.44,3.1],[-11.5,-21.8,1.94,11],[22.5,-6.2,2.03,10],[-11.86,12.61,1.1,2],[-12.2,8.6,1.62,3.8],[8.6,13.4,1.18,2.1],[-9.6,3.2,1.43,5.4],[9.8,-2.4,.48,5.4],[8.65,7.67,.47,4.6],[-11.4,-4.8,.48,5.1],...arc]
export const points=[
 ['tree','星树魔法',0,0,6.28,0,5.25],
 ['train','极地列车',0,13.4,3.7,0,15.46],
 ['horse','旋转木马',-15.8,-9.2,6.36,-15.8,-4.08],
 ['ferris','极光摩天轮',17.5,-15.5,6.4,15.4,-11.7],
 ['fly','星空邮差',8.6,13.4,3.8,6.38,14.6],
 ['market','热可可小屋',16.45,5.94,3.9,14.16,6.82],
 ['ginger','姜饼甜点铺',17.92,2.37,3.7,15.52,2.67],
 ['wish','许愿亭',-9.6,3.2,3.94,-7.05,3.56],
 ['campfire','篝火舞会',-11.86,12.61,3.76,-9.31,13.55],
 ['snowman','雪人一家',-12.2,8.6,3.56,-9.65,8.6],
 ['show','六大秘术',0,-17.55,4.1,0,-15.63],
 ['gallery','星光相册',8.65,7.67,3.25,7.34,8.72],
 ['quest','雪地挑战',-11.5,-21.8,4.62,-10.4,-19.15],
 ['windmill','星光风车',22.5,-6.2,4.48,22.38,-3.18],
 ['clock','午夜钟楼',-11.5,-21.8,4.42,-11.52,-18.51],
 ['astro','极光星盘',9.8,-2.4,3,8,-2.4],
 ['astro2','霜花星盘',-11.4,-4.8,2.8,-9.6,-4.47]
].map(([id,name,x,z,r,u,v])=>({id,name,kind:'play',x:x+X,z:z+Z,r,tx:u+X,tz:v+Z}))
Object.assign(points.find(o=>o.id==='quest'),{x:X-5,z:Z-22,r:3.45,tx:X-5,tz:Z-20})
objects.push([-5,-22,.73,2.72])
export const radius=(x,z)=>hypot(x-X,z-Z)
export const hallArea=(x,z)=>abs(x)<10&&z>-7&&z<20.1
export const clearWay=(x,z)=>radius(x,z)<31||abs(x)<15&&z>0||abs(x+.715*(161-z))<5.6&&z>98&&z<163||abs(z-83+.36*x)<6&&x>=-50&&x<=3||abs(x+46)<6&&z>46&&z<104
export function nearest(q){
 let nearest=null,best=Infinity
 for(const o of points){
 let d=hypot(q.x-o.x,q.z-o.z)
 if(d<=o.r&&d<best){best=d;nearest=o}
 }
 return nearest
}
export const poi=id=>points.find(o=>o.id===id)
export function castleFloor(x,z){
 const f=Math.max(0,Math.min(1,(30.6-z)/8.2))
 return z>64?1.374*Math.max(0,(73-z)/9):1.374+f*2.356
}
export function flightFloor(x,z){
 const u=x-X,v=z-Z,d=hypot(u,v)
 if(d>39)return -4
 let h=Math.min(2.3,2.3-(d-20)*1.15)
 for(let [a,b,r,top] of objects){
 const t=Math.max(0,Math.min(1,(r+5.6-hypot(u-a,v-b))/4))
 if(t>0)h=Math.max(h,(top+3)*t*t*(3-2*t)-1)
 }
 if(hypot(u-17.5,v+15.5)<8.2)h=Math.max(h,16.1)
 return h
}
