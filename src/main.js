import {Game,DT,TAU,W,H} from './game.js';
import {cover,coverMenu} from './cover.js';
import {createAudio} from './audio.js';
import {defaults,settings,controls,guideSheet,helpSheet,pauseSheet} from './notebook.js';
import {battle} from './battle.js';
import {celebrate} from './flourish.js';
import {statSheet,choiceSheet,debugAction} from './sheets.js';
import {reportSheet} from './report.js';
import {caseSheet,caseAction} from './case.js';
import {deskSheet,bagSheet} from './desk.js';
import {transact} from './shop.js';
import {grant} from './items.js';
let caseReturn='play',bagReturn='play';
function openBag(){bagReturn=page;show('bag')}
function openCase(){caseReturn=page;show('case')}
const ui=document.querySelector('#ui'),keys=new Set();
let g=null,page='menu',hold=false,dash=false,acc=0,last=null,actions=null,dirty=true;
const data={...defaults,best:0,arenaBest:0,cleared:false};
try{Object.assign(data,JSON.parse(localStorage.getItem('compass-v1')))}catch{}
for(const [key,value] of Object.entries(defaults)){
  if(typeof data[key]!==typeof value)data[key]=value;
  if(typeof value==='number')data[key]=Math.min(100,Math.max(0,data[key]));
}
function save(){try{localStorage.setItem('compass-v1',JSON.stringify(data))}catch{}}
function resize(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/W,innerHeight/H))}
resize();window.addEventListener('resize',resize);
const audio=createAudio(data);
const unlock=()=>audio.unlock(),sound=id=>audio.sound(id);
let section=0,selected=0;
function clear(){keys.clear();hold=dash=false;acc=0}
function show(next){
  clear();page=next;dirty=true;let html='';
  // A resumed tab may not have produced an animation frame while paused.
  if(next==='play')last=null;
  if(page==='menu'){g=null;html=coverMenu(data)}
  if(page==='guide')html=guideSheet(section,selected);
  if(page==='play')html=controls;
  if(page==='settings')html=settings(data,!!g);
  if(page==='help')html=helpSheet();
  if(page==='pause')html=pauseSheet(g,data);
  if(page==='stats'||page==='dev')html=statSheet(g,page==='dev');
  if(page==='choice')html=choiceSheet(g);
  if(page==='case')html=caseSheet(g,caseReturn==='dev');
  if(page==='break')html=deskSheet(g);
  if(page==='bag')html=bagSheet(g,bagReturn==='dev');
  if(page==='won'||page==='lost'){
    const record=g.arena?'arenaBest':'best';
    if(!g.debugged){data[record]=Math.max(g.kills,data[record]);data.cleared||=page==='won';save()}
    html=reportSheet(g,data[record]);sound(page==='won'?'win':'loss');
  }
  ui.innerHTML=html;actions=ui.querySelector('.play-actions');
  if(page==='break')for(const button of ui.querySelectorAll('[data-id^="shop:"]'))button.dataset.revision=g.shopRevision;
  if(page==='case'&&caseReturn!=='dev'){
    for(const b of ui.querySelectorAll('[data-id^="case:"]')){b.disabled=true;if(b.dataset.id.includes('unlock:')&&!b.textContent.includes('已激活'))b.textContent='道具解锁'}
    for(const footer of ui.querySelectorAll('.wc-slot footer'))footer.hidden=true;
  }
}
function start(arena){g=new Game(arena);show('play');last=null}
ui.oninput=e=>{
  const slider=e.target,k=slider.dataset.pref;
  if(!['soundVolume','musicVolume','fx'].includes(k))return;
  data[k]=slider.valueAsNumber;slider.style.setProperty('--amount',data[k]+'%');
  slider.nextElementSibling.textContent=data[k]+'%';unlock();audio.sync();save();
};
ui.onchange=e=>{if(e.target.dataset.pref==='soundVolume')sound('xp')};
ui.onclick=e=>{
  const id=e.target.closest('button')?.dataset.id;if(!id)return;
  if(['sound','shake','music','numbers'].includes(id)){data[id]=!data[id];save();audio.sync();show(page)}
  else if(id==='defaults'){Object.assign(data,defaults);save();audio.sync();show(page)}
  else if(id==='guide'){section=selected=0;show('guide')}
  else if(id.startsWith('book:')){section=Number(id.slice(5));show('guide')}
  else if(id.startsWith('tool:')){selected=Number(id.slice(5));show('guide')}
  else if(id==='start'||id==='arena')start(id==='arena');
  else if(id==='resume')show('play');
  else if(id==='openCase')openCase();
  else if(id==='closeCase')show(caseReturn);
  else if(page==='case'){caseAction(g,id,caseReturn==='dev');show('case')}
  else if(id==='bag')openBag();
  else if(page==='dev'){debugAction(g,id);show(id.startsWith('visit:')||g.bossDown?g.mode:g.mode==='play'?'dev':g.mode)}
  else if(id==='refresh'){if(g.reroll()){show(g.mode);sound('refresh')}}
  else if(id==='closeBag')show(bagReturn);
  else if(id.startsWith('give:')&&page==='bag'&&bagReturn==='dev'){
    const top=ui.querySelector('.ds-bag-scroll').scrollTop;
    if(grant(g,id.slice(5)))g.debugged=true;
    show('bag');ui.querySelector('.ds-bag-scroll').scrollTop=top;
  }
  else if(id.startsWith('shop:')&&page==='break'){
    const [,op,slot]=id.split(':');
    const success=transact(g,op,Number(slot),+e.target.closest('button').dataset.revision);
    show(g.mode);
    if(success&&op==='roll')sound('refresh');
    if(success&&['buy','sell','merge'].includes(op)){
      unlock();sound('purchase');
      const stamp=document.createElement('div');stamp.className='stamp';stamp.innerHTML=`<b>✓ ${{buy:'已购入',sell:'已出售',merge:'合成成功'}[op]}</b>`;
      stamp.onanimationend=()=>stamp.remove();ui.append(stamp);return;
    }
  }
  else if(id.startsWith('pick')){
    if(!g.choose(+id[4]))return;
    show(g.mode);
    const stamp=document.createElement('div');stamp.className='stamp';stamp.innerHTML='<b>✓ 已收录</b>';
    stamp.onanimationend=()=>stamp.remove();ui.append(stamp);
  }
  else if(id==='next'){g.next();show('play')}
  else show(id);
  unlock();sound('click');
};
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&['settings','guide','help'].includes(page)){e.preventDefault();return show(g?'pause':'menu')}
  if(!g||e.repeat||g.finale!==null)return;
  if(page==='bag'&&['KeyI','Escape','F2'].includes(e.code)){e.preventDefault();return show(bagReturn)}
  if(e.code==='KeyI'&&['play','stats','dev','break','pause'].includes(page)){e.preventDefault();return openBag()}
  if(page==='case'&&['KeyB','Escape','F2'].includes(e.code)){e.preventDefault();return show(caseReturn)}
  if(e.code==='KeyB'&&['play','break','dev','pause'].includes(page)){e.preventDefault();return openCase()}
  if(!['play','stats','pause','dev'].includes(page))return;
  const k=e.code;if(['F2','Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
  if(e.repeat)return;unlock();
  if(k==='F2')return show(page==='dev'?'play':'dev');
  if(k==='Escape')return show(page==='play'?'pause':'play');
  if(k==='Tab'&&page!=='pause')return show(page==='stats'?'play':'stats');
  if(page==='play'){keys.add(k);if(k==='Space')dash=true}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('pointerdown',e=>{if(page==='play'&&e.button===0&&!e.target.closest?.('button')&&g.finale===null){hold=true;unlock()}});
window.addEventListener('pointerup',e=>{if(e.button===0)hold=false});window.addEventListener('pointercancel',()=>hold=false);
function blur(){clear();if(page==='play'&&g.finale===null)show('pause')}
window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{audio.mute(document.hidden);if(document.hidden)blur()});
const down=(a,b)=>Number(keys.has(a)||keys.has(b));
function frame(now){
  const delta=last===null?DT:Math.max(0,Math.min(.25,(now-last)/1000));last=now;
  if(page==='play'){
    acc+=delta;
    while(acc+1e-10>=DT){
      acc-=DT;g.step({x:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),y:down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),dash,hold});dash=false;
      if(g.mode!=='play'){show(g.mode);break}
    }
    if(g.events.includes('clear')&&g.finale===null)celebrate(data.fx/100);
    for(const id of new Set(g.events))sound(id);g.events.length=0;
  }
  audio.tick(page,g);
  if(actions){actions.hidden=g.finale!==null;actions.classList.toggle('dim',g.p.y>875&&g.p.x>1470)}
  if(page==='play'||page==='menu'||dirty){
    if(!g)cover(now/1000);
    else if(['play','pause','settings','stats','dev'].includes(page))battle(g,data.shake&&page==='play',data.fx/100,data.numbers);
    dirty=false;
  }
  requestAnimationFrame(frame);
}
const params=new URLSearchParams(location.search);
if(params.has('arena'))start(true);else if(params.has('waves'))start(false);else show('menu');
requestAnimationFrame(frame);
