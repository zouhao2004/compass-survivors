import {DT,TAU,advancePens,mount,clamp,distance,nearLine,joint,cull} from './orbit.js';
import {collide,weaponStep,stains} from './attacks.js';
import {triggerReactions,resolveZones} from './geometry.js';
import {tuning} from './weapons.js';
import {gear,tickEffects} from './events.js';
import {enemy,moveEnemies,erase} from './enemies.js';
export {DT,TAU};
import {beginPage,director,durations,splitInk} from './waves.js';
import {updateBoss,paperHit} from './bosses.js';
import {barriers,resolveDanger} from './hazards.js';
export {durations};
export const W=1920,H=1080;
import {Progression} from './progression.js';
import {armorFactor,damageOf} from './stats.js';
const rnd=n=>Math.random()*n;
export class Game extends Progression {
  constructor(arena=true){
    super(arena);
    this.slots=[{id:0,tier:1}];this.unlocked=new Set();
    this.kills=this.combo=this.bestCombo=0;this.start();
  }
  start(){
    this.mode='play';this.rolls=0;this.left=this.arena?Infinity:durations[this.wave];
    this.spawn=1;this.lastKill=-10;this.shake=0;
    this.enemies=[];this.drops=[];this.fx=[];this.pens=[];this.shots=[];this.particles=[];this.ghosts=[];this.deaths=[];
    beginPage(this);
    this.zones=[];this.cooldowns={};this.rebuild();this.emit('start');
  }
  rebuild(){gear(this);mount(this)}
  add(a=rnd(TAU),r=0,type=0){
    let x,y;const p=this.p;
    if(r){x=p.x+Math.cos(a)*r;y=p.y+Math.sin(a)*r}
    else for(let i=0;i<10;i++){
      const side=Math.floor(rnd(4));x=side<2?rnd(W):side===2?-20:W+20;
      y=side<2?side===0?80:H+20:120+rnd(920);
      if(Math.hypot(x-p.x,y-p.y)>450)break;
    }
    const e=enemy(type,x,y);this.enemies.push(e);return e;
  }
  move(input){
    const p=this.p,old={x:p.x,y:p.y,r:p.r,angle:p.angle};
    p.cool=Math.max(0,p.cool-DT);p.immune=Math.max(0,p.immune-DT);
    const x=input.x||0,y=input.y||0,len=Math.hypot(x,y);
    if(len&&!p.dash){p.dx=x/len;p.dy=y/len}
    if(input.dash&&p.cool<1e-8){p.dash=9;p.cool=p.cd;this.events.push('dash');this.emit('dash')}
    const v=p.dash?150/9:len?p.move*DT:0;
    p.x=clamp(p.x+p.dx*v,25,W-25);p.y=clamp(p.y+p.dy*v,135,H-25);
    updateBoss(this);barriers(this);
    const goal=p.base*(input.hold?1.6:1);
    p.r+=clamp(goal-p.r,-175*DT,126*DT);
    if(Math.abs(goal-p.r)<1e-8)p.r=goal;
    p.omega=p.speed*(1-.25*(p.r/p.base-1)/.6);
    p.angle+=p.omega*DT;advancePens(this,old);
    const turns=Math.floor((p.angle+1e-9)/TAU)-Math.floor((old.angle+1e-9)/TAU);
    if(turns)this.events.push('turn');
    for(let i=0;i<turns;i++)this.emit('turn');
    if(p.dash)for(const pen of this.pens)this.ghosts.push({id:pen.id,x:pen.x,y:pen.y,a:pen.a,life:.24});
  }
  effect(x,y,text,color,ring=0,crit=false){
    if(this.fx.length<160)this.fx.push({x,y,text,color,ring,crit,life:.54});
  }
  debris(e,count,dead){
    const ink=e.type===2||e.type===5||e.type===8,rubber=e.type===4||e.type===12||e.type===13;
    if(dead&&!e.boss){
      this.deaths.push({born:this.time,type:e.type,r:e.r,x:e.x,y:e.y,side:e.side,phase:e.phase,flash:0,hp:1,max:1});
      if(this.deaths.length>22)this.deaths.shift();
    }
    for(let i=0;i<count&&this.particles.length<400;i++){
      const a=rnd(TAU),v=55+rnd(dead?235:110);
      this.particles.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.23+rnd(.23),
        size:dead?3+rnd(6):2+rnd(2),ink,rubber,paper:dead&&!ink&&!rubber&&i%2===0,color:ink?'#643fa2':dead?['#233c61','#fd674f','#654387','#df383c','#32a8b2'][e.type%5]:i%2?'#494e55':'#eeaf55'});
    }
  }
  hit(e,d,kind='tip',weapon=1,condition=1,pen=null){
    if(e.hp<=0||e.hidden||d<=0||this.bossDown||this.mode==='lost')return;
    const crit=kind==='tip'&&Math.random()<this.p.crit+(pen?.cfg.crit||0);
    d=damageOf(this.p,d,crit,weapon,condition);
    // Stop overkill at phase gates until the next skill actually begins.
    const gate=!e.boss?0:e.type===15?e.max*(3-e.stage)/3:e.stage===1?e.max/2:0;
    if(e.hp<=gate)return;
    if(e.boss&&kind!=='test')d=paperHit(e,d);
    d=Math.min(d,e.hp-gate);if(d<=0)return;
    this.totals.damage+=d;this.totals.maxHit=Math.max(this.totals.maxHit,d);
    e.hp-=d;e.flash=.14;this.siphon();
    const force=(kind==='brace'?95:kind==='ink'?0:215)*this.p.knock*(pen?pen.cfg.force*(1+tuning.qualityForce*(pen.tier-1)):1);
    const a=Math.atan2(e.y-this.p.y,e.x-this.p.x);
    e.kx+=Math.cos(a)*force;e.ky+=Math.sin(a)*force;
    this.effect(e.x,e.y-e.r,crit?`暴击 ${d}`:d,crit?'#e04526':kind==='brace'?'#597580':'#202d49',0,crit);
    this.events.push(crit?'crit':kind==='brace'?'brace':e.type===2||e.type===5?'ink':e.type===4?'rubber':'tip');
    this.debris(e,e.hp<=0?14:4,e.hp<=0);
    this.shake=Math.max(this.shake,crit?5:e.hp<=0?3:1.2);
    const payload={enemy:e,source:pen?.copy?'copy':kind,damage:d,slot:pen?.index};
    this.emit('hit',payload);if(crit)this.emit('crit',payload);
    if(e.hp>0)return;
    this.emit('kill',payload);
    this.kills++;this.combo=this.time-this.lastKill<=2?this.combo+1:1;this.lastKill=this.time;
    this.bestCombo=Math.max(this.combo,this.bestCombo);
    this.drop(e);this.events.push('kill');this.effect(e.x,e.y,'','#ed8946',46);
    if(e.boss){this.bossDown=true;this.shake=9;this.events.push('clear')}
    if(e.type===2)splitInk(this,e);
  }
  hurt(d){
    const p=this.p;if(this.bossDown||p.immune>1e-8||p.dash||p.hp<=0)return;
    if(p.dodge>0&&Math.random()<p.dodge){
      p.immune=.32;this.effect(p.x,p.y-35,'闪避','#168868');return;
    }
    d=+(d*armorFactor(p.armor)).toFixed(2);
    const blocked=Math.min(this.shield,d);this.shield=+(this.shield-blocked).toFixed(2);d=+(d-blocked).toFixed(2);
    p.immune=.65;
    if(!d){this.effect(p.x,p.y-22,'格挡','#0086ac',55);return}
    p.hp=Math.max(0,+(p.hp-d).toFixed(2));this.shake=6;this.events.push('hurt');
    this.effect(p.x,p.y-16,`−${d}`,'#db3730',63,true);
    this.emit('hurt',{damage:d});if(!p.hp)this.emit('lethal');
    if(!p.hp)this.mode='lost';
  }
  combat(){
    const p=this.p,es=this.enemies,n=es.length;
    for(const e of es)if(e.type===4)erase(e,this.pens);
    weaponStep(this);this.geometryStep();
    for(let i=0;i<n;i++){
      const e=es[i];if(e.hp<=0||e.hidden)continue;
      const d=distance(e,p);
      for(const pen of this.pens){
        if(d>pen.r+pen.size+e.r+60+(pen.id===11?105:0))continue;
        collide(this,pen,e);
        if(e.hp<=0)break;
        if(e.brace<=0&&pen.id!==9&&d<pen.r*.98){
          const endpoint=pen.links[0]||pen;
          const k=joint(p,{x:endpoint.x,y:endpoint.y,a:pen.a});
          const ax=k.x+(endpoint.x-k.x)*.56,ay=k.y+(endpoint.y-k.y)*.56;
          if(nearLine(e,p.x,p.y,k.x,k.y,e.r+7)||nearLine(e,k.x,k.y,ax,ay,e.r+7)){
            this.hit(e,6,'brace');e.brace=.4;
          }
        }
      }
      if(e.hp>0&&d<e.r+17&&!p.dash&&p.immune<1e-8){
        this.hurt(e.damage);const a=Math.atan2(e.y-p.y,e.x-p.x);
        e.kx+=Math.cos(a)*820;e.ky+=Math.sin(a)*820;
      }
    }
    resolveZones(this);
    cull(this.enemies,e=>e.hp>0);
    cull(this.shots,s=>{
      s.x+=s.vx*DT;s.y+=s.vy*DT;s.life-=DT;
      if(s.curve){const a=s.curve*DT,cos=Math.cos(a),sin=Math.sin(a),vx=s.vx;s.vx=vx*cos-s.vy*sin;s.vy=vx*sin+s.vy*cos}
      if(distance(p,s)<29){this.hurt(s.damage??10);return false}
      return s.life>0&&s.x>-20&&s.x<W+20&&s.y>100&&s.y<H+20;
    });
  }
  geometryStep(){
    const p=this.p;
    this.pulseCharge+=DT/(4*(1-p.cdr));
    if(this.pulseCharge>=1-1e-9){
      this.pulseCharge=Math.max(0,this.pulseCharge-1);
      const r=p.r+60;
      this.pulse={x:p.x,y:p.y,r,time:this.time};
      this.enemies.forEach(e=>{
        const dx=Math.abs(e.x-p.x),dy=Math.abs(e.y-p.y);
        if(dy<=r*.866026&&dx+dy/Math.sqrt(3)<=r)this.hit(e,12,'geometry',p.geometry);
      });
    }
    stains(this);triggerReactions(this);
  }
  next(){
    if(this.mode!=='break'||this.wave>=durations.length-1)return;
    this.wave++;const p=this.p;
    p.hp=p.max;p.x=960;p.y=565;p.cool=p.dash=p.immune=0;
    this.pulse=null;this.pulseCharge=0;this.start();
  }
  step(input={}){
    if(this.mode!=='play')return;
    if(this.finale!==null){
      this.finale+=DT;if(this.finale>=3.2-1e-9)this.mode='won';return;
    }
    this.time+=DT;this.left=Math.max(0,this.left-DT);this.shake=Math.max(0,this.shake-32*DT);
    if(this.left<1e-8){
      this.left=0;
      if(!this.page.boss){this.settle(false);return}
      if(!this.overtime){this.overtime=true;this.events.push('boss')}
    }
    cull(this.fx,f=>(f.life-=DT)>0);cull(this.ghosts,f=>(f.life-=DT)>0);
    while(this.deaths.length&&this.time-this.deaths[0].born>=.24)this.deaths.shift();
    cull(this.particles,f=>{f.x+=f.vx*DT;f.y+=f.vy*DT;f.vx*=.94;f.vy*=.94;return (f.life-=DT)>0});
    this.moving=!!(input.x||input.y||this.p.dash||input.dash);
    this.tickStats();this.move(input);director(this);
    moveEnemies(this);tickEffects(this);this.combat();resolveDanger(this);
    const p=this.p;if(p.dash)p.dash--;
    if(this.mode==='lost')return;
    if(this.bossDown){this.settle(this.wave===durations.length-1);return}
    cull(this.drops,b=>{
      const d=distance(p,b);if(d<17){this.collect(b);return false}
      if(d<=p.pickup)b.pulled=true;
      if(b.pulled){const s=Math.min(1,690*DT/d);b.x+=(p.x-b.x)*s;b.y+=(p.y-b.y)*s}
      return true;
    });
    if(this.drops.length>260)this.mergeDistantDrops();
  }
}
