import {itemArt} from './case.js';
import {itemIcon} from './icons.js';
import {byId} from './items.js';
import {catalog} from './weapons.js';
import {keys,stats,groups,grades,format} from './stats.js';

const roman=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
const digits=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const number=v=>digits.format(Number.isFinite(v)?v:0);
const line=(name,value,unit='')=>`<div class="rp-line"><span>${name}</span><strong>${number(value)}${unit?`<small>${unit}</small>`:''}</strong></div>`;

function tools(slots){
  return slots.map(({id,tier})=>{
    const w=catalog[id];if(!w)return '';
    return `<div class="rp-tool rp-q${tier}" title="${w.desc}">${itemArt(id)}<div><strong>${w.name}</strong><small>${grades[tier-1]} ${roman[tier]}</small></div></div>`;
  }).join('');
}
function sheetStats(p){
  return groups.map((group,i)=>`<section><h4>${group}属性</h4>${keys.filter(k=>stats[k].group===i).map(k=>{
    const def=stats[k],v=p[k]??def.base;
    return `<div class="rp-stat" data-stat="${k}" title="${def.desc}"><span>${def.name}</span><b class="${v>def.base?'rp-up':v<def.base?'rp-down':''}">${format(k,v)}</b></div>`;
  }).join('')}</section>`).join('');
}
function collection(held){
  if(!held.length)return '<div class="rp-empty">这次轻装上阵，没有携带被动道具。</div>';
  return held.map(([id,count])=>{
    const it=byId[id];
    return `<article class="rp-item rp-q${it.tier}">${itemIcon(it)}<div><strong>${it.name} <b>×${count}</b></strong><small>${grades[it.tier-1]} · ${it.tags.join(' / ')}</small><div class="rp-up">${it.good}</div>${it.bad?`<div class="rp-down">${it.bad}</div>`:''}</div></article>`;
  }).join('');
}
function mark(won){
  return won?`<div class="rp-score"><span>100</span>分<svg viewBox="0 0 220 35" aria-hidden="true"><path d="M7 19 Q89 -3 211 12 Q132 14 57 30"/></svg></div>`:
    `<div class="rp-seal"><svg viewBox="0 0 58 54" aria-hidden="true"><path d="M30 4 36 20 54 21 40 32 44 50 29 40 13 50 17 32 4 21 22 20Z"/><path d="M23 28l5 6 10-12"/></svg>继续加油</div>`;
}

export function reportSheet(g,record){
  const won=g.mode==='won',p=g.p,t=g.totals??{},slots=g.slots??[];
  const held=Object.entries(g.items??{}).filter(([id,count])=>byId[id]&&count>0);
  return `<section class="rp-root ${won?'rp-pass':'rp-retry'}" aria-label="本局成绩单">
    <div class="rp-book"><div class="rp-wire" aria-hidden="true"></div>
      <article class="rp-page rp-left">
        <header><span>数学作业本　·　成绩单</span><b>${g.arena?'连续练习':'波次挑战'}</b></header>
        <div class="rp-verdict"><div><h2>${won?'考试通过！':'再试一次吧！'}</h2><div>${won?'答卷已收好，这一页全对！':'这页先夹个书签，下次再画。'}</div></div>${mark(won)}</div>
        <div class="rp-summary">
          <div>最终波次<strong>第 ${g.wave+1} 波</strong></div>
          <div>战斗时间<strong>${number(g.time)} 秒</strong></div>
          <div>击杀数<strong>${number(g.kills)}</strong></div>
        </div>
        <h3><i>01</i> 战斗与绘图</h3>
        ${line('总实际伤害',t.damage)}${line('最高单次伤害',t.maxHit)}${line('最大连杀',g.bestCombo)}${line('圆规旋转总圈数',p.angle/(2*Math.PI),'圈')}${line('绘制轨迹总长度',t.length,'像素')}
        <h3><i>02</i> 零花钱收支</h3>
        <div class="rp-money">${line('获得',t.earned,'元')}${line('消费',t.spent,'元')}${line('剩余',g.coins,'元')}</div>
        <div class="rp-history"><span>历史最多击杀　<b>${number(record)}</b></span><strong>${g.debugged?'测试局 · 不计入纪录':'已批阅 ✓'}</strong></div>
      </article>
      <article class="rp-page rp-right">
        <header><span>构筑笔记　/　等级 ${g.level??1}</span><b>文具 ${slots.length} / 6</b></header>
        <h3><i>03</i> 最终武器组合</h3>
        <div class="rp-tools">${tools(slots)||'<span>未装备文具</span>'}</div>
        <div class="rp-tabs">
          <input type="radio" name="report-view" id="rp-stats" checked><label for="rp-stats">最终属性 · ${keys.length} 项</label>
          <input type="radio" name="report-view" id="rp-bag"><label for="rp-bag">已获得道具 · ${held.length} 种</label>
          <div class="rp-detail rp-attributes" tabindex="0" aria-label="最终属性">${sheetStats(p)}</div>
          <div class="rp-detail rp-collection" tabindex="0" aria-label="已获得道具">${collection(held)}</div>
        </div>
        <footer><button type="button" data-id="menu">返回主菜单</button><button type="button" class="primary" data-id="${g.arena?'arena':'start'}">重新开始　→</button></footer>
      </article>
    </div>
  </section>`;
}
