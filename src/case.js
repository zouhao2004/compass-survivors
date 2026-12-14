import {catalog,reactions,priceFor,equip,merge,removeSlot,unlock} from './weapons.js';

const rank=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
import {scales} from './weapons.js';
const factor=[0,...scales];
const views=new WeakMap();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>Number(Number(x).toFixed(2));
const match=(g,i)=>{
  const s=g.slots[i];
  return s&&s.tier<4&&g.slots.some((b,j)=>j!==i&&b.id===s.id&&b.tier===s.tier);
};
function button(id,txt,disabled=false,cls='',hint=''){
  return `<button type="button" class="${cls}" data-id="case:${esc(id)}" ${disabled?'disabled':''} title="${esc(hint)}">${txt}</button>`;
}

// Compact ink illustrations drawn on a local 64 × 64 square.
const line=(d,fill='none')=>`<path d="${d}" fill="${fill}"/>`;
const disc=(x,y,r,fill='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ink='#1e3551',milk='#fffdf4',paint='currentColor',yellow='#ffc64a';
const pencil=(tone,label)=>line('M24 15V48L32 60L40 48V15Z',tone)+line('M24 15V8Q24 4 28 4H36Q40 4 40 8V15Z','#fc8575')+line('M23 12H41V19H23Z',milk)+line('M24 48L29 45L33 48L37 45L40 48L32 60Z','#ffe4b8')+line('M29 56H35L32 60Z',ink)+`<text transform="translate(29 32) rotate(90)" stroke="none" fill="${label==='HB'?ink:milk}" font-size="11" text-anchor="middle" font-family="sans-serif" font-weight="bold">${label}</text>`;
const items=[
  ()=>pencil(yellow,'HB'),()=>pencil('#526b86','2B'),
  ()=>line('M29 3H35V12H29Z',yellow)+line('M26 11H38V43H26Z','#76d2c4')+line('M25 36H39V47H25Z',milk)+line('M26 47H38L34 55H30Z','#a8bbca')+line('M32 55V61M37 14H42V27M29 40H35'),
  ()=>line('M26 7Q32 1 38 7V48L32 59L26 48Z',milk)+line('M26 29H38V48H26Z','#fb675e')+line('M25 6H39V24H25Z','#fe786d')+line('M38 10H43V22M32 57V61M31 36V42'),
  ()=>line('M23 10Q32 -1 41 10L39 34H25Z','#5294dd')+line('M25 27H39V35H25Z',yellow)+line('M27 35H37L42 45L32 61L22 45Z','#ffdb78')+line('M32 60V45M28 12V21')+disc(32,44,2,ink),
  ()=>line('M19 9H45V42H19Z','#c9ed59')+line('M19 11V6H45V11Z',milk)+line('M19 38H45L40 50H24Z','#70c873')+line('M25 50H39V55L25 61Z','#c9ed59')+line('M25 17V29M31 17V24'),
  ()=>line('M28 6Q32 1 36 6L39 37H25Z','#c68348')+line('M24 31H40V39H24Z',yellow)+line('M25 39C17 50 36 52 28 62Q51 51 39 39Z',ink)+line('M30 39Q35 44 32 50L27 42Z',milk),
  ()=>line('M11 20H51L57 42L51 49H10L5 27Z','#ffa59a')+line('M5 27H47L51 49M47 27L51 20')+line('M20 20H41L36 27L40 49H19L15 27Z','#8bd9d1')+line('M15 27H36M23 34H31M24 40H30'),
  ()=>line('M6 53L11 8L59 53Z','#88d4eb')+line('M19 42L21 28L36 42Z',milk)+line('M12 48V53M21 49V53M30 48V53M39 49V53M48 48V53'),
  ()=>line('M21 4H43V60H21Z','#ffdb7d')+line('M21 12H31M21 18H27M21 24H31M21 30H27M21 36H31M21 42H27M21 48H31')+disc(33,54,2,milk),
  ()=>line('M4 47A28 28 0 0 1 60 47Z','#9dc4fa')+line('M16 40Q32 17 48 40Z',milk)+line('M32 19V25M12 28L17 33M52 28L47 33M7 37L12 39M57 37L52 39M32 43V47'),
  ()=>line('M29 5H35V16H29Z',yellow)+line('M27 16L10 53L17 54L34 19L47 54L54 52L38 15Z','#45bfb7')+line('M14 53L12 60M50 53L53 59M17 37H47M32 34V40')+disc(32,16,9,yellow)+disc(32,16,3,milk)
];
function svg(body,a=0){return `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(${a} 32 32)">${body}</g></svg>`}
export function itemArt(id){return svg(items[id](),[7,8,10,11].includes(id)?-10:32)}
function shape(id){
  const paths={circle:disc(32,32,24,'#a2e3dc')+disc(32,32,3,ink)+line('M32 32L50 16'),ring:disc(32,32,26,'#c9defe')+disc(32,32,18,milk)+disc(32,32,10,'#81a7dd'),triangle:line('M32 7L59 53H5Z','#99e4c9')+line('M19 30H45L32 53Z',milk),star:line('M32 5L39 24L60 25L43 38L49 58L32 46L14 58L20 38L4 25L25 24Z',yellow)+line('M12 25L49 58L32 5L14 58L52 25Z'),fractal:disc(32,32,25,'#eadcff')+disc(32,20,11,milk)+disc(21,39,11,milk)+disc(43,39,11,milk)+disc(32,20,4,'#ab8bda')+disc(21,39,4,'#ab8bda')+disc(43,39,4,'#ab8bda')};
  return svg(paths[id]||paths.circle,-6);
}
function slot(g,i,dev){
  const s=g.slots[i];
  if(!s)return `<article class="wc-slot wc-empty"><b>0${i+1}</b>空槽位</article>`;
  const w=catalog[s.id],ready=match(g,i);
  return `<article class="wc-slot wc-t${s.tier}"><header>${itemArt(s.id)}<div><strong>${esc(w.name)}</strong><small>伤害 ×${factor[s.tier]}</small></div><b>${rank[s.tier]}</b></header>
    <footer style="${dev?'':'display:none'}">${button('merge:'+i,s.tier===4?'已满级':ready?'合成 '+rank[s.tier+1]:'待合成',!ready,'wc-merge','两件同种同级文具合为一件')}${button('remove:'+i,'丢弃',g.slots.length<=1,'wc-trash','移除且不返还零花钱')}</footer></article>`;
}
function stock(g,w,tier,dev){
  const price=priceFor(g,w.price),full=g.slots.length>=6,low=!dev&&g.coins<price;
  const text=`${w.desc}　Ⅳ级：${w.legend}`;
  return `<article class="wc-stock" title="${esc(text)}"><header>${itemArt(w.id)}<div><strong>${esc(w.name)}</strong><small>${w.tags.map(esc).join(' · ')}</small></div></header>
    <div class="wc-measures">伤 ${num(w.damage*factor[tier])}　速 ×${num(w.speed)}　径 ${num(w.radius)}　尖 ${num(w.size)}</div>
    <div class="wc-desc">${esc(tier===4&&w.legend?'Ⅳ · '+w.legend:w.desc)}</div>
    <footer>${button('buy:'+w.id,dev?(full?'满槽':'装入 '+rank[tier]):`波末随机上架`,full||low,'wc-buy')}${dev?button('solo:'+w.id,'单把试用',false,'wc-solo','替换全部槽位，仅保留这一件'):''}</footer></article>`;
}
function activation(g,r,dev){
  const owned=g.unlocked.has(r.id),price=priceFor(g,r.price),low=!dev&&g.coins<price;
  return `<article class="wc-reaction ${owned?'wc-active':''}">${shape(r.id)}<strong>${esc(r.name)}</strong>${button('unlock:'+r.id,owned?'✓ 已激活':dev?'免费激活':`${low?'不足':'激活'} ${num(price)} 元`,owned||low,'wc-unlock')}<div title="${esc(r.desc)}">${esc(r.desc)}</div></article>`;
}
export function caseSheet(g,dev=false){
  const state=views.get(g),tier=dev?(state?.tier??1):1;
  return `<section class="wc-page" aria-label="文具盒">
    <header class="wc-top"><h2>${dev?'测试文具盒':'我的文具盒'}</h2><div class="wc-count">装配 ${g.slots.length} / 6</div><div class="wc-status" role="status">${esc(dev?(state?.message||'测试装配不计入纪录'):'仅供查阅 · 请在波末商店购买、出售与合成')}</div><div class="wc-wallet">零花钱　${num(g.coins)} 元</div><button type="button" class="wc-close" data-id="closeCase">关闭 ×</button></header>
    <div class="wc-slots">${Array.from({length:6},(_,i)=>slot(g,i,dev)).join('')}</div>
    <div class="wc-body"><div class="wc-store"><header class="wc-caption"><h3>${dev?'自由装配':'文具图鉴'}</h3><span>${dev?'选择品质 · 单把试用会替换所有槽位':'波间商店随机上架　 /　 品质伤害倍率'}</span><div class="wc-tiers">${[1,2,3,4].map(t=>dev?button('tier:'+t,`${rank[t]} ×${factor[t]}`,false,`wc-t${t} ${tier===t?'wc-selected':''}`):`<b class="wc-t${t}">${rank[t]} ×${factor[t]}</b>`).join('')}</div></header>
    <div class="wc-products">${catalog.map(w=>stock(g,w,tier,dev)).join('')}</div></div>
    <aside class="wc-geometry"><header class="wc-caption"><h3>几何激活</h3><span>不占装配槽　${reactions.filter(r=>g.unlocked.has(r.id)).length} / ${reactions.length}</span></header>${reactions.map(r=>activation(g,r,dev)).join('')}</aside></div>
    <div class="wc-key">伤：品质伤害　 ·　 速：相对转速　 ·　 径：基础半径　 ·　 尖：笔尖尺寸　｜　悬停查看完整说明与Ⅳ级特性${dev?'　 ·　 测试装配不消耗零花钱':''}</div></section>`;
}

export function caseAction(g,id,dev=false){
  if(!dev||typeof id!=='string'||!id.startsWith('case:'))return false;
  const [,op,arg]=/^case:([a-z]+):(.+)$/.exec(id)||[];
  const state=views.get(g)||{tier:1};
  const index=/^\d+$/.test(arg)?Number(arg):-1;
  const tier=dev?state.tier:1;
  let ok=false,note='';
  if(op==='tier'&&dev&&index>=1&&index<=4){
    state.tier=index;state.message=`试用品质 ${rank[index]} · 伤害 ×${factor[index]}，选择下方文具`;views.set(g,state);return true;
  }
  if(op==='buy'||op==='solo'){
    const w=catalog[index],solo=op==='solo';
    if(!w||solo&&!dev||!solo&&g.slots.length>=6||!dev&&g.coins<priceFor(g,w.price))return false;
    ok=solo?equip(g,w.id,tier,true,true):equip(g,w.id,tier,dev);
    note=`${solo?'单把试用':'已装入'} · ${w.name} ${rank[tier]}`;
  }else if(op==='merge'&&match(g,index)){
    const s=g.slots[index];note=`合成成功 · ${catalog[s.id].name} ${rank[s.tier+1]}`;ok=merge(g,index);
  }else if(op==='remove'&&g.slots[index]&&g.slots.length>1){
    note=`已丢弃 · ${catalog[g.slots[index].id].name}`;ok=removeSlot(g,index);
  }else if(op==='unlock'){
    const r=reactions.find(entry=>entry.id===arg);
    if(!r||g.unlocked.has(arg)||!dev&&g.coins<priceFor(g,r.price))return false;
    ok=unlock(g,arg,dev);note=`已激活 · ${r.name}`;
  }else return false;
  if(ok&&dev)g.debugged=true;
  state.message=ok?note:'操作未完成，请检查槽位和零花钱';views.set(g,state);return ok;
}
