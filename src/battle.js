import {cachedSprite,resolution,c,ink,gold,red,blue,paper,at,oval,dot,box,path,text,face,monster,page} from './art.js';
import {drawTool,drawZones,drawGhost} from './weaponArt.js';
import {drawHud} from './hud.js';
import {motionInk,deathSketch,paintFragments,criticalBurst} from './flourish.js';
import {drawSpecial,drawFinale} from './examArt.js';
import {drawTelegraphs} from './warnings.js';

function traces(g,fx){
  const heavy=g.enemies.length>150||g.pens.length>8;
  let total=0;for(const t of g.pens)total+=t.trail.length;
  // Keep a roughly constant vertex budget per frame instead of a fixed stride:
  // dense ink at 300 enemies and 3x spin drops every 6th sample, sparse scenes
  // still draw every sample. Only the polyline density changes, never a hit.
  const stride=Math.max(heavy?3:1,Math.ceil(total/(heavy?2100:9000)));
  const levels=heavy?8:24;
  for(const t of g.pens){
    const tr=t.trail;
    c.lineWidth=t.width;c.strokeStyle=t.id===3?'#954585':t.id===8||t.id===9?'#387c94':t.color;
    const opacity=(t.ghost?.29:t.boostUntil>g.time?1:.83)*(.6+.4*fx)/Math.max(1,Math.sqrt(g.pens.length/3));
    // Batch contiguous segments of similar age without bridging eraser gaps.
    let last=-1,connected=false;
    for(let i=1;i<tr.length;i++){
      const a=tr[i-1],b=tr[i];if(b.erased){connected=false;continue}
      if(heavy&&i%stride!==0&&i!==tr.length-1)continue;
      const alpha=Math.floor(levels*Math.max(0,1-(g.time-b.time)/g.p.duration));
      if(last!==alpha){if(last>=0)c.stroke();c.beginPath();c.globalAlpha=opacity*alpha/levels;last=alpha;connected=false}
      if(!connected)c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);connected=true;
    }
    if(last>=0)c.stroke();
  }
  for(const h of g.ghosts){c.globalAlpha=h.life*2.75*fx;drawGhost(h)}
  c.globalAlpha=1;
}
function drawDrop(d){
  if(d.kind==='coin'){
    at(d.x,d.y,0,1,()=>cachedSprite('drop:coin',()=>{
      dot(0,0,10,'#ffcc39',2,'#a76519');dot(0,0,7,null,1,'#fff2b5');text('¥',0,0,13,'#894818');
    }));
    if(d.parts?.length>1){box(d.x+2,d.y-26,29,17,6,paper,1.5,ink);text('×'+d.parts.length,d.x+16,d.y-18,13,ink)}
    return;
  }
  const tier=Math.min(2,Math.max(0,Math.round(d.tier??0)));
  at(d.x,d.y,tier===2?.18:-.22,1+.14*tier,()=>cachedSprite(`drop:xp:${tier}`,()=>{
    box(-10,-12,20,24,3,['#76e8a2','#6ebdff','#c995ff'][tier],2);
    path([-5,-5,5,-5,-5,-5],2);path([-5,0,2,0],2);path([2,12,10,4,2,4],1,ink,paper);
  }));
  if(d.parts?.length>1){box(d.x+2,d.y-25,29,17,6,paper,1.5,ink);text('×'+d.parts.length,d.x+16,d.y-17,13,ink)}
}
function player(g){
  const p=g.p;
  c.setLineDash([5,11]);
  const tracks=new Set();
  for(const t of g.pens){
    const r=Math.round(t.r??p.r);
    if(t.cfg.motion==='swing'){
      c.beginPath();c.arc(p.x,p.y,r,t.phase-t.cfg.amplitude,t.phase+t.cfg.amplitude);
      c.lineWidth=1.8;c.strokeStyle='#17959860';c.stroke();
    }else if(!t.ghost&&!tracks.has(r)){dot(p.x,p.y,r,null,1.8,'#17959860');tracks.add(r)}
  }
  c.setLineDash([]);
  for(const t of g.pens)if(t.ghost)drawTool(g,t);
  for(const t of g.pens)if(!t.ghost)drawTool(g,t);
  if(p.immune>0||p.dash)dot(p.x,p.y,36,'#ffffff66',4,p.dash?blue:red);
  at(p.x,p.y,0,1,()=>{
    dot(0,0,7,paper,3);path([-8,-18,0,0,8,-18],3,ink,'#b2c9da');
    dot(0,-23,20,blue,3);dot(0,-23,16,gold,2);face(0,-24,.39);
  });
}
function warning(e,time){
  if(e.type===4){dot(e.x,e.y,55,'#86d3db25',2,'#43a7b467')}
  if(e.warn<=0||e.hidden)return;
  if(e.type===9){
    c.setLineDash([12,12]);path([e.x-530,e.y,e.x+530,e.y],4,'#d92738bd');path([e.x,e.y-530,e.x,e.y+530],4,'#d92738bd');c.setLineDash([]);return;
  }
  const length=e.type===3?635:e.type===6?540:245;
  at(e.x,e.y,e.aim,1,()=>{
    c.setLineDash([11,10]);for(const w of e.type===3?[-.2,0,.2]:[0])at(0,0,w,1,()=>path([0,0,length,0],e.type===3?3:5,'#de4346a0'));c.setLineDash([]);
    path([length-17,-10,length,0,length-17,10],4,red);
  });
  dot(e.x,e.y,e.r+11+4*Math.sin(time*30),null,4,red);text('!',e.x,e.y-e.r-29,31,'#d72c36');
}
function drawEnemy(e,time){
  const bounce=Math.sin(time*9+e.phase),s=Math.max(0,e.flash/.14),white=e.flash>.073;
  const dark=white?'#ffffff':ink;
  at(e.x,e.y,bounce*.11,1,()=>{
    c.scale(1+s*.3,1-s*.29);
    const variant=e.type===0?Math.round(bounce*2):e.type===4?(e.hp<=40?2:e.hp<=80?1:0):Number(e.rush>0);
    cachedSprite(`${e.type}:${white}:${variant}`,()=>{switch(e.type){
      case 0:
        path([-12,23,-4,11,8,22+bounce*4],5,dark);path([-5,10,-5,1,-17,6,-23,0],4,dark);path([-3,3,10,9,17,-1],4,dark);
        oval(-2,-9,17,15,white?'white':'#fff7d9',4);path([-15,-18,-21,-26,-9,-22,-11,-30,-2,-23],3);
        face(-2,-10,.41,true);break;
      case 1:
        path([-21,-22,20,-22,20,-11,1,26,-15,24,4,-9,-21,-9],4,ink,white?'white':red);
        path([-10,5,14,5],4);face(1,-15,.38,true);if(e.rush>0)path([-25,6,-37,6],4,red);break;
      case 2:case 5:
        at(0,0,0,e.type===2?1.23:.49,()=>monster(0));
        if(white)dot(0,0,e.r*.88,'#ffffffec');break;
      case 3:
        box(-37,-21,74,42,6,white?'white':'#ffe8e8',3);text('1+1=3',0,0,21,'#c52f39');
        path([-27,23,28,18],3,red);path([-19,-30,-7,-24,4,-28,16,-24],3);break;
      case 4:
        box(-33,-23,66,46,8,white?'white':'#fb9b99',4);box(-16,-23,37,46,3,white?'white':'#6ad9cf',3);
        path([-11,15,14,15],3,paper);face(2,-3,.45,true);
        if(e.hp<=80)path([-31,-8,-20,-2,-29,6,-22,16],3);
        if(e.hp<=40)path([27,-23,19,-13,27,-7,14,7],4);break;
    }});
  });
  if(e.hp<e.max&&e.max>=40){box(e.x-23,e.y+e.r+6,46,5,2,'#cad6db');box(e.x-23,e.y+e.r+6,46*e.hp/e.max,5,2,'#db5452')}
  if(e.red?.length){
    const x=e.x+e.r*.72,y=e.y-e.r-7;
    dot(x,y,12,'#cc3449',2,paper);text(String(e.red.length),x,y,15,paper);
  }
  if(e.slowUntil>time){
    oval(e.x,e.y+e.r,Math.max(15,e.r),6,'#8ceaff66',2,'#1591cc');
    at(e.x-e.r,e.y-e.r*.6,0,1,()=>{
      dot(0,0,10,'#eaffff',1.5,'#1591cc');
      for(let i=0;i<3;i++){c.rotate(Math.PI/3);path([-7,0,7,0],2,'#1591cc')}
    });
  }
}
function feedback(g,fx,numbers){
  const dense=g.enemies.length>65;
  paintFragments(g,fx);
  for(let i=0;i<g.fx.length;i++){
    const f=g.fx[i];if(dense&&i<g.fx.length-38&&!f.crit&&!f.ring)continue;
    c.globalAlpha=Math.min(1,f.life*5);
    if(f.ring&&fx){c.globalAlpha*=fx;dot(f.x,f.y,(1-f.life/.54)*f.ring,null,3,f.color);c.globalAlpha=Math.min(1,f.life*5)}
    const numeric=typeof f.text==='number'||/\d/.test(f.text);
    if(f.crit&&numeric&&String(f.text).startsWith('\u66b4'))criticalBurst(f,f.y-115*(.54-f.life),fx);
    if(!numbers&&numeric)continue;
    if(f.text){const y=f.y-115*(.54-f.life),size=f.crit?39:25;text(f.text,f.x+2,y+2,size,paper);text(f.text,f.x,y,size,f.color)}
  }
  c.globalAlpha=1;
}
export function battle(g,shake=true,fx=1,numbers=true){
  const width=c.canvas.width;
  const level=(g.enemies.length>220||(width<=960&&g.enemies.length>170))?2:
    (g.enemies.length>72||(width>960&&g.enemies.length>54))?1:0;
  resolution(level);
  page();c.save();const j=shake?g.shake:0;c.translate(j*Math.sin(g.time*132),j*Math.cos(g.time*165));
  traces(g,fx);motionInk(g,fx);drawZones(g,fx);
  if(g.pulse&&g.time-g.pulse.time<.42){
    const {x,y,r,time}=g.pulse,pts=[];
    for(let i=0;i<=6;i++)pts.push(x+r*Math.cos(i*Math.PI/3),y+r*Math.sin(i*Math.PI/3));
    const u=(g.time-time)/.42;
    c.save();c.globalAlpha=(1-u)*(.5+.5*fx);path(pts,2,'#087c9a','#35d8d826');
    c.setLineDash([6*r*Math.min(1,u*4),6*r+1]);path(pts,5,'#087c9a');c.restore();
  }
  for(const d of g.drops)drawDrop(d);
  if(g.enemies.length<=150)deathSketch(g,fx,f=>f.type>=6?drawSpecial(g,{...f,x:0,y:0}):drawEnemy({...f,x:0,y:0},g.time));
  drawTelegraphs(g);
  for(const e of g.enemies)warning(e,g.time);
  for(const e of g.enemies){
    if(e.elite&&!e.hidden){dot(e.x,e.y,e.r+7,null,4,'#e99808');text('精英',e.x,e.y-e.r-19,18,'#ad500d')}
    if(e.type>=6){drawSpecial(g,e);if(e.elite&&!e.hidden)box(e.x-25,e.y+e.r+8,50*e.hp/e.max,5,2,red)}
    else drawEnemy(e,g.time);
  }
  for(const s of g.shots){
    if(s.kind==='wood')at(s.x,s.y,g.time*11,1,()=>path([-12,0,5,-7,13,1,2,7],2,ink,'#f6ab46'));
    else if(s.kind==='red')dot(s.x,s.y,11,'#eb364a',3,ink);
    else at(s.x,s.y,0,1,()=>cachedSprite('error-shot',()=>{dot(0,0,14,paper,2,red);path([-6,-6,6,6],4,'#dd2533');path([6,-6,-6,6],4,'#dd2533')}));
  }
  for(const b of g.bolts){
    const pts=[b.x,b.y,b.x*.65+b.bx*.35+9,b.y*.65+b.by*.35-7,b.x*.4+b.bx*.6-7,b.y*.4+b.by*.6+9,b.bx,b.by];
    path(pts,8,'#3198d2');path(pts,3,'#fff7ac');
  }
  for(const t of g.crumbs)at(t.x,t.y,t.angle,1,()=>{box(-12,-8,24,16,4,'#fb8785',2);box(-6,-8,12,16,2,blue,1)});
  for(const e of g.enemies)if(!e.boss&&!e.hidden&&e.stuckUntil>g.time)at(e.x,e.y,-.6,1,()=>box(-21,-6,42,12,2,'#fff3a7d0',1));
  if(g.shield>0)dot(g.p.x,g.p.y,45,'#7addf431',3,'#0c8db3');
  player(g);feedback(g,fx,numbers);
  // Keep the true contact point readable even through a shower of fragments.
  for(const t of g.pens)dot(t.x,t.y,3.3,'#202d43');
  c.restore();drawHud(g,fx);drawFinale(g,fx);
}
