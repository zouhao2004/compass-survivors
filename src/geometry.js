import {TAU,DT,distance,polygon,cull} from './orbit.js';
import {reactions,tuning} from './weapons.js';

// One immutable footprint for warning, collision and flash. No path recognition.
export function inside(pt,vertices){
  let odd=false;
  for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
    const a=vertices[i],b=vertices[j];
    if((a.y>pt.y)!==(b.y>pt.y)&&pt.x<(b.x-a.x)*(pt.y-a.y)/(b.y-a.y)+a.x)odd=!odd;
  }
  return odd;
}
export function contains(z,e){
  if(z.type==='poly')return inside(e,z.points);
  if(z.type==='fractal'){
    for(const o of z.circles){const x=o.x-e.x,y=o.y-e.y;if(x*x+y*y<=o.r*o.r)return true}
    return false;
  }
  const x=e.x-z.x,y=e.y-z.y,d=x*x+y*y;
  if(d>z.r*z.r)return false;
  if(z.type==='sector')return x*Math.cos(z.angle)+y*Math.sin(z.angle)>=Math.sqrt(d)*Math.cos(z.half);
  return z.type!=='ring'||d>=z.inner*z.inner;
}
export function zone(g,shape,damage,color,label='',delay=0,geometry=false){
  const fire=g.time+delay,life=shape.type==='fractal'?shape.spec.life:tuning.fade;
  const z={...shape,damage,color,label,start:g.time,fire,end:fire+life,geometry,next:fire};
  if(z.type==='fractal')orbitCircles(z,0);
  g.zones.push(z);return z;
}
function orbitCircles(z,elapsed){
  const f=z.spec;
  z.circles??=Array.from({length:f.count},()=>({x:0,y:0,r:f.r}));
  const base=z.angle+elapsed*f.speed;
  for(let i=0;i<f.count;i++){
    const o=z.circles[i],a=base+TAU*i/f.count;
    o.x=z.x+f.orbit*Math.cos(a);o.y=z.y+f.orbit*Math.sin(a);
  }
}
export function resolveZones(g){
  cull(g.zones,z=>{
    if(g.time>=z.end-1e-9)return false;
    if(z.type==='fractal')orbitCircles(z,Math.max(0,g.time-z.fire));
    if(g.time+1e-9>=z.next){
      if(z.type==='circle'||z.type==='ring')g.events.push('boom');
      z.next=z.type==='fractal'?z.next+z.spec.tick:Infinity;
      // A target covered by two lobes of the same figure takes only one hit.
      g.enemies.forEach(e=>{if(e.hp>0&&contains(z,e))g.hit(e,z.damage,z.source||z.reaction||(z.geometry?'geometry':'skill'),z.geometry?g.p.geometry:1)});
    }
    return true;
  });
}
export function crossed(w,period,offset=0){
  return Math.floor((w.travel-offset+1e-9)/period)>Math.floor((w.prior-offset+1e-9)/period);
}
function largestTriangle(pens){
  let max=0,tri;
  for(let i=0;i<pens.length-2;i++)for(let j=i+1;j<pens.length-1;j++)for(let k=j+1;k<pens.length;k++){
    const a=pens[i],b=pens[j],c=pens[k];
    const area=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
    if(area>max){max=area;tri=[a,b,c]}
  }
  return max>100?tri.map(({x,y})=>({x,y})):null;
}
function footprint(g,f,tips){
  const {x,y}=g.p;
  switch(f.id){
    case 'circle':{
      const w=tips.find(t=>crossed(t,TAU*f.turns));
      if(w)return {type:'circle',x,y,r:w.r+f.pad};break;
    }
    case 'ring':{
      const radii=tips.filter(w=>['orbit','triangle'].includes(w.cfg.motion)).map(w=>w.r);
      const a=Math.min(...radii),b=Math.max(...radii);
      if(b-a>=f.gap)return {type:'ring',x,y,inner:Math.max(1,a-f.pad),r:b+f.pad};break;
    }
    case 'triangle':{
      const points=largestTriangle(tips);if(points)return {type:'poly',points,x,y};break;
    }
    case 'star':{
      if(tips.length<5)break;
      const points=polygon(x,y,g.p.r*f.radius,tips[0].a,10);
      for(let i=1;i<10;i+=2){const q=points[i];q.x=x+(q.x-x)*.382;q.y=y+(q.y-y)*.382}
      return {type:'poly',points,x,y};
    }
    case 'fractal':{
      const w=tips.find(t=>t.id===11&&crossed(t,TAU/Math.abs(t.cfg.satRate)));
      if(w)return {type:'fractal',spec:f,x,y,angle:w.a};break;
    }
  }
}
export function triggerReactions(g){
  if(!g.unlocked.size)return;
  const tips=g.pens.filter(w=>w.cfg.motion!=='swing');
  for(const f of reactions){
    if(!g.unlocked.has(f.id))continue;
    const cd=g.cooldowns[f.id]=Math.max(0,(g.cooldowns[f.id]||0)-DT/(1-g.p.cdr));
    if(cd>1e-8||g.zones.some(z=>z.reaction===f.id))continue;
    const shape=footprint(g,f,tips);if(!shape)continue;
    const z=zone(g,shape,f.damage,f.color,f.desc.split(' · ')[0],tuning.warning,true);
    z.reaction=f.id;g.cooldowns[f.id]=f.cd;
  }
}
