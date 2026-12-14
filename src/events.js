import {distance,TAU,nearLine,cull} from './orbit.js';
import {zone} from './geometry.js';

// Only a primary contact may start a chain. Secondary hits can kill, grant loot,
// and advance kill counters but cannot recursively start new contact procs.
export function initEvents(g){
  g.items=Object.create(null);g.counters={};g.procs={};g.depth=0;g.shield=0;
  g.bolts=[];g.crumbs=[];g.moving=false;g.nextMagnet=0;g.revived=false;
  g.emit=(type,payload={})=>{
    if(g.depth>=4)return;
    const event={type,source:type,depth:g.depth,...payload};
    g.depth++;try{dispatch(g,event)}finally{g.depth--}
  };
}
function ready(g,id,seconds){
  if(g.procs[id]>g.time+1e-8)return false;
  g.procs[id]=g.time+seconds;return true;
}
function setMod(g,owner,key,value,op='flat',until){
  const m=g.mods.find(m=>m.dynamicOwner===owner);
  if(m)Object.assign(m,{value,until});else g.mods.push({dynamicOwner:owner,key,op,value,until});
  g.recalculate();
}
export function gear(g){
  const counts=Array(12).fill(0);for(const slot of g.slots)counts[slot.id]++;
  g.weaponBonus=counts.map(n=>(1+(g.items.last?(6-g.slots.length)*.25:0))*(1+(g.items.focus?Math.max(0,n-1)*.12:0)));
  if(g.items.collector)setMod(g,'collector','power',counts.filter(Boolean).length*.08);
}
function chain(g,origin){
  const visited=new Set([origin]);let from=origin;
  for(let i=0;i<4;i++){
    let best=null,d=235;
    for(const e of g.enemies){if(e.hp<=0||e.hidden||visited.has(e))continue;const len=distance(e,from);if(len<d){d=len;best=e}}
    if(!best)break;
    visited.add(best);g.bolts.push({x:from.x,y:from.y,bx:best.x,by:best.y,end:g.time+.17});
    g.hit(best,14-i*2,'lightning');from=best;
  }
}
function dispatch(g,ev){
  const it=g.items,p=g.p,c=g.counters,e=ev.enemy;
  switch(ev.type){
    case 'hit':
      if(ev.source!=='tip'||ev.depth)return;
      if(it.tape&&e.hp>0&&Math.random()<.18)e.stuckUntil=g.time+.65;
      if(it.static&&Math.random()<.22&&ready(g,'static',.18))chain(g,e);
      break;
    case 'crit':
      if(!ev.depth&&ev.source==='tip'&&it.bomb&&Math.random()<.4&&ready(g,'bomb',.2)){
        zone(g,{type:'circle',x:e.x,y:e.y,r:100,source:'inkBomb'},24,'#9e41ac','墨爆',.06);
      }break;
    case 'kill':
      if(it.sharp&&++c.sharp%50===0)g.modify({key:'damage',op:'flat',value:it.sharp});
      if(it.crumb&&ev.source!=='crumb'&&g.crumbs.length<5&&Math.random()<.23&&ready(g,'crumb',.3)){
        const a=Math.atan2(e.y-p.y,e.x-p.x);
        g.crumbs.push({angle:a,x:p.x+96*Math.cos(a),y:p.y+96*Math.sin(a),end:g.time+4,hits:new WeakMap()});
      }break;
    case 'hurt':
      if(it.mistake){c.mistake=Math.min(100,(c.mistake||0)+1);setMod(g,'mistake','power',c.mistake*.005)}
      if(it.patch&&p.hp>0&&p.hp<p.max*.3&&ready(g,'patch',12))g.heal(18);
      break;
    case 'lethal':
      if(it.revive&&!g.revived){g.revived=true;p.hp=p.max*.5;p.immune=2;g.effect(p.x,p.y-45,'原地复活','#137e74',130,true)}break;
    case 'turn':
      if(it.ocd){c.ocd=(c.ocd||0)+1;if(c.ocd%5===0&&ready(g,'ocd',.5))g.heal(1)}
      if(it.pi){c.pi=(c.pi||0)+1;if(c.pi%3===0)zone(g,{type:'circle',x:p.x,y:p.y,r:p.r+72,source:'pi'},18,'#008a83','π',.09,true)}
      break;
    case 'dash':
      if(it.wind)setMod(g,'wind','speed',.6,'percent',g.time+2);
      if(it.plane){const x=p.x,y=p.y,a=Math.atan2(p.dy,p.dx);
        const points=[0,2.25,-2.25].map(b=>({x:x+135*Math.cos(a+b),y:y+135*Math.sin(a+b)}));
        zone(g,{type:'poly',x,y,points,source:'plane'},32,'#116ac4','折纸',.25,true);
      }break;
    case 'start':
      g.crumbs=[];g.bolts=[];g.shield=it.paper?p.max*.2:0;
      if(it.sleep){const spare=Math.max(0,18-(p.max-p.hp));g.heal(18);g.shield+=spare}break;
    case 'end':
      if(it.bank)g.coins+=Math.min(8,Math.floor(g.coins*.15));break;
    case 'buy':
      if(it.bell&&ev.offer.id!=='bell'){
        c.bell=(c.bell||0)+1;if(c.bell%3===0){g.gainXP(12);g.coins+=3}
      }break;
    case 'merge':
      if(it.recycle)g.coins+=2;
      if(it.clip){c.clip=Math.min(8,(c.clip||0)+1);setMod(g,'clip','armor',c.clip*2)}break;
  }
}
export function tickEffects(g){
  cull(g.bolts,b=>b.end>g.time);
  cull(g.crumbs,t=>t.end>g.time);
  for(const t of g.crumbs){
    const x=t.x,y=t.y;t.angle-=TAU*1.65/60;t.x=g.p.x+96*Math.cos(t.angle);t.y=g.p.y+96*Math.sin(t.angle);
    for(const e of g.enemies){
      if(e.hp>0&&!(t.hits.get(e)>g.time)&&nearLine(e,x,y,t.x,t.y,12+e.r)){
        t.hits.set(e,g.time+.45);g.hit(e,9,'crumb');
      }
    }
    cull(g.shots,s=>s.protected||!nearLine(s,x,y,t.x,t.y,22));
  }
  if(g.items.magnet&&g.time>=g.nextMagnet){g.nextMagnet=g.time+5;for(const d of g.drops)d.pulled=true}
}
