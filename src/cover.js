import {c,resolution} from './art.js';

// The print, the guilloché plate and the instrument each have their own origin.
// Only the last two move. None of these operations consume simulation randomness.
const W=1920,H=1080,T=Math.PI*2, tilt=-.071;
const cx=1370,cy=525,ox=-89,oy=40,R=348,leg=568;
const rise=Math.sqrt(leg*leg-R*R/4);
const navy='#112d32',blue='#174b55',rust='#aa4d32',gold='#caa467';
let ground,engraving,divider;
const seeded=initial=>{let s=initial;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)};
function print(w,h,draw,opaque=false){
  const layer=document.createElement('canvas');layer.width=w;layer.height=h;
  const g=layer.getContext('2d',{alpha:!opaque});g.lineJoin='round';g.lineCap='round';draw(g);return layer;
}
function at(g,x,y,a,draw){g.save();g.translate(x,y);g.rotate(a);draw();g.restore()}
function paint(g,p,fill,stroke,width=1){
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
}
function box(g,x,y,w,h,fill,stroke=null,width=1,r=0){
  const p=new Path2D();if(r)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h);paint(g,p,fill,stroke,width);
}
function line(g,x1,y1,x2,y2,col,width=1){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function figure(g,d,fill,stroke,width){paint(g,new Path2D(d),fill,stroke,width)}
function circle(g,x,y,r,fill,stroke=null,width=1){const p=new Path2D();p.arc(x,y,r,0,T);paint(g,p,fill,stroke,width)}
function arc(g,x,y,r,a,b,col,width=1){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
function type(g,s,x,y,size,col,align='left',face='Consolas, monospace'){
  g.textAlign=align;g.textBaseline='middle';g.font=`${size}px ${face}`;g.fillStyle=col;g.fillText(s,x,y);
}
function target(g,x,y,r,col){
  circle(g,x,y,r,null,col,1);line(g,x-1.8*r,y,x+1.8*r,y,col);line(g,x,y-1.8*r,x,y+1.8*r,col);
}
function dash(g,d,draw){g.save();g.setLineDash(d);draw();g.restore()}
function shadow(g,x,y,blur,col,draw){g.save();g.shadowColor=col;g.shadowBlur=blur;g.shadowOffsetX=x;g.shadowOffsetY=y;draw();g.restore()}
function grain(g,rnd,w,h,dark,light){
  const tile=print(256,256,t=>{
    for(let i=0;i<19000;i++){
      t.fillStyle=rnd()<.55?dark:light;t.fillRect(256*rnd(),256*rnd(),.5+2.2*rnd(),.5+rnd());
    }
  });g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(-w/2,-h/2,w,h);
}

function cuttingMat(g,rnd){
  box(g,0,0,W,H,'#10373a');
  for(let i=0;i<49;i++){
    const x=44+i*40+.5,y=30+i*40+.5,col=i%5===0?'#a1cfc51a':'#91cac10b';
    line(g,x,0,x,H,col);if(y<H)line(g,0,y,W,y,col);
  }
  at(g,960,540,0,()=>grain(g,rnd,1920,1080,'#001c2236','#ceeada10'));
  // Worn diagonal knife marks at the outer edge of the mat, well clear of the copy.
  for(let i=0;i<48;i++){
    const x=rnd()*820,y=rnd()>.5?rnd()*90:960+rnd()*120;
    line(g,x,y,x+110+rnd()*240,y-78+rnd()*153,i%3?'#9bbfb510':'#001c231e',.5+rnd());
  }
  line(g,44,30,44,1030,'#9ab8ac80',1.3);line(g,44,1030,915,1030,'#9ab8ac80',1.3);
  for(let i=0;i<=100;i++){
    const y=1030-i*10,k=i%10===0?24:i%5===0?15:7;
    line(g,44,y,44+k,y,'#c1d3bf78',1.1);
    if(i%10===0&&i!==100)type(g,i,32,y,13,'#b7cdbd8c','right');
    if(i<85)line(g,44+i*10,1030,44+i*10,1030-k,'#aec6b671',1.1);
  }
  for(const [x,y] of [[108,68],[748,68],[108,977],[748,977]])target(g,x,y,5,'#cbdbbf90');
  // A nearly invisible large-radius pencil construction through the negative space.
  arc(g,-93,515,864,-.69,.63,'#cfddbb25',1.15);
  for(let j=0;j<87;j++){
    const a=-.57+j*.013;const r=j%5?856:849;
    line(g,-93+r*Math.cos(a),515+r*Math.sin(a),-93+864*Math.cos(a),515+864*Math.sin(a),'#b1cbb435');
  }
}
function polar(r,a){return [r*Math.cos(a),r*Math.sin(a)]}
function compassScale(g){
  const fine='#3253655e',light='#456b772e';
  dash(g,[13,4,2,4],()=>{
    line(g,-414,0,480,0,fine);line(g,0,-425,0,406,fine);
    for(const r of [98,174,245,305])circle(g,0,0,r,null,light);
  });
  for(const r of [R-4,R,364,384])circle(g,0,0,r,null,r===R?blue:fine,r===R?1.3:.9);
  for(let j=0;j<360;j++){
    const a=T*j/360,k=j%15===0?18:j%5===0?11:5;
    line(g,...polar(364,a),...polar(364+k,a),j%5===0?blue:fine,j%15===0?1.6:.8);
    if(j%30===0){const [x,y]=polar(399,a);type(g,`${(360-j)%360}°`,x,y,13,blue,'center')}
    if(j%15===0)line(g,...polar(42,a),...polar(345,a),light,.9);
  }
  for(let i=0;i<13;i++){
    const angle=T*i/13+.658;
    circle(g,...polar(R,angle),3.4,'#f4edda',blue,1.3);
  }
  for(const [x,y] of [[0,0],[0,174],[-174,0],[174,0],[0,-174]])target(g,x,y,5,blue);
  at(g,0,0,-2.49,()=>{
    dash(g,[4,5],()=>line(g,0,0,420,0,'#a4513d9a',1.2));
    line(g,350,-14,422,-14,rust);line(g,350,1,350,-21,rust);line(g,421,1,421,-21,rust);
    figure(g,'M350 -14L361 -17L361 -11Z M421 -14L410 -17L410 -11Z',rust);
    at(g,387,-30,Math.PI,()=>type(g,'12.00',0,0,13,rust,'center'));
  });
  type(g,'O',-14,20,17,blue,'right','italic');
}
function draftingPrint(g,rnd){
  // Offset sheets, top one carrying the full-size drawing.
  shadow(g,-14,19,32,'#04191aa6',()=>box(g,-546,-605,1130,1210,'#c6c3a9'));
  box(g,-541,-604,1120,1206,'#e1d9bf');line(g,-536,-595,-536,595,'#968b6b');
  shadow(g,-5,3,7,'#50462570',()=>box(g,-528,-598,1090,1206,'#f3eddc'));
  at(g,17,5,0,()=>grain(g,rnd,1090,1206,'#553c2212','#fffffb6b'));
  for(let i=0;i<6200;i++){
    const x=-526+rnd()*1084,y=-580+rnd()*1170;
    line(g,x,y,x+1+rnd()*5,y+(rnd()-.5)*2,'#76604710',.6);
  }
  box(g,-491,-466,984,987,null,'#3c605d92',1.5);
  box(g,-483,-458,968,970,null,'#31595650',.8);
  for(const x of [-491,493])for(const y of [-466,521])target(g,x,y,8,'#294b50b5');
  const cn='"Songti SC", SimSun, serif';
  type(g,'图版  /  01',-449,-411,22,blue,'left',cn);line(g,-449,-388,-217,-388,blue,1.4);
  type(g,'玫瑰线构造',-449,-351,29,navy,'left',cn);
  type(g,'R : r    13 : 1',-448,-312,16,rust);
  at(g,ox,oy,0,()=>compassScale(g));
  // A dimensioned elevation in the lower right title block.
  at(g,361,290,0,()=>{
    const hair='#295661aa';
    line(g,-75,69,77,69,hair);line(g,-75,64,-75,75,hair);line(g,77,64,77,75,hair);
    for(const x of [-65,65])line(g,x,53,x,78,hair);
    figure(g,'M-65 69L-56 66V72Z M65 69L56 66V72Z',blue);
    type(g,'60°',0,85,16,blue,'center');
    dash(g,[8,4,2,4],()=>line(g,0,-86,0,57,hair));
    line(g,-65,50,0,-62,hair,1.2);line(g,0,-62,65,50,hair,1.2);line(g,-65,50,65,50,hair,1.2);
    circle(g,0,13,37,null,hair);circle(g,0,13,74,null,hair);target(g,0,13,4,rust);
  });
  line(g,-483,452,485,452,blue,1.3);line(g,12,452,12,512,blue);line(g,226,452,226,512,blue);
  type(g,'圆 规 幸 存 者    /    旋 转 轨 迹 研 究',-450,482,17,blue,'left',cn);
  type(g,'S  1 : 1',119,482,18,blue,'center');type(g,'CS  —  01   /   15',351,482,18,blue,'center');
}

function rosette(){
  // z = (R-r)eⁱᵗ + r e⁻¹²ⁱᵗ. Each of the 13 cusps shares radius R.
  return print(740,740,g=>{
    g.translate(370,370);
    for(let j=0;j<=21;j++){
      const p=new Path2D(),r=82+3.18*j;
      for(let i=0;i<=1500;i++){
        const u=T*i/1500;
        p.lineTo((R-r)*Math.cos(u)+r*Math.cos(12*u),(R-r)*Math.sin(u)-r*Math.sin(12*u));
      }
      p.closePath();paint(g,p,null,j===21||j===0?'#114955ee':j%6===0?'#1a5965a8':'#15516065',j%7===0?1.45:.85);
    }
    for(let j=0;j<13;j++){
      const a=j*T/13;at(g,0,0,a,()=>{
        figure(g,'M49 0Q149 -58 302 0Q149 58 49 0Z',null,'#9c4a358c',.95);
        line(g,272,0,346,0,'#1a49578c',1.3);
      });
    }
    circle(g,0,0,48,null,rust,1.15);circle(g,0,0,38,null,'#204951b8');
  });
}

// Machined metal uses flat bevel facets, a fine engraved edge and recessed slots.
const iron='#263b40',steel='#91a6a7',silver='#c6d1cb',lamp='#fbf5db',brass='#b88942';
function bolt(g,x,y,r,angle){
  at(g,x,y,angle,()=>{
    circle(g,0,0,r,iron,navy,1.2);circle(g,0,-.8,r*.78,silver);
    arc(g,0,-.8,r*.72,3.1,5.8,lamp,1.8);line(g,-r*.56,1,r*.56,1,lamp,r*.25);
    line(g,-r*.56,-.5,r*.56,-.5,iron,r*.25);
  });
}
function fluted(g,x,y,w,h,material){
  const warm=material==='brass',lo=warm?'#71522c':'#304950',mi=warm?'#c39652':'#84989a',hi=warm?'#f6d891':'#e9ece0';
  box(g,x,y,w,h,mi,iron,2,3);box(g,x+2,y+2,w*.14,h-4,hi);box(g,x+w*.65,y+1,w*.29,h-2,lo);
  for(let i=3;i<w-2;i+=4){line(g,x+i,y+3,x+i,y+h-3,'#252f2e99',1.4);line(g,x+i+1.4,y+3,x+i+1.4,y+h-4,'#fff1c57d',.7)}
  line(g,x+1,y+1,x+w-1,y+1,hi,1.2);
}
function limb(g,sign){
  const L=leg,mid=331;
  at(g,R/2,-rise,-sign*Math.asin(R*.5/leg),()=>{
    // Lower split extension with a graphite collet or a hardened centre needle.
    if(sign<0){
      figure(g,`M-8 454H8L4 530L0 ${L}L-4 530Z`,steel,iron,1.6);
      figure(g,`M0 461L6 459L0 ${L}Z`,iron);line(g,-4,492,-1,544,lamp,1.5);
    }else{
      box(g,-4,476,8,L-476,'#242d2d','#151d20',1);
      box(g,-13,421,26,100,steel,iron,2,3);box(g,-10,424,6,94,lamp);box(g,6,424,6,94,'#405256');
      figure(g,'M-12 521H12L7 542H-7Z',brass,iron,2);
      fluted(g,-17,495,34,23,'brass');
      at(g,21,465,Math.PI/2,()=>{box(g,-6,-13,12,31,steel,iron);fluted(g,-13,-13,26,13,'brass')});
    }
    figure(g,'M-23 312L23 312L17 455L11 477H-11L-17 455Z',steel,iron,2.3);
    figure(g,'M-20 337L-10 332L-7 458L-11 471L-15 454Z',lamp);
    figure(g,'M14 324H21L15 455L10 470L5 456Z','#486067');
    box(g,-12,340,24,96,navy,'#2c474b',1.8,3);
    line(g,-8,353,-8,426,'#618381',1.2);
    for(let j=0;j<9;j++)line(g,-4,359+j*8,j%4===0?8:3,359+j*8,'#d1cdabaf');
    fluted(g,-17,441,34,18,'brass');
    // The long beam: silver outer bevels with a satin black-green recessed spine.
    figure(g,'M-39 26L-31 2H31L39 26L25 295L19 328H-19L-25 295Z',silver,navy,2.6);
    figure(g,'M-37 32L-24 48L-16 294L-21 305Z',lamp);
    figure(g,'M36 36L22 47L13 306L21 306Z','#536b6f');
    figure(g,'M-25 46H24L13 291L0 307L-14 291Z','#183439',iron,2.2);
    figure(g,'M-22 49L-16 55L-10 290L-13 286Z','#527174');
    line(g,19,60,10,284,'#0a222d',2);line(g,24,52,13,285,lamp,1);
    for(let j=0;j<20;j++)line(g,sign*12,77+6*j,sign*(j%5===0?1:6),77+6*j,'#b1c5bc9e',1.2);
    at(g,0,244,Math.PI/2,()=>type(g,sign<0?'C·S   01':'0.5   HB',0,0,13,'#efe3c9','center'));
    box(g,-23,302,46,56,10,'#667e7e',iron,2);box(g,-19,306,40,45,10,silver,iron,1.3);
    circle(g,0,mid,17,brass,navy,2);arc(g,0,mid,15,3,5.6,'#f7db9d',2);bolt(g,0,mid,10,-sign*.74);
  });
}
function instrument(){
  return print(520,796,g=>{
    g.translate(86,747);
    const mid=R/2,y=-rise;
    at(g,mid,y,0,()=>{
      box(g,-18,-182,36,148,iron,navy,2,5);fluted(g,-21,-177,42,92,'brass');
      box(g,-19,-83,38,18,silver,navy,2,2);box(g,-13,-80,5,12,lamp);
      box(g,-30,-64,60,39,'#395454',iron,2,6);line(g,-24,-60,-24,-33,steel,3);
    });
    limb(g,-1);limb(g,1);
    // A fine-adjustment spindle threads both cheeks of the frame.
    const level=y+222;
    at(g,mid,level,0,()=>{
      box(g,-123,-6,246,12,'#a69873',iron,2,2);
      for(let x=-119;x<120;x+=4)line(g,x,-4,x+2,4,'#393f38',1);
      line(g,-120,-3,120,-3,'#faf5d1c4',1.5);
      for(const sign of [-1,1]){
        const x=sign*222*R/(2*rise);
        box(g,x-18,-17,36,34,'#b68d49',iron,2,6);bolt(g,x,0,10,-sign*.7);
      }
      box(g,-20,-13,40,26,steel,iron,2,3);
      box(g,-15,-45,30,90,brass,iron,2,6);box(g,-12,-42,8,84,'#edca84',null,1,2);box(g,6,-42,6,84,'#7e5d33');
      for(let i=-39;i<=39;i+=3.5){line(g,-13,i,13,i+1,'#5c472dcb');line(g,-11,i+1,2,i+1.5,'#f8d493',.8)}
    });
    at(g,mid,y,0,()=>{
      circle(g,0,0,67,'#23383d',navy,3);circle(g,0,0,62,'#96a7a3','#1b3339',2);
      arc(g,0,0,60,2.65,5.56,'#f7f3da',4);arc(g,0,0,59,-.35,2.15,'#475e60',5);
      circle(g,0,0,52,'#183b3e','#102126',2);circle(g,0,0,48,null,'#7d9a92');
      for(let j=0;j<48;j++)line(g,...polar(j%4?44:40,T*j/48),...polar(48,T*j/48),'#dfc18b',j%4?1:2);
      circle(g,0,0,35,'#916531','#131f22',2);circle(g,-1,-2,31,'#d3a55b');arc(g,0,0,29,3,5.5,'#ffe3a0',3);
      circle(g,0,0,24,null,'#796036',1.5);bolt(g,0,0,18,.45);bolt(g,-31,62,6,1.1);bolt(g,31,62,6,.2);
    });
  });
}

const lines={
  signature:'M18 2V34M2 18H34M18 4A14 14 0 1 1 17.99 4 M5 29L18 7 31 29 M10 21H26',
  start:'M3 18H33 M23 8L33 18 23 28',guide:'M10 10H26V26H10Z M6 6V30H30 M15 15H21 M15 20H21',
  settings:'M5 10H31 M5 18H31 M5 26H31 M12 6V14 M24 14V22 M17 22V30',
  help:'M18 6A12 12 0 1 1 17.99 6 M18 16V26 M18 11V12',
  arena:'M28 10A12 12 0 1 0 29 24 M28 4V11H21',
  sound:'M4 14H10L18 7V29L10 22H4Z M23 12Q30 18 23 24 M27 7Q39 18 27 29',
  muted:'M4 14H10L18 7V29L10 22H4Z M23 13L33 23 M23 23L33 13'
};
const glyph=k=>`<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${lines[k]}"/></svg>`;
const entry=(id,i,name)=>`<button type="button" class="cs-note cs-${id}" data-id="${id}"><small aria-hidden="true">0${i}</small><span>${name}</span>${glyph(id)}</button>`;
export function coverMenu(data={}){
  const best=Math.max(0,Math.floor(Number(data.best)||0)),sound=data.sound!==false;
  return `<section class="cs-cover" aria-label="圆规幸存者主菜单">
    <header class="cs-byline">${glyph('signature')}<span>挑战用 AI 制作 100 款游戏</span></header>
    <div class="cs-title"><h1>圆规幸存者</h1><div lang="en">COMPASS SURVIVORS</div></div>
    <nav class="cs-menu" aria-label="游戏入口">${entry('start',1,'开始游戏')}${entry('guide',2,'文具图鉴')}${entry('settings',3,'游戏设置')}${entry('help',4,'游戏说明')}</nav>
    <footer class="cs-footer"><span>最高击败 <b>${best}</b></span><button type="button" data-id="arena">${glyph('arena')}连续练习</button></footer>
    <button class="cs-audio" type="button" data-id="sound" aria-label="音效${sound?'开':'关'}" aria-pressed="${sound}" title="音效${sound?'开':'关'}">${glyph(sound?'sound':'muted')}</button>
  </section>`;
}
export function cover(t=0){
  resolution(false);
  if(!ground){
    ground=print(W,H,g=>{const rnd=seeded(70101);cuttingMat(g,rnd);at(g,cx,cy,tilt,()=>draftingPrint(g,rnd))},true);
    engraving=rosette();divider=instrument();
  }
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(still)t=0;
  const angle=.668+.066*Math.sin(t*.39)+.014*Math.sin(t*.76);
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(ground,0,0);
  c.translate(cx,cy);c.rotate(tilt);c.translate(ox,oy);
  c.save();c.rotate(angle);c.drawImage(engraving,-370,-370);
  // An advancing copper trace follows the actual parametric path, not a circular mask.
  const head=t*.44;
  for(let i=0;i<9;i++){
    c.beginPath();
    for(let j=0;j<=12;j++){
      const u=head-(9-i-j/12)*.082;
      c.lineTo(217*Math.cos(u)+131*Math.cos(12*u),217*Math.sin(u)-131*Math.sin(12*u));
    }
    c.strokeStyle=`rgba(164,68,36,${.08+.08*i})`;c.lineWidth=1.9;c.stroke();
  }
  arc(c,0,0,R,-1.36,0,rust,2.4);
  c.restore();
  // The brass axis sits at a fixed opening. The two tips coincide with O and the arc.
  c.save();c.translate(12,17);c.rotate(angle);c.globalAlpha=.17;c.drawImage(divider,-86,-747);c.restore();
  c.rotate(angle);c.drawImage(divider,-86,-747);
  arc(c,R/2,-rise,31,-2.7+.35*Math.sin(t*.8),-2+.35*Math.sin(t*.8),'#fff1c5ba',2);
  c.restore();
}
