import {TAU,clamp,distance,nearLine,cull} from './orbit.js';
import {inside} from './geometry.js';

export function danger(g,shape,delay,life,damage,label=''){
  const z={...shape,start:g.time,fire:g.time+delay,end:g.time+delay+life,damage,label,next:g.time+delay};
  g.hazards.push(z);return z;
}
export function shoot(g,e,angle,speed,kind='cross',damage=10,curve=0){
  if(g.shots.length>=340)return;
  g.shots.push({x:e.x,y:e.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:5,kind,damage,curve});
}
export function burst(g,e,count,angle,speed,kind,damage,curve=0){
  for(let i=0;i<count;i++)shoot(g,e,angle+TAU*i/count,speed,kind,damage,curve);
  g.events.push('shot');
}
export function covers(z,p){
  if(z.type==='poly')return inside(p,z.points);
  if(z.type==='line'||z.type==='lead')return nearLine(p,z.x,z.y,z.bx,z.by,z.r);
  if(z.type==='choice')return p.x>=z.x&&p.x<z.x+z.w&&p.y>=z.y&&p.y<z.y+z.h;
  return distance(z,p)<=z.r;
}
function block(z,p){
  const dx=z.bx-z.x,dy=z.by-z.y;
  const t=clamp(((p.x-z.x)*dx+(p.y-z.y)*dy)/(dx*dx+dy*dy||1),0,1);
  const x=z.x+dx*t,y=z.y+dy*t,d=Math.hypot(p.x-x,p.y-y);
  if(d>=z.r+17)return;
  const a=d?Math.atan2(p.y-y,p.x-x):Math.atan2(dy,dx)+Math.PI/2;
  p.x=clamp(x+(z.r+17)*Math.cos(a),25,1895);p.y=clamp(y+(z.r+17)*Math.sin(a),135,1055);
}
export function barriers(g){for(const z of g.hazards)if(z.type==='lead'&&g.time>=z.fire&&g.time<z.end)block(z,g.p)}
export function resolveDanger(g){
  cull(g.hazards,z=>{
    if(g.time>=z.end)return false;
    if(z.safe||!z.damage||g.time+1e-8<z.next)return true;
    if(covers(z,g.p))g.hurt(z.damage);
    z.next=z.repeat?g.time+z.repeat:Infinity;
    return true;
  });
}
