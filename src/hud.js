import {sprite} from './weaponArt.js';
import {cachedSprite,at} from './art.js';
import {titles as stages} from './bosses.js';

// Everything here is in 1920 × 1080 world-independent design coordinates.
// Keep the transform installed by art.resolution(), including its dense-scene scale.
const screen=document.querySelector('canvas').getContext('2d');
let c=screen;
const ink='#203652',muted='#516c83',paper='#fffdf2',teal='#0b7c78',mint='#52cfc0';
const coral='#ef5361',gold='#ffcf4f',tau=Math.PI*2;
const roman=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'];

const tiers=[null,['#f4f4ee','#738293'],['#e2f3ff','#2378b4'],['#f4e8ff','#884abb'],['#ffecb6','#c16613']];
const limit=v=>Math.max(0,Math.min(1,v));
const digits=v=>String(+v.toFixed(2));
const pad=v=>String(v).padStart(2,'0');
const clock=t=>`${pad(Math.floor(t/60))}:${pad(t%60)}`;
function local(x,y,angle,scale,draw){
  c.save();c.translate(x,y);if(angle)c.rotate(angle);if(scale!==1)c.scale(scale,scale);
  draw();c.restore();
}
function paint(fill,stroke,width=2){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function rect(x,y,w,h,r,fill,stroke,width){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,width);
}
function dot(x,y,r,fill,stroke,width){
  c.beginPath();c.arc(x,y,r,0,tau);paint(fill,stroke,width);
}
function line(points,stroke=ink,width=2,fill){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill)c.closePath();paint(fill,stroke,width);
}
function label(s,x,y,size,color=ink,max=300,align='center',weight=700){
  c.fillStyle=color;c.font=`${weight} ${size}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  c.textAlign=align;c.textBaseline='middle';c.fillText(String(s),x,y,max);
}
function sticker(x,y,w,h,fill=paper,r=10){
  rect(x+2,y+5,w,h,r,'#26384b29');rect(x+1,y+3,w,h,r,'#d3d5c9',ink,1.7);
  rect(x,y,w,h,r,fill,ink,2.8);c.save();c.clip();
  c.beginPath();
  for(let i=12;i<w;i+=21){c.moveTo(x+i,y);c.lineTo(x+i,y+h)}
  for(let i=12;i<h;i+=21){c.moveTo(x,y+i);c.lineTo(x+w,y+i)}
  paint(null,'#70a9d027',1.1);c.restore();
}
function tape(x,y,w,a,tint='#ffe07edb'){
  local(x,y,a,1,()=>{
    const h=w/2;
    line([-h,-7,h,-7,h-3,-3,h,1,h-2,4,h,7,-h,7,-h+3,3,-h,0,-h+2,-3], '#87642642',1,tint);
    for(let i=-h+4;i<h-11;i+=12)line([i,6,i+8,-6],'#ffffff53',3.2);
  });
}
function seam(x,y,h){
  c.setLineDash([4,5]);line([x,y,x,y+h],'#8199aa9a',1.8);c.setLineDash([]);
}
function gleam(x,y,r,fill=gold,stroke=ink){
  line([x,y-r,x+.25*r,y-.24*r,x+.82*r,y,x+.25*r,y+.24*r,x,y+r,x-.25*r,y+.24*r,x-.82*r,y,x-.25*r,y-.24*r],stroke,1.5,fill);
}
function heart(){
  c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-34,-3,-13,-25,0,-11);
  c.bezierCurveTo(13,-26,33,-5,0,17);paint(coral,ink,3);
  c.beginPath();c.moveTo(-13,-4);c.quadraticCurveTo(-12,-10,-7,-10);paint(null,'#fff5e3',3);
  line([4,8,9,3],'#c7384b',2.4);
}
function shield(){
  line([0,-12,11,-8,10,4,6,9,0,13,-7,8,-10,3,-11,-8],ink,2.4,'#8ee0f7');
  line([0,-7,6,-5,5,4,0,8],null,0,'#419cc8');line([-6,-5,-5,1],paper,2);
}
function coin(){
  dot(2,2,14,'#dd842d',ink,2.5);dot(0,0,14,gold,ink,2.5);dot(0,0,10,null,'#c97c22',1.5);
  line([-5,-5,0,0,5,-5],ink,2);line([0,0,0,6]);line([-5,0,5,0]);line([-4,3,4,3]);
  line([-10,-5,-7,-9],paper,2.4);
}
function tally(){
  line([-15,-4,-11,-11,-6,-9,0,-16,5,-10,13,-12,12,-3,17,3,12,7,11,14,3,12,-4,16,-7,11,-16,10,-13,3],ink,2.4,'#b499e4');
  for(const x of [-6,6]){line([x-3,-4,x+3,2]);line([x+3,-4,x-3,2])}
  line([-3,7,0,5,4,7]);
}
function bolt(){
  line([2,-16,13,-15,5,-4,14,-4,-6,18,-2,4,-12,5],ink,2.5,'#ffad46');
  line([-14,-8,-8,-8],'#c06925',2.2);line([-12,-13,-6,-13],'#c06925',2.2);
}
function watch(){
  rect(-5,-18,10,5,1,teal,ink);line([9,-10,13,-14],ink,3);dot(0,1,13,'#e5f9f3',ink,2.6);
  line([0,-8,0,1,6,5],ink,2.6);dot(0,1,2.6,coral);
}
function wings(){
  line([-23,-10,3,-8,18,0,2,9,-18,10,-10,3,-2,2,-15,-2],ink,2.5,mint);
  line([-4,-4,3,0,-3,5],paper,2.2);line([-25,0,-20,0],teal,2.5);line([-28,6,-24,6],teal,2);
}
function progress(x,y,w,h,value,fill,track,divisions=0){
  rect(x,y,w,h,h/2,track,ink,2.3);
  if(value>0){
    c.save();c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,h/2);c.clip();
    const len=(w-2)*limit(value);c.fillStyle=fill;c.fillRect(x+1,y+1,len,h-2);
    c.fillStyle='#ffffff63';c.fillRect(x+1,y+2,len,h*.2);
    c.fillStyle='#132f5320';c.fillRect(x+1,y+h*.75,len,h*.25);c.restore();
  }
  for(let i=1;i<divisions;i++)line([x+w*i/divisions,y+2,x+w*i/divisions,y+h-2],'#20365270',1.6);
}

// Cache only bounded, static paper cutouts. Changing amounts and gear sprites never
// enter the cache. sprite() paints on art.js's live context, not on our cutouts.
const cache=new Map();
function cutout(id,x,y,w,h,draw){
  let surface=cache.get(id);
  if(!surface){
    surface=document.createElement('canvas');surface.width=w;surface.height=h;
    try{
      c=surface.getContext('2d');c.lineJoin=c.lineCap='round';draw();
    }finally{c=screen}
    cache.set(id,surface);
  }
  c.drawImage(surface,x,y);
}
function vitalPaper(){
  sticker(3,11,519,88);tape(98,11,69,-.082);
  local(36,39,-.115,1,heart);
  rect(19,59,90,30,7,'#dcf6ec','#217372',1.9);
  line([116,82,125,72,116,62],teal,2.4);
  seam(354,26,58);
}
function quantityPaper(){
  sticker(3,11,519,88);tape(420,11,71,.078,'#a9e4d9df');
  seam(177,24,62);seam(348,24,62);
  local(38,50,-.1,1.15,coin);local(212,52,-.12,1.06,tally);local(381,52,.06,1,bolt);
  label('零花钱',106,34,18,muted);label('击败',277,34,18,muted);label('连击',446,34,18,muted);
}
function wavePaper(){
  sticker(5,12,610,75);tape(79,13,76,-.11,'#aedfdcde');tape(531,13,76,.11);
  rect(23,28,155,45,9,ink);seam(404,27,46);
  local(434,50,0,1,watch);
}
function rewardPaper(){
  sticker(4,3,210,36,'#fff0ad',7);
  line([19,25,31,13,43,25],ink,3.4);line([23,30,31,22,39,30],ink,2.4);
}
function shieldPaper(){
  sticker(4,3,187,36,'#daf5ff',7);local(27,21,-.09,.95,shield);label('护盾',66,21,19,'#206285');
}
function vitals(g){
  const p=g.p;
  cutout('life',25,3,531,108,vitalPaper);
  progress(91,29,273,25,p.hp/p.max,coral,'#f3ddd9',5);
  label(`${Math.ceil(p.hp)} / ${digits(p.max)}`,464,42,26,ink,144);
  label(`${g.level} 级`,89,77,20,teal,82);
  progress(159,69,205,15,g.xp/g.need,mint,'#dae9ea');
  label(`${digits(g.xp)} / ${g.need}`,464,77,21,muted,146);
  if(g.shield>0){cutout('shield',42,105,199,46,shieldPaper);label(digits(g.shield),177,126,21,ink,85)}
  if(g.pending>0){cutout('pending',316,105,221,46,rewardPaper);label(`待领升级 × ${g.pending}`,443,126,21,ink,152)}
}
function quantities(g){
  cutout('counts',1371,3,531,108,quantityPaper);
  label(digits(g.coins),1477,70,30,ink,116);
  label(g.kills,1648,70,30,ink,112);
  const remaining=limit(1-(g.time-g.lastKill)/2),live=g.combo>0&&remaining>0;
  label(live?`×${g.combo}`:'—',1817,68,30,live?'#bd561a':'#8294a5',107);
  if(live){line([1767,89,1867,89],'#dfddd1',3);line([1767,89,1767+100*remaining,89],'#ed9742',3)}
}
function bossPaper(){
  sticker(4,5,729,58,'#fffaf0',8);
  rect(17,12,140,25,5,'#a2394e');
  seam(169,13,22);seam(434,13,22);seam(603,13,22);
}
function wave(g){
  const time=g.arena?Math.floor(g.time):Math.max(0,Math.ceil(g.left));
  const b=g.boss&&!g.bossDown?g.boss:null;
  if(b){
    // A single compact rail below the title; it never moves into the six slots.
    c.save();if(g.p.y<213&&g.p.x>550&&g.p.x<1370)c.globalAlpha*=.58;
    cutout('boss',592,85,743,71,bossPaper);
    const names=stages[b.type]||[],stage=b.stage||1;
    label(`${roman[stage]} · ${names[stage-1]||'阶段'}`,679,110,18,'#fffdf4',131);
    label(b.action||'准备出题',893,110,20,'#983147',247);
    label(`${Math.ceil(b.hp)} / ${b.max}`,1110,110,19,ink,156);
    label(`纸甲 −${b.armour||0}%`,1260,110,17,'#325f7b',114);
    progress(611,128,696,13,b.hp/b.max,g.overtime?'#da343d':'#ed6274','#eedad4',names.length);
    c.restore();
  }
  cutout('wave',650,3,625,98,wavePaper);
  label(g.arena?'连续练习':`第 ${g.wave+1} / 15 波`,751,54,24,paper,143);
  label(g.arena?'自由演算':(b?.name||g.page?.name||'课堂练习'),942,53,28,ink,201);
  label(g.overtime?'加时狂热':clock(time),1172,54,g.overtime?28:39,g.overtime||(!g.arena&&time<=6)?'#c23848':ink,128);
}
function rackPaper(){
  sticker(5,10,714,86,'#fffdf3',13);tape(51,11,61,-.096);tape(677,11,58,.12,'#a9e4d9df');
  seam(504,24,57);
  local(547,50,-.2,1,wings);
}
function slotPaper(tier){
  if(!tier){
    c.setLineDash([5,5]);rect(5,5,66,61,9,'#ecf1ef','#97acb5',1.9);c.setLineDash([]);
    line([29,35,47,35],'#a7b9bd',3);line([38,26,38,44],'#a7b9bd',3);return;
  }
  const [stock,rim]=tiers[tier];
  rect(6,8,66,61,8,'#26375025');rect(5,5,66,61,8,stock,rim,tier>=3?3.4:2.3);
  if(tier===2)rect(9,9,58,53,5,null,'#579bd0',1.6);
  if(tier===3){gleam(14,17,9,'#dbb2ff',rim);gleam(62,31,5,'#f6dbff',rim)}
  if(tier===4){
    line([11,23,23,11,43,11],'#fffbea',3);
    gleam(15,18,8,'#fff5ac',rim);gleam(60,52,11,'#ffbd28',rim);
  }
  rect(44,4,29,22,5,rim,ink,1.1);label(roman[tier],58.5,15,17,'#ffffff',25);
}
function drawItem(id){
  // Centre the original's bounds: its origin is the contact point, not the barrel.
  const scale=id===7?.69:id===8?.72:id===10?.68:id===11?.62:.61;
  const a=id===8?-.07:id===7?.34:id===10?-.23:id===11?.14:.65;
  const x=id===11?17:0,y=id===8?23:id===10?21:id===11?32:id===7?22:36;
  cachedSprite(`gear:${id}`,()=>at(0,0,a,scale,()=>at(x,y,0,1,()=>sprite(id))));
}
function rack(g,fx){
  const p=g.p;
  const dx=Math.max(0,Math.abs(p.x-960)-357),dy=Math.max(0,984-p.y);
  const fade=limit((145-Math.hypot(dx,dy))/113);
  c.save();c.globalAlpha*=1-.68*fade;
  cutout('rack',598,967,731,106,rackPaper);
  for(let i=0;i<6;i++){
    const s=g.slots[i],tier=s?.tier||0,x=654+i*80;
    local(x,1020,(i%2?.014:-.016),1,()=>{
      cutout(`slot${tier}`,-38,-35,79,74,()=>slotPaper(tier));
      if(!s)return;
      local(-4,4,0,1,()=>drawItem(s.id));
      if(tier===4){
        const t=g.time*3.8+i*1.65;
        gleam(-24,-17,6+fx*4*Math.sin(t),'#fffef6','#d78515');
        gleam(23,17,7+fx*4*Math.cos(t),'#fffef6','#d78515');
      }
    });
  }
  const ready=p.cool<=.001;
  label(ready?'冲刺就绪':`冲刺 ${p.cool.toFixed(1)} 秒`,1231,1009,22,ready?teal:muted,145);
  progress(1162,1031,138,11,1-p.cool/p.cd,ready?mint:'#87b2cb','#dae7e9');
  c.restore();
}
export function drawHud(g,fx=1){
  const t=g.time;
  c.save();c.lineCap=c.lineJoin='round';c.setLineDash([]);
  vitals(g);wave(g);quantities(g);rack(g,limit(fx));
  if(t<5.2&&g.p.y<815&&!g.boss){
    c.globalAlpha*=limit((5.2-t)/.7);
    cutout('hint',674,906,578,58,()=>{
      sticker(4,4,564,43,'#fffef6',8);
      label('方向键移动    /    按住左键扩圈    /    空格冲刺',286,26,22,muted,532);
    });
  }
  c.restore();
}
