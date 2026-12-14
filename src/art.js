import {W,H,TAU} from './game.js';
import {pageBackground} from './paper.js';
let c=document.querySelector('canvas').getContext('2d');
// Cache small local illustrations, never collision state or moving geometry.
// Each entry keeps a one-time alpha bounding box so a 100 × 100 stamp of mostly
// empty paper costs only the ink it actually contains. Drawing the same source
// rectangle at the same destination is pixel-identical, just cheaper to raster.
const cache=new Map();
function bounds(surface){
  const data=surface.getContext('2d').getImageData(0,0,surface.width,surface.height).data;
  let x0=surface.width,y0=surface.height,x1=-1,y1=-1;
  for(let y=0;y<surface.height;y++)for(let x=0;x<surface.width;x++){
    if(!data[(y*surface.width+x)*4+3])continue;
    if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
  }
  return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
export function cachedSprite(key,draw){
  let entry=cache.get(key);
  if(!entry){
    const prev=c;const surface=document.createElement('canvas');surface.width=surface.height=100;
    try{c=surface.getContext('2d');c.lineCap=c.lineJoin='round';c.translate(50,50);draw()}
    finally{c=prev}
    entry={surface,box:bounds(surface)};cache.set(key,entry);
  }
  const b=entry.box;
  if(b)c.drawImage(entry.surface,b.x,b.y,b.w,b.h,b.x-50,b.y-50,b.w,b.h);
}
export function resolution(level=0){
  // 0 = full 1920, 1 = dense 1280, 2 = heavy mixed-wave 960. Callers apply hysteresis.
  const w=level>=2?960:level>=1?1280:W;if(c.canvas.width===w)return;
  c.canvas.style.width=W+'px';c.canvas.style.height=H+'px';
  c.canvas.width=w;c.canvas.height=w*H/W;c.scale(w/W,w/W);c.lineCap=c.lineJoin='round';
}
const ink='#1c3150',gold='#ffd348',red='#fb6559',blue='#43ccca',paper='#fffdf3';
c.lineCap=c.lineJoin='round';
function at(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function paint(fill,w,color){if(fill){c.fillStyle=fill;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}}
function oval(x,y,r,h,fill,w=0,col=ink){c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);paint(fill,w,col)}
function dot(x,y,r,fill,w=0,col=ink){oval(x,y,r,r,fill,w,col)}
function box(x,y,w,h,r,fill,b=0,col=ink){c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,b,col)}
function path(pts,width=5,col=ink,fill=null){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(fill)c.closePath();paint(fill,width,col)}
function text(str,x,y,size,col=ink,align='center'){c.fillStyle=col;c.font=`bold ${size}px Microsoft YaHei, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)}
function star(x,y,s){at(x,y,.18,s,()=>path([0,-38,10,-10,32,0,10,9,0,39,-10,10,-32,0,-10,-9],4,ink,gold))}
function face(x,y,s,mean=false){at(x,y,0,s,()=>{for(const k of [-1,1]){oval(18*k,0,6,11,ink);if(mean)path([k*10,-5,k*25,-14],5);else oval(31*k,11,7,4,'#fa8675')}if(!mean){c.beginPath();c.arc(0,5,9,.15,3);paint(null,4,ink)}else path([-4,10,0,7,4,10],3)})}
function monster(type){
 if(type===0){const pts=[];for(let i=0;i<32;i++){const a=TAU*i/32,r=i%2?22:27+4*Math.sin(i*13);pts.push(Math.cos(a)*r,Math.sin(a)*r)}path(pts,3,ink,'#9774dd');dot(-8,-15,3,'#d9c6ff');dot(-28,-21,3,ink);dot(28,17,2.5,ink)}
 if(type===1){for(const k of [-1,1])at(0,0,k*.77,1,()=>box(-7,-24,14,48,6,red,3));dot(0,0,11,red)}
 if(type===2){box(-31,-31,62,62,7,'#f5a846',4);path([-24,-20,24,-20],4,paper);path([-21,19,21,19],4,ink)}
 face(0,0,type===1?.41:.59,true)
}
function pencil(){box(-30,-15,60,267,10,gold,8);box(-29,-29,58,58,12,red,8);box(-32,17,64,25,5,'#d6eaf2',7);path([-14,51,-14,237],8,'#fff6ac');path([17,50,17,240],10,'#f09937');path([-29,250,0,325,29,250,15,240,0,250,-15,240],7,ink,'#ffdeac');path([-9,301,0,325,9,301],5,ink,ink)}
function page(){pageBackground(c)}
export {c,ink,gold,red,blue,paper,at,oval,dot,box,path,text,face,monster,pencil,page};
