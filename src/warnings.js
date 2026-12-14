import {c,cachedSprite,ink,paper,at,dot,box,path,text} from './art.js';
import {TAU,clamp} from './orbit.js';
import {types} from './enemies.js';

const danger='#d63335',safe='#028f70';
let stripe;
function warningInk(){
  if(stripe)return stripe;
  const tile=document.createElement('canvas');tile.width=tile.height=22;
  const x=tile.getContext('2d');x.strokeStyle='#dc362c';x.lineWidth=3;
  for(let i=0;i<3;i++){x.beginPath();x.moveTo(i*22,0);x.lineTo(i*22-22,22);x.stroke()}
  stripe=c.createPattern(tile,'repeat');return stripe;
}
function marking(g,m){
  const progress=clamp((g.time-m.start)/(m.due-m.start),0,1);
  const r=m.type>=13?types[m.type][4]:m.elite?44:31;
  const col=m.type>=13?danger:m.elite?'#b3610e':'#cf5446';
  at(m.x,m.y,0,1,()=>{
    dot(0,0,r,'#fffaf1cb',2,col);
    c.beginPath();c.arc(0,0,r+5,-Math.PI/2,TAU*progress-Math.PI/2);
    c.lineWidth=5;c.strokeStyle=col;c.stroke();
    if(m.type>=13){text('首领登场',0,-20,26,col);text(types[m.type][0],0,18,29,ink)}
    else{text(m.elite?'精英':'!',0,0,m.elite?23:34,col)}
  });
}
function hazard(g,h){
  const active=g.time>=h.fire,col=h.safe?safe:h.type==='ink'?'#cb492d':danger;
  const pulse=.5+.5*Math.cos(20*g.time);
  c.save();c.lineWidth=4;c.strokeStyle=col;c.fillStyle=col;
  if(!active)c.setLineDash([13,9]);
  if(h.type==='line'||h.type==='lead'){
    const solid=active&&h.type==='lead';
    c.globalAlpha=solid?1:active?.8:.19;
    c.setLineDash([]);path([h.x,h.y,h.bx,h.by],h.r*2,solid?'#293144':col);
    if(!solid){c.globalAlpha=.36;path([h.x,h.y,h.bx,h.by],h.r*2,warningInk())}
    c.globalAlpha=1;c.setLineDash(solid?[]:[17,12]);
    path([h.x,h.y,h.bx,h.by],solid?4:5,solid?'#8b95a5':col);
    if(h.label)text(h.label,(h.x+h.bx)*.5,(h.y+h.by)*.5-25,22,solid?ink:danger);
  }else{
    c.beginPath();
    if(h.type==='choice')c.rect(h.x,h.y,h.w,h.h);
    else if(h.type==='poly'){for(const v of h.points)c.lineTo(v.x,v.y);c.closePath()}
    else c.arc(h.x,h.y,h.r,0,TAU);
    c.globalAlpha=h.safe?.17:active?.48:.12+.06*pulse;c.fill();
    if(!h.safe){c.fillStyle=warningInk();c.globalAlpha=active?.48:.26;c.fill()}
    c.globalAlpha=.95;c.stroke();
    if(h.label){
      const x=h.x+(h.w||0)*.5,y=h.y+(h.h?h.h*.5:-66);
      c.setLineDash([]);box(x-78,y-23,156,46,10,paper,3,col);text(h.label,x,y,24,col);
    }
  }
  c.restore();
}
export function drawTelegraphs(g){
  for(const h of g.hazards){
    if(h.type==='ink'&&h.r<=45){
      const active=g.time>=h.fire;
      at(h.x,h.y,0,1,()=>cachedSprite(`hazard:${h.r}:${active}`,()=>hazard(g,{...h,x:0,y:0})));
    }else hazard(g,h);
  }
  for(const m of g.incoming)marking(g,m);
  const b=g.boss;
  if(b?.windEnd>g.time){
    for(let i=0;i<14;i++)at(b.x,b.y,TAU*i/14+g.time*.27,1,()=>{
      const r=137+((g.time*-.73+100+i*.19)%1)*410;
      path([r+76,-8,r,0,r+16,-12,r,0,r+18,10],4,'#168aafaa');
    });
  }
  if(b?.stormEnd>g.time)dot(b.x,b.y,113+9*Math.sin(g.time*16),null,4,'#d26b18');
}
