import {c,ink,gold,red,blue,paper,at,oval,dot,box,path,text,pencil} from './art.js';

const tau=Math.PI*2, silver='#c9dfe8', violet='#934fd6';
const rims=['','#748599','#217bca',violet,'#f18720'];
const stock=['','#f5f7f7','#d9f0ff','#f2dfff','#ffebba'];
const limit=n=>Math.max(0,Math.min(1,n));

function spark(x,y,r,color){
  path([x,y-r,x+r*.32,y-r*.25,x+r*.82,y,x+r*.32,y+r*.25,x,y+r,x-r*.32,y+r*.25,x-r*.82,y,x-r*.32,y-r*.25],1.4,ink,color);
}
function pivot(x,y,a,color){
  at(x,y,a,1,()=>{
    box(-5,-21,10,16,3,'#88adcc',3);dot(0,0,12,color,3);dot(0,0,6,'#dbe5e9',2);path([-3,0,3,0],2);
  });
}
function ruler(len,w,color){
  const y=-w/2;
  // Stroke stays inside the collision strip; round caps follow the segment endpoints.
  box(-w/2+1,y+1,len+w-2,w-2,w/2,color,2);
  path([0,y+4,len,y+4],1.5,'#fff8d6');
  const n=Math.min(42,Math.max(4,Math.round(len/8)));
  for(let i=0;i<=n;i++){
    const x=i*len/n;path([x,y+1,x,y+w*(i%5?.24:.5)],1.6);
  }
  dot(len,2,Math.min(4,w*.14),paper,1.5);
}
function triangle(vertices){
  const [a,b,d]=vertices,mx=(a.x+b.x+d.x)/3,my=(a.y+b.y+d.y)/3;
  c.beginPath();
  for(const k of [1,.47]){
    for(let i=0;i<3;i++){
      const v=vertices[i],x=mx+(v.x-mx)*k,y=my+(v.y-my)*k;
      if(i)c.lineTo(x,y);else c.moveTo(x,y);
    }
    c.closePath();
  }
  c.fillStyle='#f9ac48c9';c.fill('evenodd');c.strokeStyle=ink;c.lineWidth=2.6;c.stroke();
  for(let i=1;i<12;i++){
    const x=a.x+(b.x-a.x)*i/12,y=a.y+(b.y-a.y)*i/12,s=i%3?.12:.27;
    path([x,y,x+(mx-x)*s,y+(my-y)*s],1.5);
  }
}
// Local origin is the contact point, with the barrel extending toward negative Y.
export function sprite(id){
  switch(id){
    case 0:
      at(0,0,0,.235,()=>{c.translate(0,-325);pencil()});text('HB',0,-49,8);break;
    case 1:
      box(-10,-76,20,57,3,'#414465',3);box(-11,-79,22,13,4,'#6ed6a1',2.5);
      path([-6,-61,-6,-24],3,'#9795bf');path([5,-60,5,-22],2,'#d9b86e');
      path([-10,-19,0,0,10,-19,5,-23,0,-19,-5,-23],2,ink,'#f6bb81');path([-5,-9,0,0,5,-9],2,ink,ink);
      text('2B',0,-43,10,paper);break;
    case 2:
      box(-5,-85,10,13,2,silver,2);box(-7,-75,14,53,3,'#58d3ca',2.5);
      path([5,-72,11,-69,11,-50],3);box(-8,-39,16,22,3,'#526b83',2);
      for(let i=0;i<4;i++)path([-5,-35+i*4,5,-35+i*4],1.4,silver);
      path([-6,-16,-2,-5,2,-5,6,-16],2,ink,silver);path([0,-5,0,0],2);break;
    case 3:
      box(-7,-75,14,61,5,'#ffe5df',2.5);path([0,-65,0,-20],4,'#c82e3e');
      box(-8,-80,16,22,5,red,2.5);path([6,-74,11,-71,11,-49],3,'#ab2637');
      box(-8,-35,16,21,3,red,2.4);path([-6,-14,0,0,6,-14],2,ink,silver);dot(0,-1,2,red);break;
    case 4:
      box(-10,-81,20,56,9,'#276ac4',3);box(-11,-46,22,6,1,gold,2);box(-10,-30,20,7,2,ink);
      path([-5,-72,-5,-53],3,'#9ceaff');path([5,-77,5,-54],3,gold);dot(5,-54,2,gold);
      path([-5,-23,-9,-14,0,0,9,-14,5,-23],2.5,ink,'#ffd969');dot(0,-14,2,ink);path([0,-14,0,-1],1.4);break;
    case 5:
      box(-13,-68,26,55,6,'#d4f34c',3);box(-13,-67,26,12,4,'#80d363',2);
      box(-12,-50,24,18,1,paper,2);path([-8,-39,7,-45],4,'#95d83b');box(-10,-20,20,11,2,'#425655',2);
      path([-7,-9,-7,0,7,-4,7,-9],2,ink,'#b5f321');break;
    case 6:
      oval(0,-85,4,7,null,2);box(-6,-81,12,50,4,'#d78f47',2.5);path([-2,-77,-2,-43],2,'#ffdf92');
      box(-9,-43,18,14,3,ink,2);path([-7,-38,7,-38],3,gold);
      c.beginPath();c.moveTo(-7,-29);c.bezierCurveTo(-19,-13,1,-12,0,0);c.bezierCurveTo(13,-10,15,-23,7,-29);c.fillStyle='#302942';c.fill();
      path([1,-26,5,-21,5,-15],2,'#aa9cca');break;
    case 7:
      box(-17,-52,34,59,7,'#fa9395',3);box(-18,-42,36,31,3,blue,2.5);
      path([-13,-15,7,-38,14,-38,-6,-15],1,ink,paper);path([-10,-5,-4,-5],3,'#ffd8cf');break;
    case 8:triangle([{x:-32,y:-49},{x:29,y:-49},{x:-32,y:3}]);break;
    case 9:at(0,-67,Math.PI/2,1,()=>ruler(67,20,'#ffdc76'));break;
    case 10:
      c.beginPath();c.arc(0,-4,37,Math.PI,tau);c.closePath();c.fillStyle='#72dce9cc';c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();
      c.beginPath();c.arc(0,-4,17,Math.PI,tau);c.stroke();
      for(let j=1;j<18;j++)at(0,-4,Math.PI*j/18,1,()=>path([-36,0,j%3?-31:-25,0],1.7));
      path([0,-4,0,-20],2,red);dot(0,-4,4,gold,2);break;
    case 11:
      path([-35,-2,-18,-61,0,0],10);path([-35,-2,-18,-61,0,0],5,blue);
      path([-28,-25,-8,-25],3);path([-8,-23,-2,-6],6,gold);pivot(-18,-61,0,gold);break;
  }
}
function trim(t,time){
  const tier=t.tier??1,boost=t.boostUntil>time;
  if(tier<2&&!boost)return;
  const r=(t.size??15)+4,hue=boost?gold:rims[tier];
  at(t.x,t.y,time*1.8,1,()=>{
    c.setLineDash([r*.4,r*.22]);dot(0,0,r,null,2,hue);c.setLineDash([]);
    if(tier>=3)spark(0,-r,6,hue);
    if(tier===4||boost){spark(r,0,8,gold);spark(-r,0,5,gold)}
  });
}
function arm(p,end,a,t){
  const kx=(p.x+end.x)/2+Math.sin(a)*28,ky=(p.y+end.y)/2-Math.cos(a)*28;
  const ax=kx+(end.x-kx)*.56,ay=ky+(end.y-ky)*.56;
  path([p.x,p.y,kx,ky,end.x,end.y],13,ink);path([p.x,p.y,kx,ky,end.x,end.y],7,'#afc8d9');
  path([p.x,p.y,kx,ky,ax,ay],17,ink);path([p.x,p.y,kx,ky,ax,ay],11,t.inner?'#b999ea':blue);
  path([p.x,p.y-2,kx,ky-2,ax,ay-2],2.5,'#e2fffe');
  pivot(kx,ky,a,t.tier>1?rims[t.tier]:gold);
}
export function drawGhost(t){at(t.x,t.y,t.a-.66,.86,()=>sprite(t.id??0))}
export function drawTool(g,t){
  const id=t.id??0,size=t.size??g.p.size,p=g.p,links=t.links??[];
  c.save();if(t.ghost)c.globalAlpha=.43;
  if(id===9){
    const len=Math.hypot(t.x-p.x,t.y-p.y),extra=t.tier===4?t.cfg.back*(t.r??len):0;
    at(p.x,p.y,Math.atan2(t.y-p.y,t.x-p.x),1,()=>{
      c.translate(-extra,0);ruler(len+extra,2*size,'#ffda74db');
    });
  }else{
    arm(p,links[0]??t,t.a,t);
    if(id===8&&t.vertices?.length===3)triangle(t.vertices);
    else if(id===11&&links.length){
      let a=t.a;
      for(let i=0;i<links.length;i++){
        const u=links[i],v=links[i+1]??t;
        a=Math.atan2(v.y-u.y,v.x-u.x);
        const len=Math.hypot(v.x-u.x,v.y-u.y);
        dot(u.x,u.y,len,null,1.5,'#7c52c567');
        at(u.x,u.y,a,1,()=>{
          path([0,0,len*.5,-15,len,0],8);path([0,0,len*.5,-15,len,0],4,violet);
          dot(0,0,7,gold,2);dot(len*.5,-15,5,silver,2);
        });
      }
      at(t.x,t.y,a-.66,.54,()=>sprite(0));
    }else{
      dot(t.x,t.y,size,'#ffc43238',1.8,t.color??'#e99430');
      at(t.x,t.y,t.a-.66,Math.max(.75,Math.min(1.36,.84+size/95)),()=>sprite(id));
    }
  }
  trim(t,g.time);c.restore();
}
function zoneShape(z){
  c.beginPath();
  const {x,y,r}=z;
  switch(z.type){
    case 'circle':c.arc(x,y,r,0,tau);break;
    case 'ring':
      c.arc(x,y,r,0,tau);c.closePath();c.moveTo(x+z.inner,y);c.arc(x,y,z.inner,0,tau,true);c.closePath();break;
    case 'poly':for(const p of z.points)c.lineTo(p.x,p.y);c.closePath();break;
    case 'sector':c.moveTo(x,y);c.arc(x,y,r,z.angle-z.half,z.angle+z.half);c.closePath();break;
    case 'fractal':for(const q of z.circles){c.moveTo(q.x+q.r,q.y);c.arc(q.x,q.y,q.r,0,tau);c.closePath()}break;
  }
}
function perimeter(z){
  if(z.type==='poly')return z.points.reduce((sum,p,i)=>{const q=z.points[(i+1)%z.points.length];return sum+Math.hypot(p.x-q.x,p.y-q.y)},0);
  if(z.type==='sector')return z.r*(2+2*z.half);
  if(z.type==='fractal')return tau*z.circles[0].r;
  return tau*z.r;
}
export function drawZones(g,fx=1){
  if(!g.zones?.length)return;
  for(const z of g.zones){
    if(g.time<z.start||g.time>=z.end)continue;
    const warn=g.time<z.fire,hue=z.color??'#1da4b4';
    const color=({ '#cf4f37':'#743ca2','#bd641a':'#146c9c','#e2464d':'#8b3d8b','#ce7923':'#146d92' })[hue]||hue;
    const phase=warn?limit((g.time-z.start)/(z.fire-z.start)):limit((g.time-z.fire)/(z.end-z.fire));
    const draw=warn?phase:z.fire===z.start?limit(phase*4.2):1;
    const fade=warn?1:1-phase**1.35,density=Math.min(1,Math.sqrt(5/g.zones.length));
    c.save();zoneShape(z);c.strokeStyle=color;c.fillStyle=color;
    c.globalAlpha=(warn?.04+.06*phase:.09+.16*fx)*density*fade;c.fill(z.type==='ring'?'evenodd':'nonzero');
    if(draw<1){c.globalAlpha=.44*fade;c.setLineDash([8,7]);c.lineWidth=2;c.stroke()}
    const length=perimeter(z);c.setLineDash(draw<1?[Math.max(.01,length*draw),length+10]:[]);
    c.lineWidth=warn?3:3+4*(1-phase)*fx;c.globalAlpha=(.58+.42*density)*fade;c.stroke();
    if(!warn&&fx&&(z.geometry||g.zones.length<10)){c.strokeStyle=paper;c.lineWidth=1.2;c.stroke()}
    c.setLineDash([]);
    if(z.label){
      const anchor=z.points?.[0]??z.circles?.[0]??z;
      const x=anchor.x,y=anchor.y-(anchor.r??0)-16;
      text(z.label,x+1,y+1,20,paper);text(z.label,x,y,20,color);
    }
    c.restore();
  }
}
