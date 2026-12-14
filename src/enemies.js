import {DT,TAU,clamp,distance,nearLine} from './orbit.js';
import {danger,shoot,burst} from './hazards.js';
// 名称、生命、移速、接触伤害、碰撞半径
export const types=[
  ['涂鸦小人',20,90,8,19],['暴躁数字7',25,160,10,21],['墨水团',90,55,15,34],
  ['错误公式',40,87,8,30],['橡皮怪',120,65,12,32],['小墨点',10,128,5,12],
  ['愤怒感叹号',32,120,12,22],['括号兄弟',26,118,8,20],['墨水蜘蛛',48,108,10,25],
  ['红叉',55,75,9,24],['试卷幽灵',38,124,11,25],['回形针',36,226,9,20],['橡皮屑',13,167,6,16],
  ['巨型橡皮',2200,112,17,92],['失控卷笔刀',3500,135,14,85],['终极考试',28500,108,25,104]
];
export function enemy(type,x,y){
  const [name,hp,v,damage,r]=types[type];
  return {type,name,hp,max:hp,v,damage,r,x,y,ox:x,oy:y,phase:Math.random()*6,kx:0,ky:0,flash:0,brace:0,
    wait:type===3?1.3:type===9?1.1:type===10?2:0,warn:0,rush:0,aim:0,reveal:0,hidden:false,side:1};
}
export function bounce(e){
  const left=e.r,right=1920-e.r,top=115+e.r,bottom=1080-e.r;
  if(e.x<left||e.x>right){e.aim=Math.PI-e.aim;e.x=clamp(e.x,left,right)}
  if(e.y<top||e.y>bottom){e.aim=-e.aim;e.y=clamp(e.y,top,bottom)}
}
function ghost(g,e){
  if(e.hidden){
    if(e.reveal>0){
      e.reveal=Math.max(0,e.reveal-DT);
      if(!e.reveal){
        if(distance(e,g.p)<105){e.x=clamp(g.p.x+(g.p.x<960?240:-240),42,1878);e.reveal=.7}
        else{e.hidden=false;e.wait=3.5}
      }
    }else if(e.wait<=0){
      const a=Math.atan2(e.y-g.p.y,e.x-g.p.x)+Math.PI;
      e.x=clamp(g.p.x+Math.cos(a)*270,40,1880);e.y=clamp(g.p.y+Math.sin(a)*270,165,1030);
      e.reveal=.85;
    }
  }else if(e.wait<=0){e.hidden=true;e.wait=.9;e.kx=e.ky=0}
  return e.hidden;
}
export function moveEnemies(g){
  const p=g.p,es=g.enemies;
  for(const e of es){
    if(e.boss)continue;
    e.ox=e.x;e.oy=e.y;e.flash-=DT;e.brace-=DT;e.wait-=DT;
    if(e.type===10&&ghost(g,e))continue;
    const d=distance(e,p)||1,a=Math.atan2(p.y-e.y,p.x-e.x);
    let speed=e.v,dir=a;
    if(e.rush>0){speed=e.type===6?940:580;dir=e.aim;e.rush-=DT}
    else if(e.warn>0){
      speed=0;e.warn-=DT;
      if(e.warn<=0){
        if(e.type===1||e.type===6){e.rush=e.type===6?.57:.42;e.wait=2.2}
        else if(e.type===9){burst(g,e,4,0,280,'cross',e.shotDamage);e.wait=2.4}
        else{for(const w of [-.2,0,.2])shoot(g,e,e.aim+w,265,'cross',e.shotDamage);g.events.push('shot');e.wait=2.5}
      }
    }else if((e.type===1||e.type===6)&&d<(e.type===6?520:255)&&e.wait<=0){
      e.warn=e.type===6?.65:.38;e.aim=a;speed=0;
    }else if(e.type===3||e.type===9){
      speed=d<310?-e.v:d>410?e.v:0;
      if(d<(e.type===9?760:600)&&e.wait<=0){e.warn=.78;e.aim=e.type===9?0:a;speed=0}
    }else if(e.type===7){
      // Pinch in from opposite flanks, then close the remaining distance.
      const flank=clamp((d-90)*.72,0,194);
      dir=Math.atan2(p.y-e.y,p.x+e.side*flank-e.x);
    }else if(e.type===8&&e.wait<=0){
      danger(g,{type:'ink',x:e.x,y:e.y,r:39,repeat:.35},.28,2.2,e.damage);e.wait=.48;
    }else if(e.type===11){dir=e.aim}
    if(e.stuckUntil>g.time){speed=0;e.kx=e.ky=0}
    if(e.slowUntil>g.time)speed*=1-e.slow;
    e.x+=(Math.cos(dir)*speed+e.kx)*DT;e.y+=(Math.sin(dir)*speed+e.ky)*DT;
    e.kx*=.83;e.ky*=.83;
    if(e.type===11)bounce(e);
    else if(e.type===3||e.type===9||e.type===6){e.x=clamp(e.x,36,1884);e.y=clamp(e.y,147,1044)}
  }
  separate(es);
}
// 96 > 2 * largest elite radius. Check each pair once in this cell or its 8 neighbours.
export function separate(es){
  const grid=new Map();let checks=0;
  for(const a of es){
    if(a.boss||a.hidden||a.hp<=0)continue;
    const cell=Math.floor(a.x/96)+128*Math.floor(a.y/96);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const list=grid.get(cell+i+j*128);if(!list)continue;
      for(const b of list){
        checks++;const x=a.x-b.x,y=a.y-b.y,min=(a.r+b.r)*.93;
        if(Math.abs(x)>=min||Math.abs(y)>=min)continue;
        const d=Math.sqrt(x*x+y*y);if(d>=min)continue;
        const k=.3*(min-d)/(d||1),dx=(d?x:1)*k,dy=y*k;
        a.x+=dx;a.y+=dy;b.x-=dx;b.y-=dy;
      }
    }
    if(!grid.has(cell))grid.set(cell,[]);grid.get(cell).push(a);
  }
  return checks;
}
export function erase(e,pens,range=55){
  for(const pen of pens){
    const tr=pen.trail;
    for(let j=1;j<tr.length;j++){
      const a=tr[j-1],b=tr[j];
      if(b.erased||e.x+range<Math.min(a.x,b.x)||e.x-range>Math.max(a.x,b.x)||e.y+range<Math.min(a.y,b.y)||e.y-range>Math.max(a.y,b.y))continue;
      if(nearLine(e,a.x,a.y,b.x,b.y,range))b.erased=true;
    }
  }
}
