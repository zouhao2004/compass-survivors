import {catalog,reactions,scales} from './weapons.js';
import {itemArt} from './case.js';
import {items} from './items.js';
import {itemIcon} from './icons.js';
import {grades} from './stats.js';

export const defaults={sound:true,music:true,musicVolume:38,soundVolume:66,shake:true,numbers:true,fx:80};
const paths={pause:'M10 7H14V25H10Z M19 7H23V25H19Z',stats:'M5 5V27H28 M10 21V16 M17 21V8 M24 21V12',music:'M12 24V8L26 5V21 M12 13L26 10 M12 24A4 3 0 1 1 4 24A4 3 0 1 1 12 24 M26 21A4 3 0 1 1 18 21A4 3 0 1 1 26 21',sound:'M4 13H9L16 6V26L9 20H4Z M20 11Q25 16 20 21 M24 6Q34 16 24 26',shake:'M4 8L1 16L4 24 M28 8L31 16L28 24 M9 5L25 8L22 27L6 24Z M14 21L17 22',numbers:'M11 4L7 28 M24 4L20 28 M5 11H29 M3 21H27',fx:'M15 2L18 12L29 16L18 19L15 30L11 19L2 16L11 12Z M24 4H30 M27 1V7',back:'M13 6L3 16L13 26 M4 16H29',settings:'M5 8H27 M5 16H27 M5 24H27 M11 5V11 M21 13V19 M14 21V27'};
const icon=k=>`<svg viewBox="0 0 32 32" fill="${k==='pause'?'currentColor':'none'}" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const button=(id,label,cls='')=>`<button class="${cls}" data-id="${id}">${label}</button>`;
const back=button('menu',icon('back')+' 返回封面');
const tab=(id,label,active)=>button(id,label,active?'nb-selected':'');
export const controls=`<div class="play-actions">${button('stats',icon('stats')+'属性 <small>Tab</small>')}${button('pause',icon('pause')+'暂停 <small>Esc</small>')}</div>`;
const panel=(cls,body)=>`<div class="nb-overlay"><section class="nb-page ${cls}">${body}</section></div>`;
function toggle(k,data){return `<button class="nb-switch" role="switch" data-id="${k}" aria-checked="${data[k]}" aria-label="${({shake:'屏幕震动',numbers:'伤害数字',music:'背景音乐',sound:'游戏音效'})[k]}"><i></i>${data[k]?'开':'关'}</button>`}
function slider(k,data,label){return `<div class="nb-slider"><input aria-label="${label}" type="range" min="0" max="100" step="1" data-pref="${k}" value="${data[k]}" style="--amount:${data[k]}%"><output>${data[k]}%</output></div>`}
export function settings(data,paused){
  const rows=[['music','背景音乐','musicVolume'],['sound','游戏音效','soundVolume'],['shake','屏幕震动'],['numbers','伤害数字'],['fx','特效强度','fx']];
  return panel('nb-settings',`<header><div class="nb-small">偏好记录　 /　 自动保存</div><h2>${icon('settings')} 游戏设置</h2></header>
    ${rows.map(([k,label,range])=>`<div class="nb-option">${icon(k)}<b>${label}</b>${range?slider(range,data,label):'<span></span>'}${k==='fx'?'<span></span>':toggle(k,data)}</div>`).join('')}
    <div class="nb-hint">调低特效只减少装饰，危险区域和技能范围始终可见。</div>
    <footer>${button('defaults','恢复默认')}${button(paused?'pause':'menu',paused?'返回暂停页':'返回封面','primary')}</footer>`);
}
export function pauseSheet(g,data){
  return panel('nb-pause',`<header><div class="nb-small">${g.arena?'连续练习':`第 ${g.wave+1} 波　 /　 ${g.page.name}`}</div><h2>课间休息</h2></header>
    <div class="nb-break">${itemIcon(items[0])}<div>笔尖歇一会儿。<br><small>已击败 ${g.kills}　 /　 等级 ${g.level}</small></div></div>
    <div class="nb-quick">${button('settings',icon('settings')+'游戏设置')}${button('sound',icon('sound')+(data.sound?'音效开':'音效关'))}${button('shake',icon('shake')+(data.shake?'震动开':'震动关'))}</div>
    <footer>${back}${button('resume','继续战斗　Esc','primary')}</footer>`);
}
export function helpSheet(){
  const how=[['WASD / 方向键','移动针脚'],['按住左键','扩大轨道，转速略降'],['空格','冲刺，短暂无敌'],['Tab / Esc','查看属性 / 暂停'],['B / I','文具图鉴 / 我的道具']];
  return panel('nb-help',`<header><div class="nb-small">新同学必读</div><h2>作业本生存指南</h2></header><div class="nb-helpgrid"><section>${how.map(([k,d])=>`<div><kbd>${k}</kbd>${d}</div>`).join('')}<p>圆规自动攻击，让旋转的笔尖扫过涂鸦。<br>走出波浪线，把危险留在旧笔迹里。</p></section>
  <section>${[[15,'先活下来','避开红色斜纹和敌方虚线。普通波倒计时结束就过关。'],[29,'捡便签，攒零花钱','便签提供经验，硬币用来采购。波末自动回收，生命回满。'],[32,'选升级，配文具','每级四选一，可免费重抽一次。同种同级可以合成，锁定商品可跨波保留。'],[16,'第 5、10、15 波：首领','必须击败首领，超时会加速。连击会叠纸甲，停火后消退。选择题请站进绿色格。']].map(([i,h,d])=>`<article>${itemIcon(items[i])}<div><b>${h}</b><small>${d}</small></div></article>`).join('')}</section></div>
  <footer>${back}${button('arena','连续练习')}${button('start','开始游戏','primary')}</footer>`);
}
const roman=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
export function guideSheet(section=0,selected=0){
  const w=catalog[selected];
  const intro=`<header><div class="nb-small">数学课　 /　 收藏笔记</div><h2>文具图鉴</h2></header><nav>${tab('book:0','文具 12',section===0)}${tab('book:1','被动 42',section===1)}${tab('book:2','几何 5',section===2)}</nav>`;
  let body;
  if(section===0)body=`<div class="nb-catalog"><div class="nb-tools">${catalog.map((tool,i)=>button('tool:'+i,`${itemArt(i)}<span>${tool.name}</span>`,i===selected?'nb-selected':'')).join('')}</div>
   <article class="nb-detail"><div class="nb-feature">${itemArt(w.id)}<div><small>文具 #${String(selected+1).padStart(2,'0')}　·　${w.tags.join(' / ')}</small><h3>${w.name}</h3></div></div>
   <p>${w.desc}</p><div class="nb-measures"><span>转速 ×${w.speed}</span><span>半径 ${w.radius}</span><span>尺寸 ${w.size}</span></div>
   <div class="nb-ranks">${scales.map((f,i)=>`<div class="nb-q${i+1}"><small>${roman[i]} ${grades[i]}</small><b>${Math.round(w.damage*f)}</b>伤害</div>`).join('')}</div>
   <div class="nb-legend"><b>传说特性</b>　${w.legend}</div></article></div>`;
  else if(section===1)body=`<div class="nb-items" tabindex="0">${items.map(it=>`<article class="nb-q${it.tier}">${itemIcon(it)}<div><b>${it.name}</b><small>${grades[it.tier-1]} · ${it.unique?'唯一':'最多 '+it.max+' 层'}　/　${it.tags.join(' · ')}</small>${it.good}${it.bad?`<div class="minus">${it.bad}</div>`:''}</div></article>`).join('')}</div>`;
  else body=`<div class="nb-reactions">${reactions.map(r=>{const it=items.find(i=>i.id===r.id);return `<article>${itemIcon(it)}<b>${it.name}</b><span>${r.desc}</span><small>伤害 ${r.damage}　 /　 冷却 ${r.cd} 秒</small></article>`}).join('')}</div>`;
  return panel('nb-guide',intro+body+`<footer>${back}${button('start','开始游戏','primary')}</footer>`);
}
