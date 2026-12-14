import {TAU,DT,nearLine,sweep,polygon,distance,cull} from './orbit.js';
import {inside,zone,crossed} from './geometry.js';
import {catalog,tuning} from './weapons.js';

const baseDamage=(g,w)=>Math.max(1,w.cfg.damage+g.p.damage-tuning.baseDamage);
const tierRadius=(w,r)=>r*(1+tuning.areaQuality*(w.tier-1));
function proc(g,w){
  if(w.nextProc>g.time)return false;
  w.nextProc=g.time+w.cfg.cool;return true;
}
function burst(g,w,x,y,r,ratio=w.cfg.ratio){
  zone(g,{type:'circle',x,y,r:tierRadius(w,r)},baseDamage(g,w)*w.scale*ratio,w.color);
}
export function contact(g,w,e){
  const f=w.cfg,legend=w.tier===4;
  let factor=1;
  if(w.id===2){
    w.chain=w.last===e?Math.min(f.maxChain,w.chain+1):1;w.last=e;
    factor+=(w.chain-1)*(f.chain+f.chainTier*(w.tier-1));
    if(legend&&w.chain>=f.boostHits)w.boostUntil=g.time+f.boostTime;
  }
  g.hit(e,baseDamage(g,w),'tip',w.scale,factor,w);
  if(w.copy)return;
  if(w.id===1&&legend&&proc(g,w))burst(g,w,e.x,e.y,f.quake);
  if(w.id===3&&e.hp>0){
    e.red??=[];
    e.red=e.red.filter(s=>s.end>g.time);
    e.red.push({end:g.time+f.life,damage:f.dot*w.scale});
    if(e.red.length>f.limit)e.red.shift();
    e.redTick??=g.time+f.tick;
    if(legend&&e.red.length===f.limit){
      burst(g,w,e.x,e.y,f.burst,f.detonate/f.damage);
      for(const layer of e.red)layer.end=g.time+f.life;
    }
  }
  if(w.id===4&&Math.random()<f.chance+f.chanceTier*(w.tier-1)&&proc(g,w)){
    burst(g,w,e.x,e.y,f.blast);
    if(legend)zone(g,{type:'ring',x:e.x,y:e.y,inner:tierRadius(w,f.blast),r:f.blast*2},baseDamage(g,w)*w.scale,w.color,'扩散',.18);
  }
}
// Sample moving line/triangle relative to the interpolated enemy center. The
// swing's monotonic motor phase identifies each stroke, including reversals.
export function collide(g,w,e){
  if(w.id!==8&&w.id!==9&&w.id!==10){sweep(w,e,w.size,target=>contact(g,w,target));return}
  const swing=w.id!==8;
  let last=w.hits.get(e)??-Infinity;
  for(const q of w.segments){
    const stroke=Math.floor((q.turn+Math.PI/2)/Math.PI);
    if(swing?stroke<=last:q.turn<last+TAU-1e-9)continue;
    const pt={x:e.ox+(e.x-e.ox)*q.u,y:e.oy+(e.y-e.oy)*q.u};
    let hit=false;
    if(w.id===9){
      const back=w.tier===4?w.cfg.back:0;
      hit=nearLine(pt,q.cx-(q.x-q.cx)*back,q.cy-(q.y-q.cy)*back,q.x,q.y,e.r+w.size);
    }else if(w.id===8){
      hit=inside(pt,q.vertices)||q.vertices.some((a,i)=>{const b=q.vertices[(i+1)%3];return nearLine(pt,a.x,a.y,b.x,b.y,e.r)});
    }else hit=distance(pt,q)<=e.r+w.size;
    if(hit){last=swing?stroke:q.turn;w.hits.set(e,last);contact(g,w,e);if(e.hp<=0)break}
  }
}
function properCross(a,b,c,d){
  const x=b.x-a.x,y=b.y-a.y,u=d.x-c.x,v=d.y-c.y,det=x*v-y*u;
  if(Math.abs(det)<1e-7)return false;
  const t=((c.x-a.x)*v-(c.y-a.y)*u)/det,s=((c.x-a.x)*y-(c.y-a.y)*x)/det;
  return t>0&&t<=1&&s>0&&s<=1?{x:a.x+x*t,y:a.y+y*t}:null;
}
function highlighter(g,w){
  if(g.time<w.nextProc||Math.round(g.time/DT)%3)return;
  // Test only brand-new strokes against older, non-erased segments.
  const tr=w.trail;
  for(let i=tr.length-1;i>0&&tr[i].time>g.time-3*DT-1e-9;i--){
    const a=tr[i-1],b=tr[i];if(b.erased)continue;
    for(const pen of g.pens){
      const t=pen.trail;
      for(let j=t.length-1;j>0;j--){
        const c=t[j-1],d=t[j];
        if(d.erased||d.time>b.time-(w===pen?.12:0)||Math.max(c.x,d.x)<Math.min(a.x,b.x)||Math.min(c.x,d.x)>Math.max(a.x,b.x))continue;
        const loc=properCross(a,b,c,d);
        if(loc&&proc(g,w)){burst(g,w,loc.x,loc.y,w.cfg.cross);return}
      }
    }
  }
}
function eraseShots(g,w){
  cull(g.shots,s=>{
    if(s.protected)return true;
    // A moving bullet is a point in relative coordinates during this fixed tick.
    const tr=w.segments;
    for(let i=1;i<tr.length;i++){
      const a=tr[i-1],b=tr[i];
      if(nearLine(s,a.x-s.vx*a.u*DT,a.y-s.vy*a.u*DT,b.x-s.vx*b.u*DT,b.y-s.vy*b.u*DT,w.size+13)){
        g.effect(s.x,s.y,'擦除',w.color,28);g.events.push('erase');
        if(w.tier===4&&proc(g,w))burst(g,w,s.x,s.y,w.cfg.counter);
        return false;
      }
    }
    return true;
  });
}
export function weaponStep(g){
  for(const w of g.pens){
    if(w.copy)continue;
    const f=w.cfg,legend=w.tier===4;
    if(w.id===7)eraseShots(g,w);
    if(w.id===5&&legend)highlighter(g,w);
    if(w.id===6&&crossed(w,TAU)){
      burst(g,w,w.x,w.y,f.splash);
      if(legend)burst(g,w,2*g.p.x-w.x,2*g.p.y-w.y,f.splash);
    }
    if(w.id===8||w.id===10){
      const tri=w.id===8, period=tri?TAU/f.steps:Math.PI, offset=tri?0:Math.PI/2;
      const first=Math.floor((w.prior-offset+1e-9)/period)+1,last=Math.floor((w.travel-offset+1e-9)/period);
      for(let n=first;n<=last;n++){
        // Preserve single-trigger placement. Multiple triggers need distinct poses, not copies at the end point.
        const turn=offset+n*period, u=first===last?1:(turn-w.prior)/(w.travel-w.prior);
        const q=w.segments[0],cx=q.cx+(g.p.x-q.cx)*u,cy=q.cy+(g.p.y-q.cy)*u;
        const angle=first===last?w.a:w.phase+(tri?turn:Math.sin(turn)*f.amplitude);
        for(let j=0;j<=(legend?1:0);j++){
          const a=angle+j*Math.PI,damage=baseDamage(g,w)*w.scale*f.ratio;
          if(tri){
            const r=Math.hypot(q.x-q.cx,q.y-q.cy)*(1-u)+w.r*u;
            const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
            zone(g,{type:'poly',points:polygon(x,y,tierRadius(w,f.stamp),a),x,y},damage,w.color,'',.08,true);
          }else zone(g,{type:'sector',x:cx,y:cy,r:tierRadius(w,f.fan),angle:a,half:f.half},damage,w.color,'',.12,true);
        }
      }
    }
  }
}
// Spatial buckets are rebuilt at 10Hz; a segment may be in several adjacent cells,
// but each pen/target pair has one independent cooldown. The bucket map lives on
// the game so only the cell contents are refilled, not a fresh Map every 6 ticks.
function trailIndex(g){
  let bins=g.inkBins;
  if(bins)for(const list of bins.values())list.length=0;else bins=g.inkBins=new Map();
  const cell=96;const margin=g.boss?.r||44;
  for(const w of g.pens){
    const t=w.trail,pad=w.width/2+margin;
    for(let j=1;j<t.length;j++){
      const a=t[j-1],b=t[j];if(b.erased||g.time-b.time<tuning.inkDelay)continue;
      const x0=Math.floor((Math.min(a.x,b.x)-pad)/cell),x1=Math.floor((Math.max(a.x,b.x)+pad)/cell);
      const y0=Math.floor((Math.min(a.y,b.y)-pad)/cell),y1=Math.floor((Math.max(a.y,b.y)+pad)/cell);
      for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
        const k=x+128*y;let bin=bins.get(k);if(!bin)bins.set(k,bin=[]);bin.push(w,a,b);
      }
    }
  }
  return e=>bins.get(Math.floor(e.x/cell)+128*Math.floor(e.y/cell));
}
export function stains(g){
  const checkInk=Math.round(g.time/DT)%tuning.inkStep===0&&(g.p.ink||g.items.ever||g.pens.some(w=>w.id===5));
  const bins=checkInk&&g.enemies.length?trailIndex(g):null;
  g.enemies.forEach(e=>{
    if(e.hidden)return;
    if(e.red?.length){
      if(e.redTick<=g.time+1e-8){
        g.hit(e,e.red.reduce((d,s)=>d+(s.end>=g.time-1e-8?s.damage:0),0),'ink');e.redTick+=catalog[3].tick;
      }
      e.red=e.red.filter(s=>s.end>g.time+1e-8);if(!e.red.length)e.redTick=null;
    }
    if(!bins||e.hp<=0)return;
    const bin=bins(e);if(!bin)return;
    for(let j=0;j<bin.length&&e.hp>0;j+=3){
      const w=bin[j],a=bin[j+1],b=bin[j+2];
      if(w.inkHits.get(e)>g.time+1e-8||!nearLine(e,a.x,a.y,b.x,b.y,e.r+w.width/2))continue;
      w.inkHits.set(e,g.time+tuning.inkCd);
      if(w.id===5){e.slowUntil=g.time+w.cfg.life;e.slow=w.cfg.slow+w.cfg.slowTier*(w.tier-1)}
      const bonus=g.items.ever?baseDamage(g,w)*.2:0;
      g.hit(e,g.p.ink*(w.copy?.35:1)+((w.cfg.ink||0)+bonus)*w.scale,'ink');
    }
  });
}
