import {cost,refreshCost,sellPrice,status} from './shop.js';
import {items} from './items.js';
import {itemIcon} from './icons.js';
import {itemArt} from './case.js';
import {groups,grades,keys,stats,format} from './stats.js';
import {catalog,scales} from './weapons.js';
import {waves} from './waves.js';

const roman=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const money=x=>String(+Number(x).toFixed(2));
const btn=(id,text,cls='',disabled=false,hint='')=>`<button type="button" data-id="${esc(id)}" class="${cls}" ${disabled?'disabled':''} title="${esc(hint)}">${text}</button>`;
const text=s=>esc(Array.isArray(s)?s.filter(Boolean).join(' · '):s);
const owned=g=>items.filter(o=>g.items?.[o.id]>0);
function progress(g,o){
  const c=g.counters;
  const info={revive:g.revived?'复活机会已使用':'复活机会尚在',mistake:`已累计伤害 +${(c.mistake||0)*.5}%`,sharp:`下一次加成 ${c.sharp%50} / 50`,clip:`累计护甲 +${(c.clip||0)*2}`,bell:`返还进度 ${(c.bell||0)%3} / 3`,last:`当前空槽加成 +${(6-g.slots.length)*25}%`,collector:`当前全局伤害 +${new Set(g.slots.map(s=>s.id)).size*8}%`,ocd:`恢复进度 ${(c.ocd||0)%5} / 5 圈`,pi:`冲击进度 ${(c.pi||0)%3} / 3 圈`};
  return g.items[o.id]&&info[o.id]?`<div class="ds-gold">${info[o.id]}</div>`:'';
}
const rank=t=>`<span class="ds-rank">${grades[t-1]} ${roman[t]}</span>`;
const art=o=>o.kind==='weapon'?itemArt(Number(o.id)):itemIcon(o);
const glyph=(d)=>`<svg class="ds-glyph" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const lockIcon=locked=>glyph((locked?'M9 14V9a7 7 0 0 1 14 0v5':'M9 14V9a7 7 0 0 1 14 0')+' M6 14H26V28H6Z M16 20V23');
const coin=glyph('M3 16a13 13 0 1 0 26 0a13 13 0 1 0 -26 0 M11 10L16 16L21 10 M11 17H21 M12 21H20 M16 16V24');
const refresh=glyph('M5 14A11 11 0 0 1 24 8L27 12 M27 4V12H19 M27 18A11 11 0 0 1 8 24L5 20 M5 28V20H13');
function effects(o){
  return `${o.good?.length?`<div class="ds-good">${text(o.good)}</div>`:''}${o.bad?.length?`<div class="ds-bad">${text(o.bad)}</div>`:''}`;
}
function details(o){
  const weapon=o.kind==='weapon'?catalog[o.id]:null;
  const desc=o.desc&&o.desc!==[o.good,o.bad].filter(Boolean).join('；')?o.desc:'';
  const extra=weapon?`<div>品质伤害 ${Math.round(weapon.damage*scales[o.tier-1])}　笔尖尺寸 ${weapon.size}</div>`:`<div class="ds-tags">${o.unique?'唯一道具':o.max?'最多叠加 '+o.max+' 层':'可叠加'}</div>`;
  return `<strong>${esc(o.name)} ${roman[o.tier]}</strong><div class="ds-tags">${text(o.tags)}</div>${effects(o)}${desc?`<div class="ds-explain">${text(desc)}</div>`:''}${extra}`;
}
function preview(g){
  const shafts=g.slots.map(({id},i)=>{
    const a=360*i/g.slots.length-28,r=40+Math.min(26,catalog[id].radius*.14);
    return `<g transform="rotate(${a})"><path d="M0 0L${r*.5} -10L${r} 0" stroke="#203750" stroke-width="7"/><path d="M0 0L${r*.5} -10L${r} 0" stroke="#40c6bc" stroke-width="3"/><circle cx="${r*.5}" cy="-10" r="4.5" fill="#ffd151"/><g transform="translate(${r-17} -24) rotate(54 17 17)">${itemArt(id).replace('<svg ','<svg width="34" height="34" ')}</g></g>`;
  }).join('');
  return `<svg viewBox="-88 -88 176 176" class="ds-compass" fill="none" stroke="#1e3650" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle r="60" stroke="#4b7a8f" stroke-dasharray="4 6"/><circle r="77" stroke="#27798d" stroke-width="1" opacity=".45"/>
    <path d="M-71 -27L-65 -25 M67 24L74 26M-4 75H4M0 71V79"/>${shafts}
    <path d="M-6 -9L0 8L6 -9" fill="#a9bed1"/><circle cy="-9" r="17" fill="#47c7b9"/><circle cy="-9" r="13" fill="#ffda62"/>
    <path d="M-5 -12v3M5 -12v3M-3 -5Q0 -2 3 -5"/><path d="M58 -71v14M51 -64h14M-59 54v9M-64 59h10" stroke="#ca7528" stroke-width="3"/></svg>`;
}
function slot(g,i){
  const s=g.slots[i];
  if(!s)return `<div class="ds-slot ds-empty"><i>0${i+1}</i> 空槽位</div>`;
  const w=catalog[s.id],mergeable=s.tier<4&&g.slots.some((v,j)=>i!==j&&v.tier===s.tier&&v.id===s.id);
  return `<article class="ds-slot ds-q${s.tier}"><div class="ds-tool" title="${esc(w.desc)}&#10;Ⅳ级：${esc(w.legend)}">${itemArt(s.id)}</div><div class="ds-slot-name"><b>${esc(w.name)} ${roman[s.tier]}</b><small>${text(w.tags)}</small></div>
    ${btn('shop:merge:'+i,s.tier===4?'满级':'合成','ds-merge',!mergeable,'两件同种同级文具合为下一品质')}
    ${btn('shop:sell:'+i,`出售<small>+${money(sellPrice(g,i))}</small>`,'ds-sell',g.slots.length<=1,'至少保留一件文具')}</article>`;
}
function attributes(g){
  return groups.map((group,i)=>`<section><h4>${group}属性</h4>${keys.filter(k=>stats[k].group===i).map(k=>{
    const v=g.p[k],s=stats[k];
    return `<div class="ds-stat" data-stat="${k}" title="${esc(s.desc)}"><span>${s.name}</span><b class="${v>s.base?'ds-good':v<s.base?'ds-bad':''}">${format(k,v)}</b></div>`;
  }).join('')}</section>`).join('');
}
function product(g,i){
  const o=g.stock[i];
  if(!o)return `<article class="ds-offer ds-vacant"><span>0${i+1}</span><strong>已售出</strong><small>刷新后补货</small></article>`;
  const st=status(g,o),price=cost(g,o),weapon=o.kind==='weapon';
  const detail=details(o);
  return `<article class="ds-offer ds-q${o.tier}${o.locked?' ds-locked':''}">
    <header>${rank(o.tier)}${btn('shop:lock:'+i,`${lockIcon(o.locked)}${o.locked?'解锁':'锁定'}`,'ds-lock',false,o.locked?'取消保留':'刷新时保留该商品')}</header>
    <div class="ds-face" tabindex="0" aria-label="${esc(o.name)}，查看商品说明">
      <div class="ds-picture">${art(o)}</div><h3>${esc(o.name)}</h3><div class="ds-cut">${weapon?'文具':'道具'}　/　${text(o.tags)}</div>
      <div class="ds-summary">${effects(o)||`<div>${text(o.desc)}</div>`}</div>
      <div class="ds-pop" role="tooltip">${detail}</div>
    </div>
    <div class="ds-state ${st.merge?'ds-gold':!st.ok?'ds-bad':''}" title="${esc(st.reason)}">${!st.ok?esc(st.reason||'暂不可购买')+(st.merge?' · 可合成':''):st.merge?(g.slots.length===6?'✦ 购入自动合成':'✦ 可合成'):o.locked?'已锁定 · 刷新保留':weapon?'暂无合成配对':'悬停查看说明'}</div>
    ${btn('shop:buy:'+i,`${coin}${money(price)}　购买`,'ds-buy',!st.ok,st.reason||`原价 ${money(o.price)} 元`)}
  </article>`;
}
function bagStrip(g,held){
  return `<div class="ds-collection"><div class="ds-strip-label"><strong>我的道具</strong>${btn('bag',`查看全部 · ${held.length}`)}</div><div class="ds-held">${held.slice(0,10).map(o=>`<div class="ds-mini ds-q${o.tier}" tabindex="0" aria-label="${esc(o.name)}">${itemIcon(o)}<b>×${g.items[o.id]}</b><div class="ds-pop" role="tooltip">${details(o)}</div></div>`).join('')||'<span>背包还是空的。购买道具后，可在这里查看效果。</span>'}${held.length>10?`<b>＋${held.length-10}</b>`:''}</div></div>`;
}
export function deskSheet(g){
  const roll=refreshCost(g),held=owned(g),locked=g.stock.filter(s=>s?.locked).length;
  return `<div class="ds-root ds-desk">
    <header class="ds-header"><h2>课桌文具店</h2><b class="ds-wave">第 ${g.wave+1} 波完成</b><div class="ds-bonus">通关奖励 <b>＋${money(g.bonus??0)}</b></div><div class="ds-coins">${coin} 零花钱 <b>${money(g.coins)}</b></div>${btn('shop:roll',`${refresh} 刷新　${roll?money(roll)+' 元':'免费'}`,'ds-roll',g.coins+1e-8<roll||locked===4,locked===4?'请先解锁商品':'已锁定的商品将保留')}</header>
    <aside class="ds-load ds-paper"><h3>我的圆规 <small>${g.slots.length} / 6</small></h3><div class="ds-preview">${preview(g)}<div>等级 ${g.level}<strong>生命 ${money(g.p.hp)} / ${money(g.p.max)}</strong><small>同种同级可合成</small></div></div>
      <div class="ds-slots">${Array.from({length:6},(_,i)=>slot(g,i)).join('')}</div></aside>
    <section class="ds-counter"><div class="ds-notice" role="status">${esc(g.shopMessage||'挑选下一波的文具与道具，锁定商品可避免刷新。')}</div>
      <div class="ds-offers">${Array.from({length:4},(_,i)=>product(g,i)).join('')}</div></section>
    <aside class="ds-ledger ds-paper"><h3>属性成绩单</h3>${attributes(g)}</aside>
    <footer class="ds-bottom ds-paper">${bagStrip(g,held)}<div class="ds-continue"><small>${waves[g.wave+1]?.boss?'首领 · ':''}${waves[g.wave+1]?.name??''}</small>${btn('next',`进入第 ${g.wave+2} 波 →`,'ds-next')}</div></footer>
  </div>`;
}
export function bagSheet(g,dev=false){
  const data=dev?items:owned(g);
  return `<div class="ds-root ds-bag"><header class="ds-header"><h2>${dev?'道具试用册':'我的道具'}</h2><b class="ds-wave">${data.length} 种</b><span>${dev?'免费获得 · 达到层数上限后不可继续添加':'已收录本局持有道具及其效果'}</span>${btn('closeBag','关闭 ×','ds-close')}</header>
    <div class="ds-bag-scroll ds-paper" tabindex="0"><div class="ds-bag-grid">${data.map(o=>{
      const count=g.items?.[o.id]||0,max=o.unique?1:o.max,full=!!max&&count>=max;
      return `<article class="ds-entry ds-q${o.tier}"><header><div>${itemIcon(o)}</div>${rank(o.tier)}<b>${o.unique?'唯一 · ':''}${count} 层${Number.isFinite(max)?' / '+max:''}</b></header>${details(o)}${progress(g,o)}${dev?btn('give:'+o.id,full?'已达上限':'免费获得','ds-give',full):''}</article>`;
    }).join('')||'<div class="ds-blank">尚未持有道具，回到文具店挑一件吧。</div>'}</div></div></div>`;
}
