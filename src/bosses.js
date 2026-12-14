import {DT,TAU,distance,polygon,clamp} from './orbit.js';
import {erase,bounce} from './enemies.js';
import {danger,burst} from './hazards.js';
import {telegraph} from './waves.js';

export const titles={13:['横线清理','双重擦除'],14:['木屑狂想','过载旋转'],15:['选择题','计算题','附加题']};
export const rate=(g,e)=>(g.overtime?1.52:1)*(e.stage===1?1:e.stage===2?1.27:1.42);
function mark(e,label){e.action=label;e.casts++}
function summon(g,e,roster){
  for(let i=0;i<roster.length;i++){
    const a=i*TAU/roster.length+e.casts*.4;
    let x=clamp(e.x+Math.cos(a)*310,70,1850),y=clamp(e.y+Math.sin(a)*310,175,1015);
    if(Math.hypot(x-g.p.x,y-g.p.y)<210){x=g.p.x<960?1720:200;y=180+i*105}
    telegraph(g,roster[i],{x,y});
  }
}
function pursue(g,e,gap){
  const p=g.p,d=distance(e,p)||1;
  if(d<=gap)return;
  const step=Math.min(e.v*DT,d-gap)/d;e.x+=(p.x-e.x)*step;e.y+=(p.y-e.y)*step;
}
function eraser(g,e){
  if(e.charging){
    if(g.time<e.launch)return;
    e.x+=e.sign*875*DT;erase(e,g.pens,e.r+14);
    if(e.x<=e.r||e.x>=1920-e.r){
      e.x=clamp(e.x,e.r,1920-e.r);e.charging=false;
      if(--e.passes>0)charge(g,e);else e.actionIn=.85;
    }
    return;
  }
  pursue(g,e,144);
  if(e.actionIn>0)return;
  const n=e.skillIndex++%3;
  if(n===0){e.passes=e.stage===2?2:1;charge(g,e)}
  if(n===1){mark(e,'橡皮屑爆发');summon(g,e,Array(e.stage===1?6:8).fill(12));e.actionIn=3.1}
  if(n===2){
    mark(e,'大面积摩擦');e.actionIn=3.9;
    const p=g.p;
    for(const offset of e.stage===1?[0]:[-215,0,215]){
      danger(g,{type:'circle',x:clamp(p.x+offset,100,1820),y:p.y,r:176},1.15,.38,22,'摩擦');
    }
  }
}
function charge(g,e){
  mark(e,e.passes===2?'连续擦除':'横向擦除');e.charging=true;
  e.sign=e.x>960?-1:1;e.launch=g.time+.84;
  danger(g,{type:'line',x:e.x,y:e.y,bx:e.sign>0?1920:0,by:e.y,r:e.r+17},.84,.12,0,'横向擦除');
}
function storm(g,e){
  burst(g,e,e.stage===2?12:9,e.volley*.31,211,'wood',14,.64);e.volley++;
}
function sharpener(g,e){
  const p=g.p;
  if(e.windEnd>g.time&&g.time>=e.windStart&&!p.dash){
    const d=distance(e,p)||1,force=Math.min(1,d/85)*(e.stage===2?171:135);
    p.x+=DT*(e.x-p.x)/d*force;p.y+=DT*(e.y-p.y)/d*force;
  }
  if(e.stormEnd>g.time&&g.time>=e.volleyAt){storm(g,e);e.volleyAt=g.time+.59/rate(g,e)}
  if(e.spinEnd>g.time){
    e.x+=Math.cos(e.aim)*585*DT;e.y+=Math.sin(e.aim)*585*DT;bounce(e);
  }else pursue(g,e,147);
  if(e.actionIn>0)return;
  const n=e.skillIndex++%4;e.actionIn=3.65;
  if(n===0){mark(e,'吸入风场');e.windStart=g.time+.6;e.windEnd=g.time+3.1}
  if(n===1||n===0&&e.stage===2){
    mark(e,n?'木屑风暴':'吸入 ＋ 木屑风暴');e.volley=0;e.volleyAt=g.time+.58;e.stormEnd=g.time+2.58;
  }
  if(n===2){mark(e,'高速旋转');e.aim=Math.atan2(p.y-e.y,p.x-e.x);e.spinEnd=g.time+2.45}
  if(n===3){
    mark(e,'笔芯破碎');const a=e.skillIndex*.73;
    for(let i=0;i<5;i++){
      const t=a+TAU*i/5,x=clamp(p.x+Math.cos(t)*318,170,1750),y=clamp(p.y+Math.sin(t)*318,265,930);
      const u=Math.sin(t)*106,v=Math.cos(t)*106;
      if(Math.hypot(p.x-x,p.y-y)>155)danger(g,{type:'lead',x:x-u,y:y+v,bx:x+u,by:y-v,r:15},.92,5.5,0,'笔芯');
    }
    if(e.stage===2){e.windStart=g.time+.6;e.windEnd=g.time+2.45}
  }
}
function choice(g,e){
  mark(e,'选择题 · 站进绿色区域');
  // Four columns, three rows. Each red tile has a safe neighbour across an edge.
  const parity=e.skillIndex%2;
  for(let i=0;i<12;i++){
    const col=i%4,row=Math.floor(i/4),safe=(col+row)%2===parity;
    danger(g,{type:'choice',x:480*col,y:114+row*322,w:480,h:322,safe},1.83,.43,safe?0:24,safe?'✓ 安全':'× 引爆');
  }
}
function exam(g,e){
  pursue(g,e,157);
  if(e.actionIn>0)return;
  e.skillIndex++;e.actionIn=4.25;
  if(e.stage===1){choice(g,e);return}
  if(e.stage===2){
    mark(e,'计算题 · 数字围攻');
    summon(g,e,[1,1,3,1,1,3]);
    burst(g,e,15,e.skillIndex*.28,220,'red',15);e.actionIn=3.8;return;
  }
  const p=g.p,kind=(e.skillIndex-1)%3;
  if(kind===0){
    mark(e,'附加题 · 巨圆');
    danger(g,{type:'circle',x:p.x,y:p.y,r:252},1.48,.43,26,'移出圆面');
  }else if(kind===1){
    mark(e,'附加题 · 三角形');
    danger(g,{type:'poly',x:p.x,y:p.y,points:polygon(p.x,p.y,436,g.time)},1.45,.44,26,'离开三角形');
  }else{
    mark(e,'附加题 · 交叉线');
    for(const sign of [-1,1]){
      const dy=sign*1200;
      danger(g,{type:'line',x:p.x-1800,y:p.y-dy,bx:p.x+1800,by:p.y+dy,r:64},1.18,.46,24,'');
    }
  }
  e.actionIn=3.05;
}
// Paper armour reacts to actual recent damage and recedes even during a cast.
// Low-output builds keep their full damage. A burst can still break a stage.
export function paperHit(e,raw){
  const rate=e.max/[30,37,44][e.type-13];
  const ratio=Math.max(0,(e.pressure||0)/rate-.5);
  const dealt=Math.max(1,Math.round(raw/(1+ratio*ratio*2)));
  e.pressure=(e.pressure||0)+Math.min(e.hp,dealt);
  return dealt;
}
export function updateBoss(g){
  const e=g.boss;if(!e||e.hp<=0)return;
  e.ox=e.x;e.oy=e.y;e.brace-=DT;e.flash-=DT;
  const recovery=e.max/[30,37,44][e.type-13];
  e.pressure=Math.max(0,(e.pressure||0)-recovery*DT);
  e.armour=Math.round(100-100/(1+2*Math.max(0,e.pressure/recovery-.5)**2));
  const stage=e.type===15?(e.hp<=e.max/3?3:e.hp<=e.max*2/3?2:1):(e.hp<=e.max*.5?2:1);
  if(stage!==e.stage){
    e.stage=stage;e.skillIndex=0;e.actionIn=0;e.charging=false;
    g.events.push('boss');g.effect(e.x,e.y-e.r,titles[e.type][stage-1],'#d43b35',85,true);
  }
  e.actionIn-=DT*rate(g,e);
  if(e.type===13)eraser(g,e);else if(e.type===14)sharpener(g,e);else exam(g,e);
  e.x=clamp(e.x,e.r,1920-e.r);e.y=clamp(e.y,115+e.r,1080-e.r);
}
