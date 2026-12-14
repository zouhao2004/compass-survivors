export const TAU = Math.PI * 2, DT = 1 / 60;
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
// In-place compaction. Same order and contents as list.filter(keep) but no new
// array every tick, which keeps the fixed-step loop allocation-free at 300 foes.
export function cull(list,keep){
  let n=0;
  for(let i=0;i<list.length;i++){const v=list[i];if(keep(v))list[n++]=v}
  if(list.length!==n)list.length=n;
  return list;
}

import {catalog,tuning,scales} from './weapons.js';
export function mount(g){
  g.pens=[];const n=g.slots.length,used=[];
  g.slots.forEach(({id,tier},index)=>{
    const cfg=catalog[id],mirror=id===0&&tier===4;
    let phase=TAU*index/n;
    // Reserve the opposite side of legendary HB shafts as well.
    while(used.some(a=>(mirror?Math.abs(Math.cos(a-phase)):Math.cos(a-phase))>.9999))phase+=TAU/(2*n);
    for(let j=0;j<=(mirror?1:0);j++){
      const angle=phase+j*Math.PI;used.push(angle);
      g.pens.push({id,tier,index,cfg,ghost:!!j,phase:angle,travel:0,prior:0,boostUntil:0,
        trail:[],links:[],hits:new WeakMap(),inkHits:new WeakMap(),width:cfg.width*(1+tuning.trailQuality*(tier-1)),
        color:cfg.color,scale:scales[tier-1]*g.weaponBonus[id],inner:cfg.speed<0,nextProc:0,chain:0});
    }
  });
  if(g.items.carbon){
    const originals=g.pens.filter(w=>!w.ghost&&w.cfg.motion!=='swing');
    for(const w of originals){
      let phase=w.phase+Math.PI;
      // A third endpoint may coexist with a legendary HB mirror.
      for(let i=0;i<4*n&&used.some(a=>Math.cos(a-phase)>.9999);i++)phase+=TAU/(4*n);
      used.push(phase);
      g.pens.push({...w,phase,copy:true,ghost:true,scale:w.scale*.35,hits:new WeakMap(),inkHits:new WeakMap(),trail:[],links:[]});
    }
  }
  advancePens(g,g.p);
}
export function polygon(x,y,r,a,count=3){
  return Array.from({length:count},(_,i)=>({x:x+r*Math.cos(a+TAU*i/count),y:y+r*Math.sin(a+TAU*i/count)}));
}
function offset(o,r,a){return {x:o.x+r*Math.cos(a),y:o.y+r*Math.sin(a)}}
// Collision and drawing share exactly the same adaptive samples. Travel is monotonic
// even for reversing shafts; swing contacts use a separate half-cycle lock.
export function advancePens(g,old){
  const p=g.p;
  for(const w of g.pens){
    const f=w.cfg,nested=f.motion==='nested',swing=f.motion==='swing';
    const da=(p.angle-old.angle)*Math.abs(f.speed)*(w.boostUntil>g.time?f.boost:1);
    w.size=f.size*(p.size/tuning.baseSize)*(1+tuning.sizeQuality*(w.tier-1));
    w.prior=w.travel;w.travel+=da;w.segments=[];
    const detail=nested?Math.abs(w.tier===4?f.extraRate:f.satRate):1;
    const n=Math.max(1,Math.ceil(da*detail/(swing||w.id===8?tuning.swingSample:tuning.arcSample)),Math.ceil(distance(p,old)/8));
    for(let j=0;j<=n;j++){
      const u=j/n,t=w.prior+da*u,time=g.time-(1-u)*DT;
      const a=w.phase+(swing?Math.sin(t)*f.amplitude:Math.sign(f.speed)*t);
      const factor=(old.r+(p.r-old.r)*u)/tuning.baseRadius;
      const wave=f.motion==='wave'?1+f.amp*Math.sin(time*TAU*f.hz+w.phase):1;
      const r=Math.min(tuning.maxRadius,f.radius*factor*wave);
      const cx=old.x+(p.x-old.x)*u,cy=old.y+(p.y-old.y)*u;
      let end=offset({x:cx,y:cy},r,a);
      if(nested){
        if(j===n)w.links=[end];
        end=offset(end,f.satellite*Math.min(1.5,factor),w.phase+t*f.satRate);
        if(w.tier===4){if(j===n)w.links.push(end);end=offset(end,f.extra,w.phase+t*f.extraRate)}
      }
      const point={...end,a,u,time,cx,cy,turn:nested?t*Math.abs(f.satRate):t};
      if(w.id===8)point.vertices=polygon(end.x,end.y,w.size,a);
      if(j){const prev=w.segments[j-1];g.totals.length+=Math.hypot(point.x-prev.x,point.y-prev.y)}
      w.segments.push(point);
      if(j||!w.trail.length)w.trail.push(point);
      if(j===n){w.r=r;w.x=end.x;w.y=end.y;w.a=a;w.vertices=point.vertices}
    }
    let cut=Math.max(0,w.trail.length-tuning.traceLimit);
    while(cut<w.trail.length&&w.trail[cut].time<g.time-p.duration)cut++;
    if(cut)w.trail.splice(0,cut);
  }
}

// First contact of the relative tip/enemy motion, after the last hit + one turn.
export function sweep(pen,e,radius,onHit) {
  const points=pen.segments, radius2=(e.r+radius)**2;
  let ready=(pen.hits.get(e) ?? -Infinity)+TAU;
  for(let i=1;i<points.length && e.hp>0;i++) {
    const a=points[i-1],b=points[i];
    const start=a.turn, arc=b.turn-a.turn;
    if(start+arc+1e-9<ready)continue;
    const u=arc>0?clamp((ready-start)/arc,0,1):0;
    const dx=e.x-e.ox,dy=e.y-e.oy;
    const x=a.x-e.ox-dx*a.u,y=a.y-e.oy-dy*a.u;
    const vx=b.x-a.x-dx*(b.u-a.u),vy=b.y-a.y-dy*(b.u-a.u);
    const len=vx*vx+vy*vy, proj=x*vx+y*vy;
    const t=len?clamp(-proj/len,u,1):u;
    if((x+t*vx)**2+(y+t*vy)**2>radius2+1e-8)continue;
    const entry=len?(-proj-Math.sqrt(Math.max(0,proj*proj-len*(x*x+y*y-radius2))))/len:0;
    const hit=start+arc*clamp(entry,u,1);
    // A contact already present at t=0 must not count twice on the shared tick boundary.
    if(i===points.length-1 && arc>0 && ready>=start+arc-1e-9)continue;
    pen.hits.set(e,hit);ready=hit+TAU;onHit(e);
  }
}

export function nearLine(e,ax,ay,bx,by,r){
  const x=bx-ax,y=by-ay,t=clamp(((e.x-ax)*x+(e.y-ay)*y)/(x*x+y*y||1),0,1);
  return (e.x-ax-x*t)**2+(e.y-ay-y*t)**2<=r*r;
}
export function joint(p,t){
  return {x:(p.x+t.x)*.5+Math.sin(t.a)*28,y:(p.y+t.y)*.5-Math.cos(t.a)*28};
}
