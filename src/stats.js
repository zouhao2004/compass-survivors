import {TAU,clamp} from './orbit.js';

export const groups=['生存','攻击','几何','经济'];
export const grades=['普通','稀有','史诗','传说'];
// 属性、分组、名称、初始值、上下限、单位、升级方式、四档增量、说明。
// rate 为按初始值加算的百分比，point 是直接增加的百分点。
const rows=[
 ['max',0,'最大生命值',100,1,99999,'','flat',[10,15,22,32],'提高生命上限，同时补足新增生命。'],
 ['regen',0,'每秒生命恢复',0,0,200,'/秒','flat',[.5,.8,1.3,2],'战斗时持续恢复生命，余量自动累积。'],
 ['leech',0,'吸血概率',0,0,1,'%','point',[4,7,11,17],'有效命中有机会回复 1 点，每秒至多 8 点。'],
 ['armor',0,'护甲',0,-500,1000,'','flat',[2,3,5,8],'减少接触与弹幕伤害，负护甲会增伤。'],
 ['dodge',0,'闪避率',0,0,.75,'%','point',[3,5,8,12],'有机会完全避开一次伤害，上限 75%。'],
 ['move',0,'移动速度',260,65,1050,'','rate',[4,7,10,15],'提高针脚移动速度，不影响冲刺距离。'],
 ['damage',1,'基础伤害',14,1,9999,'','flat',[2,3,5,8],'直接增加笔尖基础威力，在倍率前结算。'],
 ['power',1,'全局伤害倍率',1,.1,100,'%','point',[6,10,15,22],'放大笔尖、支架、墨迹与几何伤害。'],
 ['speed',1,'旋转速度',1.2*TAU,.2*TAU,60*TAU,'圈/秒','rate',[8,12,18,26],'缩短转一圈所需时间，能更快再次命中。'],
 ['base',1,'旋转半径',105,42,260,'','rate',[6,10,16,24],'增大默认轨道，按住左键还能继续扩张。'],
 ['size',1,'笔尖尺寸',15,4,70,'','rate',[10,15,25,40],'加大笔尖的实际碰撞半径，更容易命中。'],
 ['crit',1,'暴击率',.05,0,1,'%','point',[3,5,8,12],'提高笔尖触发暴击的概率。'],
 ['mult',1,'暴击伤害',2,1,20,'%','point',[15,25,40,65],'暴击时按此倍率放大笔尖伤害。'],
 ['knock',1,'击退力度',1,0,5,'%','point',[12,20,32,50],'加强笔尖与支架推开敌人的力度。'],
 ['ink',2,'墨迹伤害',2,0,1000,'','flat',[1,2,4,7],'敌人踩到旧笔迹会受伤，每半秒至多一次。'],
 ['duration',2,'墨迹持续时间',1.5,.25,8,'秒','flat',[.3,.5,.8,1.2],'延长笔迹留在纸面并造成伤害的时间。'],
 ['geometry',2,'几何强度',1,.1,20,'%','point',[12,20,32,50],'增强以针脚为中心的六边形脉冲伤害。'],
 ['cdr',2,'几何冷却缩减',0,-1,.8,'%','point',[5,8,13,20],'缩短六边形脉冲的 4 秒基础间隔。'],
 ['luck',3,'幸运',0,-100,300,'','flat',[5,8,12,20],'更易抽到高级便利贴，找到高价值碎片。'],
 ['pickup',3,'拾取范围',100,20,1200,'','flat',[20,35,55,85],'更远距离自动吸附知识碎片。'],
 ['study',3,'学习效率',1,.1,15,'%','point',[8,13,20,32],'放大碎片经验，未满一点的经验会保留。'],
 ['income',3,'零花钱收益',1,.1,15,'%','point',[10,16,25,40],'增加拾取硬币时获得的零花钱，不影响经验。'],
 ['discount',3,'商店折扣',0,-1,.75,'%','point',[5,8,12,18],'降低波间文具摊的实际购买价格。']
];
export const stats=Object.fromEntries(rows.map(([key,group,name,base,min,max,unit,op,values,desc])=>[key,{key,group,name,base,min,max,unit,op,values,desc}]));
export const keys=Object.keys(stats);
export const num=v=>String(+v.toFixed(3));
export function format(key,v){const u=stats[key].unit;return num(key==='speed'?v/TAU:u==='%'?100*v:v)+u}
export function modifier(key,grade=0,scale=1){
  const {op,values}=stats[key];return {key,op:op==='rate'?'percent':'flat',value:values[grade]*scale/(op==='flat'?1:100)};
}
export function calculate(def,mods,g){
  let flat=0,percent=0,times=1;
  for(const m of mods){
    if(m.key!==def.key||!Number.isFinite(m.value)||m.until<=g.time||m.when&&!m.when(g))continue;
    if(m.op==='flat')flat+=m.value;
    else if(m.op==='percent')percent+=m.value;
    else if(m.op==='multiply')times*=Math.max(0,m.value);
  }
  const v=(def.base+flat)*Math.max(0,1+percent)*times;
  return clamp(Number.isNaN(v)?def.base:v,def.min,def.max);
}
export function armorFactor(a){return 1-a/(40+Math.abs(a))}
export function damageOf(p,base,critical=false,weapon=1,condition=1){
  return Math.max(1,Math.round(base*p.power*weapon*(critical?p.mult:1)*condition));
}
export function needXP(level){return 12+6*(level-1)+Math.floor((level-1)**2/4)}
export function chances(luck,level,wave){
  const boost=clamp(luck*.009+(level-1)*.025+wave*.07,-.5,2);
  const w=[65,25*(1+boost*.45),8*(1+boost*1.5),2*(1+boost*2.5)];
  const sum=w.reduce((a,b)=>a+Math.max(.5,b),0);return w.map(x=>Math.max(.5,x)/sum);
}
function roll(weights){let n=Math.random();for(let i=0;i<3;i++){n-=weights[i];if(n<0)return i}return 3}
export function draw(g,level){
  const weights=chances(g.p.luck,level,g.wave);
  const pool=keys.filter(k=>g.preview(modifier(k,3))>g.p[k]+1e-8);
  const cards=[];
  while(cards.length<4&&pool.length){
    const key=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    let grade=roll(weights);
    while(grade<3&&g.preview(modifier(key,grade))<=g.p[key]+1e-8)grade++;
    cards.push({key,grade});
  }
  if(level%5===0&&cards.length&&!cards.some(c=>c.grade>=2)){
    cards[Math.floor(Math.random()*cards.length)].grade=Math.random()<weights[3]/(weights[2]+weights[3])?3:2;
  }
  return cards.map(c=>({...c,mod:modifier(c.key,c.grade)}));
}
