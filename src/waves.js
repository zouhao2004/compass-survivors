import {DT,TAU,clamp,distance} from './orbit.js';
import {enemy} from './enemies.js';
// 名称、时限、出怪间隔、批量、数量上限、特殊编队、特殊间隔、精英间隔、首领。
const plan=[
 ['涂鸦点名',26,1.65,1,26,[1,2,1,3,4],4,0],
 ['感叹号集合',32,1.22,1,34,[6,1,6,2,3],3,0],
 ['左右括号',36,.93,1,42,[7,2,1,7,4,6],3,0],
 ['爬满墨迹',40,1.35,2,54,[8,6,4,2,3,7],3,18],
 ['巨型橡皮',55,3.6,1,26,[12,1,12,4],3,0,13],
 ['交叉批改',42,1.14,2,64,[9,1,8,9,7,3],3,18],
 ['消失的答卷',44,1.04,2,72,[10,7,6,9,10,2],3,16],
 ['回形针弹跳课',46,.95,2,80,[11,6,3,11,4,7],3,15],
 ['文具大扫除',48,1.22,3,94,[4,8,9,10,11,2,7],2,17],
 ['失控卷笔刀',65,2.7,2,40,[11,6,1,8],3,20,14],
 ['错题返场',48,1.08,3,106,[1,3,6,7,4,9,2,10],2,15],
 ['幽灵演算',50,.98,3,120,[10,8,9,11,7,3,6],2,14],
 ['墨海围城',52,1.16,4,136,[2,8,4,7,6,9,8,10],2,13],
 ['考前五分钟',55,1.03,5,160,[6,7,11,10,8,9,4,2,3],2,12],
 ['终极考试',80,2.9,2,55,[1,7,6,9,3],3,18,15]
];
export const waves=plan.map(([name,time,interval,batch,cap,pool,every,elite,boss],index)=>({name,time,interval,batch,cap,pool,every,elite,boss,index}));
export const durations=waves.map(w=>w.time);
const practice={...waves[0],cap:110,pool:[1,2,1,3,4],every:3};
function place(g,a,r){
  const p=g.p;
  for(let i=0;i<14;i++){
    const angle=a+i*2.4;
    const point={x:clamp(p.x+Math.cos(angle)*r,62,1858),y:clamp(p.y+Math.sin(angle)*r,177,1023)};
    if(distance(point,p)>=Math.min(340,r*.87)&&g.incoming.every(b=>distance(b,point)>53))return point;
  }
  return {x:p.x<960?1740:180,y:p.y<540?936:242};
}
export function telegraph(g,type,point,extra={}){
  if(type<13&&g.enemies.length+g.incoming.length>=g.page.cap)return false;
  const lead=type>=13?1.45:extra.elite?1:.72;
  const m={type,...point,...extra,start:g.time,due:g.time+lead};
  g.incoming.push(m);return true;
}
function group(g,type,angle,r,elite=false){
  if(type===7){
    if(g.enemies.length+g.incoming.length+2>g.page.cap)return;
    const pair=++g.pairId;
    for(const side of [-1,1])telegraph(g,7,place(g,side===1?0:Math.PI,r),{pair,side,elite});
  }else telegraph(g,type,place(g,angle,r),{elite});
}
export function beginPage(g){
  g.page=g.arena?practice:waves[g.wave];g.boss=null;g.bossDown=false;g.overtime=false;
  g.waveStart=g.time;g.incoming=[];g.hazards=[];g.pairId=0;g.opening=true;g.finale=null;g.spawnIndex=0;
  if(g.page.boss)telegraph(g,g.page.boss,{x:1440,y:545});
}
export function splitInk(g,e){
  for(const sign of [-1,1]){
    const a=Math.atan2(e.y-g.p.y,e.x-g.p.x)+sign*.42;
    telegraph(g,5,place(g,a,Math.max(172,distance(g.p,e))),{split:true});
  }
}
function spawn(g,m){
  const e=enemy(m.type,m.x,m.y),w=g.page.index;
  e.side=m.side;e.pair=m.pair;e.elite=!!m.elite;
  if(m.type>=13){
    e.boss=true;e.stage=1;e.actionIn=1.2;e.skillIndex=0;e.casts=0;e.action='准备出题';e.wait=0;g.boss=e;
    g.events.push('boss');
  }else{
    // Small doodles stay fragile; special enemies and elites scale more strongly.
    const light=[0,5,12].includes(e.type);
    e.hp=e.max=Math.round(e.max*(1+w*(light?.055:.145))*(e.elite?3.1:1));
    e.v*=1+w*.023+(e.elite?.16:0);e.damage=Math.round(e.damage*(1+w*.061)*(e.elite?1.35:1));
    e.shotDamage=Math.round((m.type===14?8:10)*(1+w*.031)*(e.elite?1.25:1));
    if(e.elite)e.r*=1.24;
    if(e.type===11)e.aim=Math.atan2(g.p.y-e.y,g.p.x-e.x)+.21;
  }
  g.enemies.push(e);
}
function materialize(g){
  for(let i=g.incoming.length-1;i>=0;i--){
    const m=g.incoming[i];if(g.time+1e-8<m.due)continue;
    // A player can dash onto a marker; move it and restart the warning, never pop in.
    if(distance(g.p,m)<(m.type>=13?310:120)){
      Object.assign(m,place(g,Math.random()*TAU,520),{start:g.time,due:g.time+.76});
      if(m.pair)for(const b of g.incoming)if(b.pair===m.pair)b.due=m.due;
      continue;
    }
    if(m.pair&&g.incoming.some(b=>b.pair===m.pair&&distance(b,g.p)<120))continue;
    g.incoming.splice(i,1);spawn(g,m);
  }
}
export function director(g){
  const page=g.page;
  if(g.bossDown||(!page.boss&&g.left<=0))return;
  if(g.opening&&g.spawn!==Infinity){
    g.opening=false;
    if(!page.boss){
      const count=6+Math.min(9,page.index);
      for(let i=0;i<count;i++)group(g,0,.6+TAU*i/count,202+i*17);
    }
  }
  materialize(g);
  g.spawn-=DT;if(g.spawn>0)return;
  g.spawn=g.arena?Math.max(.46,1.18-g.time*.009):page.interval;
  const angle=Math.random()*TAU;
  for(let i=0;i<page.batch;i++){
    const n=++g.spawnIndex;
    let type=n%page.every?0:page.pool[(n/page.every-1)%page.pool.length];
    if([3,9].includes(type)&&g.enemies.filter(e=>e.type===type).length>=3)type=0;
    group(g,type,angle+i*2.4,460+Math.random()*410,!!page.elite&&n%page.elite===0);
    if(g.items.cheat&&n%5===0)group(g,0,angle+Math.PI,525);
  }
}
