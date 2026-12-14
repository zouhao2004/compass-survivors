import {DT,clamp} from './orbit.js';
import {stats,keys,calculate,needXP,draw} from './stats.js';
import {openShop,rewards,cash} from './shop.js';
import {initEvents} from './events.js';

export class Progression {
  get coins(){return this._coins??0}
  set coins(amount){
    const delta=cash(amount-this.coins);
    if(delta>0)this.totals.earned=cash(this.totals.earned+delta);
    if(delta<0)this.totals.spent=cash(this.totals.spent-delta);
    this._coins=cash(amount);
  }
  constructor(arena){
    this.totals={damage:0,maxHit:0,length:0,earned:0,spent:0};
    initEvents(this);this.shopRevision=0;this.stock=[null,null,null,null];this.rolls=0;
    this.arena=arena;this.time=this.wave=this.xp=this.coins=this.fragments=0;
    this.level=1;this.need=needXP(1);this.queue=[];this.history=[];this.mods=[];this.events=[];
    this.options=[];this.leechTimes=[];this.regenBank=0;this.pulseCharge=0;this.debugged=false;
    this.p={x:960,y:565,hp:100,angle:0,dash:0,cd:3,cool:0,immune:0,dx:1,dy:0};
    this.recalculate();
  }
  get pending(){return this.queue.length}
  preview(m){return calculate(stats[m.key],[...this.mods,m],this)}
  recalculate(){
    const p=this.p,previous=p.max,stretch=p.base?p.r/p.base:1;
    this.mods=this.mods.filter(m=>m.until===undefined||m.until>this.time+1e-9);
    this.dynamic=this.mods.some(m=>m.until!==undefined||m.when);
    for(const k of keys)p[k]=calculate(stats[k],this.mods,this);
    p.hp=clamp(p.hp+Math.max(0,p.max-(previous??p.max)),0,p.max);
    p.r=clamp(stretch,1,1.6)*p.base;p.omega=p.speed*(1-.25*(stretch-1)/.6);
  }
  modify(m){
    if(!Object.hasOwn(stats,m.key)||!Number.isFinite(m.value))return;
    this.mods.push(m);this.recalculate();
  }
  heal(amount){
    const p=this.p;if(!p.hp||p.hp>=p.max)return;
    const restored=Math.min(amount,p.max-p.hp);p.hp+=restored;
    this.effect(p.x,p.y-45,`+${+restored.toFixed(2)}`,'#099c76');
  }
  siphon(){
    const p=this.p;if(!p.leech||p.hp>=p.max||!p.hp)return;
    while(this.leechTimes.length&&this.time-this.leechTimes[0]>=1-1e-9)this.leechTimes.shift();
    if(this.leechTimes.length<8&&Math.random()<p.leech){this.heal(1);this.leechTimes.push(this.time)}
  }
  tickStats(){
    if(this.dynamic)this.recalculate();
    this.regenBank+=this.p.regen*DT;
    const n=Math.floor(this.regenBank+1e-9);if(n){this.heal(n);this.regenBank-=n}
  }
  gainXP(value){
    if(!Number.isFinite(value)||value<=0)return;
    this.xp+=value;
    while(this.xp+1e-8>=this.need){
      this.xp=Math.max(0,this.xp-this.need);this.level++;this.need=needXP(this.level);
      if(!this.arena)this.queue.push(this.level);
      this.events.push('level');
    }
  }
  drop(e){
    const bonus=clamp(this.p.luck/500,-.1,.4),roll=Math.random();
    const tier=e.type===4||roll<.05+bonus*.3?2:e.type===2||roll<.26+bonus?1:0;
    this.drops.push({kind:'xp',x:e.x-9,y:e.y,tier:e.elite||e.boss?2:tier},{kind:'coin',x:e.x+10,y:e.y+3,value:rewards[e.type]*(e.elite?2:1)});
  }
  collect(b,quiet=false){
    if(b.parts){
      for(const d of b.parts)this.collect(d,true);
      if(!quiet)this.events.push(b.kind==='coin'?'pickup':'xp');
      return;
    }
    if(!quiet)this.events.push(b.kind==='coin'?'pickup':'xp');
    if(b.kind==='coin'){this.coins=cash(this.coins+b.value*this.p.income);return}
    if(++this.fragments%5===0)this.heal(8);
    this.gainXP([2,5,10][b.tier??0]*this.p.study);
  }
  // Keep every payout, but collapse many distant equal drops into a single
  // collectible bundle. Near drops still fly individually, so feedback stays local.
  mergeDistantDrops(){
    const keep=[],cells=new Map();
    for(const d of this.drops){
      if(d.kind!=='coin'&&d.kind!=='xp'){keep.push(d);continue}
      const cell=(d.kind==='coin'?'c':'x'+Math.round(d.tier??0))+':'+Math.floor(d.x/176)+':'+Math.floor(d.y/176);
      const bundle=cells.get(cell);
      if(bundle){
        if(d.parts)bundle.parts.push(...d.parts);else bundle.parts.push(d);
        bundle.pulled||=d.pulled;
      }else{
        const b={kind:d.kind,tier:d.tier,x:d.x,y:d.y,pulled:!!d.pulled,parts:d.parts?[...d.parts]:[d]};
        cells.set(cell,b);keep.push(b);
      }
    }
    this.drops=keep;
  }
  settle(final){
    if(this.settledWave===this.wave||this.mode!=='play'||(this.page.boss&&!this.bossDown))return;
    this.settledWave=this.wave;
    this.enemies=[];this.shots=[];this.incoming=[];this.hazards=[];this.zones=[];this.crumbs=[];this.bolts=[];
    for(const b of this.drops)this.collect(b);this.drops=[];
    this.final=final;this.bonus=6+Math.min(8,this.wave*2);
    this.coins=cash(this.coins+this.bonus);this.emit('end');this.p.hp=this.p.max;
    if(final){this.queue=[];this.finale=0;this.events.push('pass');return}
    this.offer();
  }
  offer(){
    this.options=[];this.free=true;
    if(this.pending){
      this.options=draw(this,this.queue[0]);
      if(this.options.length){this.mode='choice';return}
      this.queue.length=0; // All stats capped in a developer session.
    }
    this.mode='break';openShop(this);
  }
  reroll(){
    if(this.mode!=='choice'||!this.free)return false;
    this.free=false;this.options=draw(this,this.queue[0]);return true;
  }
  choose(i){
    if(this.mode!=='choice'||!this.options[i])return false;
    const card=this.options[i];this.modify(card.mod);
    this.history.push({...card,level:this.queue.shift()});this.offer();return true;
  }
}
