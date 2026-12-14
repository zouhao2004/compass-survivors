import {c,at,ink,dot,oval,box,path,paper,gold,blue} from './art.js';
import {TAU} from './orbit.js';
const palette=['#ffbb39','#76c8ed','#b78ada','#3dc4ac','#f78569','#ffffed'];
function star(s,fill){path([0,-s,s*.22,-s*.25,s*.86,0,s*.22,s*.23,0,s,-s*.22,s*.23,-s*.86,0,-s*.22,-s*.23],1.7,ink,fill)}
export function motionInk(g,fx){
  if(!fx)return;
  c.save();
  for(const w of g.pens){
    if(w.ghost||w.id===9)continue;
    const tr=w.trail,tail=tr.length-1;
    if(tail<4)continue;
    const speed=Math.hypot(w.x-w.segments[0].x,w.y-w.segments[0].y);
    if(speed<15)continue;
    const strength=Math.min(1,(speed-13)/19)*fx;
    let next=.014;
    for(let j=tail-1;j>0;j--){
      const t=tr[j],age=g.time-t.time;if(age>.12)break;
      if(t.erased||age<next)continue;
      c.globalAlpha=strength*(1-age/.12)*.31;
      const a=Math.atan2(t.y-tr[j-1].y,t.x-tr[j-1].x);
      at(t.x,t.y,a,1,()=>{oval(-5,0,10+w.size*.45,Math.max(3,w.size*.45),w.color);path([-25,-6,-7,-5],2.5,w.color)});
      next+=.024;
    }
  }
  c.restore();
}
export function deathSketch(g,fx,draw){
  if(!fx)return;
  for(const f of g.deaths||[]){
    const u=(g.time-f.born)/.24;if(u>=1)continue;
    c.save();c.globalAlpha=fx*(1-u)*.86;
    const size=(1+.33*Math.sin(4*u))*(1-u*u*.72);
    at(f.x,f.y,-.26*u,size,()=>draw(f));
    const base=f.r*(.78+.76*u);
    if(g.enemies.length<75)for(let j=0;j<8;j++){
      const angle=j*.7854+f.phase,r=base*(1+.15*Math.cos(j*13)),a=Math.cos(angle),b=Math.sin(angle);
      path([f.x+a*r,f.y+b*r,f.x+a*(r+7+16*u),f.y+b*(r+7+16*u)],j%2?2:3,j%3?ink:'#208f92');
    }
    c.restore();
  }
}
export function paintFragments(g,fx){
  if(!fx)return;
  const dense=g.enemies.length>65;
  // Extreme mixed fights keep the same material colours and lifetimes but use
  // cheap unrotated stamps; save/restore and tiny curved paths dominate there.
  if(g.enemies.length>150){
    c.save();
    for(let i=0;i<g.particles.length;i++){
      const f=g.particles[i],s=f.size;
      c.globalAlpha=Math.min(1,f.life*5)*(.5+.5*fx);c.fillStyle=f.ink?f.color:f.paper?'#fffdf3':f.rubber?(i%2?'#65cabb':'#ff9887'):f.color;
      if(f.ink&&s>4){c.beginPath();c.ellipse(f.x,f.y,s*1.22,s*.76,0,0,TAU);c.fill()}
      else c.fillRect(f.x-(f.rubber?s*.9:s*.65),f.y-(f.rubber?s*.55:s*.55),s*(f.rubber?1.8:1.3),s*(f.rubber?1.15:1.1));
    }
    c.restore();return;
  }
  const start=Math.max(0,g.particles.length-Math.round((dense?100:230)*fx));
  c.save();
  for(let i=start;i<g.particles.length;i++){
    const f=g.particles[i],s=f.size;
    c.globalAlpha=Math.min(1,f.life*5)*(.48+.52*fx);
    if(f.ink){
      if(s>4){at(f.x,f.y,Math.atan2(f.vy,f.vx),1,()=>{oval(0,0,s*1.28,s*.75,f.color);dot(-s*2,-s*.4,s*.31,f.color)})}
      else dot(f.x,f.y,s,f.color);
    }else if(f.rubber){
      at(f.x,f.y,f.life*21,1,()=>box(-s,-s*.55,s*1.8,s*1.25,2,i%2?'#65cabb':'#ff9887',1.3,ink));
    }else if(f.paper){
      at(f.x,f.y,f.life*15,1,()=>{path([-s,-s*.6,s,-s*.8,s*.65,s*.5,-s*.3,s],1.3,ink,paper);path([-s*.65,-1,s*.45,-2],1.2,'#4c98b2')});
    }else if(s<4){c.fillStyle=f.color;c.fillRect(f.x,f.y,s*.95,s*.67)}
    else at(f.x,f.y,f.life*14,1,()=>path([-s,0,s,1,0,s*.8],1,f.color,f.color));
  }
  c.restore();
}
export function criticalBurst(f,y,fx){
  if(!fx)return;
  const t=1-f.life/.54;
  for(let j=0;j<3;j++){
    const a=j*2.1-.3;
    at(f.x+Math.cos(a)*(36+t*42),y+Math.sin(a)*(16+t*22),a+t*.84,fx*(1-t*.65),()=>star(j===0?13:9,j===2?blue:gold));
  }
}
// These paper pieces continue over the upgrade screen after the simulation pauses.
export function celebrate(fx){
  if(!fx||!document.querySelector('main'))return;
  const host=document.createElement('div');host.className='nb-salute';host.setAttribute('aria-hidden','true');
  const pieces=document.createDocumentFragment();
  for(let j=0;j<Math.round(136*fx);j++){
    const p=document.createElement('i');const f=j*137.51*TAU/360;
    p.style.cssText=`--x:${Math.cos(f)*(280+(j*31)%800)}px;--y:${Math.sin(f)*(220+(j*47)%500)-200}px;--spin:${j*43%900+220}deg;--lag:${(j*73)%380}ms;background:${palette[j%6]}`;
    pieces.append(p);
  }
  host.append(pieces);document.querySelector('main').append(host);setTimeout(()=>host.remove(),2500);
}
