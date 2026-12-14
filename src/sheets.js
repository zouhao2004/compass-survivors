import {groups,grades,keys,stats,format,num,modifier,chances} from './stats.js';
import {durations} from './game.js';
// Each mini illustration uses a 64-unit pencil grid.
const drawings={
 max:'M32 54 Q1 33 9 17 Q19 4 32 20 Q47 4 56 19 Q62 32 32 54Z M21 31 H28 L32 24 L36 38 L40 31 H46',
 regen:'M12 30 A21 21 0 1 1 21 50 M6 20 L12 31 L21 22 M32 21 V43 M21 32 H43',
 leech:'M30 6 Q4 37 16 49 Q32 63 47 47 Q56 36 30 6Z M20 37 Q21 46 29 47 M47 11 V25 M40 18 H54',
 armor:'M32 7 L55 16 Q56 44 32 57 Q9 44 9 16Z M32 15 L45 21 Q44 38 32 46Z',
 dodge:'M5 30 Q28 6 56 28 Q36 53 5 30 M24 29 A8 8 0 1 0 40 29 A8 8 0 1 0 24 29 M12 54 L53 9',
 move:'M6 22 H22 M11 32 H19 M4 42 H15 M32 9 L47 17 L39 34 L55 43 Q61 50 53 53 L20 49Z M29 37 L50 43',
 damage:'M9 53 L14 36 L44 6 L57 19 L26 49Z M14 36 L26 49 M37 14 L50 26 M10 56 H56',
 power:'M6 33 L19 28 L12 9 L32 20 L46 7 L44 24 L59 28 L46 38 L50 56 L32 45 L14 55 L20 39Z M26 27 L37 38 M37 27 L26 38',
 speed:'M11 31 A21 21 0 0 1 50 20 L41 19 M50 20 L52 9 M54 33 A21 21 0 0 1 14 44 L23 45 M14 44 L12 55 M32 21 V33 L41 37',
 base:'M9 32 A23 23 0 1 0 55 32 A23 23 0 1 0 9 32 M29 32 H55 M45 24 L55 32 L45 40 M29 29 L35 35 M29 35 L35 29',
 size:'M10 12 L45 13 L51 37 L34 56 L13 39Z M13 39 L21 33 L29 38 L37 32 L44 37 L51 37 M27 48 H41 M21 14 L23 28 M35 14 L36 26',
 crit:'M9 34 A21 21 0 1 0 51 34 A21 21 0 1 0 9 34 M20 34 A10 10 0 1 0 40 34 A10 10 0 1 0 20 34 M30 34 L55 8 M43 10 V20 H54',
 mult:'M34 5 L13 34 H29 L23 58 L52 25 H35 L44 6Z M9 16 L16 21 M52 43 L57 47',
 knock:'M8 17 L24 32 L8 47 M24 17 L40 32 L24 47 M40 17 L56 32 L40 47',
 ink:'M7 26 H55 L51 54 H13Z M14 18 H48 V26 H14Z M22 37 Q32 23 41 37 Q47 50 31 48 Q18 47 22 37 M38 17 L51 6',
 duration:'M13 8 H51 M13 55 H51 M18 9 Q16 24 31 32 Q16 39 18 54 M46 9 Q48 23 33 32 Q48 40 46 54 M21 48 L32 42 L44 48Z M24 18 H40',
 geometry:'M32 6 L55 19 V45 L32 58 L9 45 V19Z M32 6 L9 45 H55Z M9 19 H55 L32 58Z',
 cdr:'M32 14 L50 24 V44 L32 54 L14 44 V24Z M32 23 V35 L41 39 M24 7 H40 M32 7 V14 M9 13 L16 20',
 luck:'M31 32 C2 38 4 11 20 18 C17 1 45 3 37 23 C61 3 64 38 42 34 C61 49 33 61 31 38 Q29 52 17 56 M30 32 L19 23 M33 29 L34 18 M36 32 L46 28',
 pickup:'M12 10 L24 11 L23 38 Q32 48 41 38 L42 11 H54 L53 40 Q34 67 11 41Z M12 25 H23 M42 25 H53 M32 9 L28 19 H36 L31 28',
 study:'M5 14 Q19 9 32 18 Q46 9 59 14 V49 Q46 43 32 52 Q18 44 5 49Z M32 18 V52 M12 25 L24 27 M12 34 L24 36 M39 31 L44 35 L53 24',
 income:'M9 32 A23 23 0 1 0 55 32 A23 23 0 1 0 9 32 M22 19 L32 30 L42 19 M32 30 V46 M22 31 H42 M22 38 H42',
 discount:'M8 12 L30 8 L57 34 L34 56 L8 33Z M17 19 L20 22 M26 39 L43 28 M28 26 L29 27 M40 40 L41 41'
};
function icon(k){return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${drawings[k]}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5"/></svg>`}
const btn=(id,label)=>`<button data-id="${id}">${label}</button>`;
function valueRow(g,k,dev){
  const s=stats[k],v=g.p[k],style=v<s.base?'minus':v>s.base?'plus':'';
  return `<div class="value" title="${s.desc}" data-stat="${k}"><span>${s.name}</span><b class="${style}">${format(k,v)}</b>${dev?btn('dec:'+k,'−')+btn('inc:'+k,'＋'):''}</div>`;
}
function list(g,dev=false){return groups.map((name,i)=>`<section><h4>${name}</h4>${keys.filter(k=>stats[k].group===i).map(k=>valueRow(g,k,dev)).join('')}</section>`).join('')}
function card(g,c,i){
  const s=stats[c.key],old=g.p[c.key],next=g.preview(c.mod),gain=s.op==='flat'?format(c.key,c.mod.value):num(c.mod.value*100)+'%';
  const capped=next>=s.max-1e-8;
  return `<button class="sticky q${c.grade}" data-id="pick${i}" style="--tilt:${[-1.6,1,-1,1.6][i]}deg">
    <span class="quality">${grades[c.grade]}</span>${icon(c.key)}<strong>${s.name}</strong>
    <em>+${gain}</em><div class="compare">${format(c.key,old)} → <b>${format(c.key,next)}</b></div>
    <small>${s.desc}${capped?'（达到上限）':''}</small></button>`;
}
export function choiceSheet(g){
  const level=g.queue[0],rates=chances(g.p.luck,level,g.wave);
  return `<div class="desk"><div class="picks"><div class="folio">第 ${g.wave+1} 波　 /　 第 ${level} 级笔记</div>
    <h2>挑一张便利贴</h2><div class="sub">待领取 ${g.pending} 次　 ·　 四选一，立即生效${level%5===0?'　 ·　 <b>本级保底史诗</b>':''}</div>
    <div class="notes">${g.options.map((c,i)=>card(g,c,i)).join('')}</div>
    <button class="refresh" data-id="refresh" ${g.free?'':'disabled'}>${g.free?'↻　免费刷新一次':'本级刷新已用完'}</button>
    <div class="odds">基础抽取　${rates.map((v,i)=>`${grades[i]} ${(v*100).toFixed(1)}%`).join('　 /　 ')}</div></div>
    <aside class="ledger"><h3>圆规成绩单</h3>${list(g)}</aside></div>`;
}
export function statSheet(g,dev){
  const p=g.p;
  return `<div class="veil"><article class="sheet ${dev?'dev':''}"><h2>${dev?'开发者测试面板':'圆规成绩单'}</h2>
    <div class="summary">生命 ${num(p.hp)} / ${num(p.max)}　 ·　 等级 ${g.level}　 ·　 经验 ${num(g.xp)} / ${g.need}　 ·　 零花钱 ${num(g.coins)}　 ·　 待领 ${g.pending}　 ·　 ${g.arena?'连续练习':'第 '+(g.wave+1)+' 波'}</div>
    <div class="gridstats">${list(g,dev)}</div>
    ${dev?`<div class="testkeys">${btn('level','升 1 级')}${btn('xp','经验 +50')}${btn('hp','生命 +25')}${btn('hurt','生命 −25')}${btn('cash','零钱 +30')}${btn('fast','转速 ×5')}${btn('temp','加速 5 秒')}${btn('low','半血增伤')}${btn('finish',g.arena?'切入波次结算':g.page.boss?'首领进入加时':'立即结算本波')}</div>
    <div class="legend">＋ / − 按普通档调整　 ·　 加速：移速 ×1.5　 ·　 半血：生命不高于 50% 时伤害翻倍　 ·　 修改后本局不计纪录</div>`:
    `<div class="legend">当前半径 ${num(p.r)}　 ·　 当前转速 ${num(p.omega/(2*Math.PI))} 圈/秒　 ·　 几何间隔 ${num(4*(1-p.cdr))} 秒　 ·　 最高连击 ${g.bestCombo}</div>`}
    ${dev?`<div class="testkeys">${[5,10,15].map(w=>btn('visit:'+w,'试战第 '+w+' 波')).join('')}${btn('refill','回满生命')}${btn('weaken','首领减血 30%')}</div>`:''}
    ${dev?btn('openCase','测试文具盒　B')+'　':''}${btn('bag',dev?'道具试用册　I':'我的道具　I')}　${btn('resume',dev?'关闭面板　F2':'继续战斗　Tab')}</article></div>`;
}
export function debugAction(g,id){
  const [op,key]=id.split(':');g.debugged=true;
  if(op==='inc'||op==='dec')g.modify(modifier(key,0,op==='inc'?1:-1));
  if(op==='level')g.gainXP(g.need-g.xp);
  if(op==='xp')g.gainXP(50);
  if(op==='hp')g.heal(25);
  if(op==='hurt')g.p.hp=Math.max(1,g.p.hp-25);
  if(op==='cash')g.coins+=30;
  if(op==='fast')g.modify({key:'speed',op:'multiply',value:5});
  if(op==='temp')g.modify({key:'move',op:'multiply',value:1.5,until:g.time+5});
  if(op==='low'&&!g.mods.some(m=>m.tag==='low'))g.modify({key:'power',op:'multiply',value:2,tag:'low',when:g=>g.p.hp<=g.p.max*.5});
  if(op==='visit'){
    g.arena=false;g.wave=Number(key)-1;g.settledWave=-1;g.shopWave=-1;g.queue=[];
    Object.assign(g.p,{x:960,y:565,hp:g.p.max,immune:0,cool:0,dash:0});g.start();
  }
  if(op==='refill')g.p.hp=g.p.max;
  if(op==='weaken'&&g.boss&&!g.bossDown)g.hit(g.boss,g.boss.max*.3/g.p.power,'test');
  if(op==='finish'){
    if(g.arena){g.arena=false;g.queue=Array.from({length:g.level-1},(_,i)=>i+2)}
    g.left=0;g.settle(g.wave>=durations.length-1);
  }
  if(g.dynamic)g.recalculate();
}
