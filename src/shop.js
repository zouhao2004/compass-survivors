import {catalog,scales,merge,priceFor} from './weapons.js';
import {items,available,grant} from './items.js';

export const rewards=[1,2,3,3,4,.5,2,1,3,3,3,2,1,23,39,60];
export const cash=v=>Math.round(v*100)/100;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const prices=[8,10,9,9,11,11,12,10,12,11,12,13];
export const cost=(g,o)=>priceFor(g,o.price);
export const refreshCost=g=>2+g.rolls*2;
export function sellPrice(g,i){
  const cents=Math.round((g.slots[i]?.paid??0)*100);
  return Math.floor(cents*(g.items.recycle?60:40)/100)/100;
}
export function weaponOffer(id,tier=1){
  const w=catalog[id];
  return {kind:'weapon',id,tier,name:w.name,icon:id,good:`伤害 ${Math.round(w.damage*scales[tier-1])} · ${w.desc}`,bad:'',
    desc:`基础半径 ${w.radius}，相对转速 ×${w.speed}。传说：${w.legend}`,tags:w.tags,
    price:Math.round(prices[id]*[1,1.65,2.7,4.5][tier-1]),locked:false};
}
export const itemOffer=it=>({...it,kind:'item',locked:false});
const compatible=(a,b)=>a.id===b.id&&a.tier===b.tier&&a.tier<4;
function plan(g,o){
  const same=g.slots.findIndex(s=>compatible(s,o));
  const pair=g.slots.findIndex((s,i)=>g.slots.some((b,j)=>i!==j&&compatible(s,b)));
  return {same,pair,full:g.slots.length>=6};
}
export function status(g,o){
  if(!o)return {ok:false,reason:'已售出',merge:false};
  const {full,same,pair}=plan(g,o);let reason='';
  if(o.kind==='item'){
    if(!available(g,o))reason='已达上限';
  }else if(full&&same<0&&pair<0)reason='请先出售或整理武器';
  if(!reason&&cash(g.coins)<cost(g,o))reason='零花钱不足';
  return {ok:!reason,reason,merge:o.kind==='weapon'&&(same>=0||full&&pair>=0)};
}
function drawStock(g){
  const slots=g.stock.map(o=>o?.locked?o:null);
  const used=new Set(slots.filter(o=>o?.kind==='item').map(o=>o.id));
  const luck=Math.min(.16,Math.max(-.05,g.p.luck*.0015));
  const factor=[.92,1.55,2.05,2.7,2.3,3.3,3.7,4,4.7,3.4,5,5.6,6.1,6.8][g.wave]??7;
  for(let i=0;i<4;i++){
    if(slots[i])continue;
    const pool=items.filter(it=>available(g,it)&&!used.has(it.id));
    const count=slots.filter(o=>o?.kind==='weapon').length;
    let o;
    if(!pool.length||count===0||count===1&&slots.filter(Boolean).length>=2&&Math.random()<.68){
      const roll=Math.random(),tier=roll<.02+g.wave*.005?3:roll<.12+luck+g.wave*.025?2:1;
      const favored=g.slots.filter(s=>s.tier<4);
      if(favored.length&&Math.random()<.32){const s=pick(favored);o=weaponOffer(s.id,s.tier)}
      else o=weaponOffer(pick(catalog).id,tier);
    }else{
      const weights=pool.map(it=>[1,.86+luck,.57+luck,.29+luck][it.tier-1]);
      let n=Math.random()*weights.reduce((a,b)=>a+b,0);
      const it=pool[weights.findIndex(v=>(n-=v)<0)]||pool[0];o=itemOffer(it);used.add(it.id);
    }
    o.price=Math.round(o.price*factor);slots[i]=o;
  }
  g.stock=slots;
}
export function openShop(g){
  if(g.shopWave===g.wave)return;
  g.shopWave=g.wave;g.shopRevision++;g.rolls=0;g.stock??=[null,null,null,null];
  drawStock(g);g.shopMessage='锁定跨波保留，售空后刷新才补货。';
}
export function transact(g,action,index,version=g.shopRevision){
  if(g.mode!=='break'||version!==g.shopRevision||g.busy)return false;
  const fail=msg=>{g.shopMessage=msg;return false};
  const o=g.stock[index],s=g.slots[index];
  g.busy=true;
  try{
    if(action==='buy'){
      const valid=status(g,o);if(!valid.ok)return fail(valid.reason);
      const paid=cost(g,o);
      if(o.kind==='item'){
        if(!grant(g,o.id))return fail('已达持有上限');
      }else{
        const {full,same,pair}=plan(g,o);
        if(full&&same>=0){
          const slot=g.slots[same];slot.tier++;slot.paid=cash((slot.paid||0)+paid);g.rebuild();g.emit('merge',{slot});
        }else{
          if(full&&!merge(g,pair))return fail('请先出售或整理武器');
          g.slots.push({id:o.id,tier:o.tier,paid});g.rebuild();
        }
      }
      g.coins=cash(g.coins-paid);g.stock[index]=null;
      g.emit('buy',{offer:o,paid});g.shopMessage=`购入${o.name}，实付 ${paid} 元。`;
      if(g.pending)g.offer();
    }else if(action==='lock'){
      if(!o)return fail('空位不可锁定');o.locked=!o.locked;g.shopMessage=o.locked?'已锁定，刷新和换波都将保留。':'已解除锁定。';
    }else if(action==='roll'){
      const fee=refreshCost(g);
      if(g.stock.every(o=>o?.locked))return fail('商品已全部锁定，请先解除锁定。');
      if(g.coins<fee)return fail('零花钱不足');
      g.coins=cash(g.coins-fee);g.rolls++;drawStock(g);g.shopMessage=`已刷新，花费 ${fee} 元。`;
    }else if(action==='merge'){
      if(!merge(g,index))return fail('需要两件同种同级文具');g.shopMessage='合成成功，已腾出一个槽位。';
    }else if(action==='sell'){
      if(!s||g.slots.length<=1)return fail('至少保留一件文具');
      const amount=sellPrice(g,index);g.slots.splice(index,1);g.rebuild();g.coins=cash(g.coins+amount);g.shopMessage=`出售${catalog[s.id].name}，返还 ${amount} 元。`;
    }else return false;
    g.shopRevision++;return true;
  }finally{g.busy=false}
}
