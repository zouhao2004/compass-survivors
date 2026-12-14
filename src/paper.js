// Static paper artwork lives behind the transparent battle canvas. A private seed
// ensures drawing a cover or resizing never changes the next shop roll.
let paperLayer;
function makePaper(){
  const sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1080;
  const c=sheet.getContext('2d');let seed=5707;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const line=(points,color,width=1)=>{c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
  const arc=(x,y,r,start,end,color,width=2)=>{c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
  const fill=(x,y,w,h,r,color)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()};
  c.lineCap=c.lineJoin='round';
  fill(0,0,1920,1080,0,'#b38458');fill(5,3,1910,1076,14,'#967758');fill(6,2,1907,1074,12,'#d8c9aa');
  fill(8,4,1902,1069,10,'#f4edd7');fill(12,7,1896,1063,8,'#fffcf1');
  for(let x=48;x<1900;x+=48)line([x+.5,8,x+.5,1069],'#609fd938',x%240===0?1.65:1);
  for(let y=21;y<1070;y+=48)line([13,y+.5,1907,y+.5],'#609fd938',y%240===21?1.65:1);
  line([103,9,103,1068],'#e1525366',2);line([110,9,110,1068],'#e1525333',1.5);
  // A tiny seamless monochrome grain tile and a handful of longer pulp fibres.
  const grain=document.createElement('canvas');grain.width=grain.height=192;
  const ctx=grain.getContext('2d'),im=ctx.createImageData(192,192);
  for(let j=0;j<im.data.length;j+=4){const v=random()>.5?255:75;im.data.set([v,v,v,Math.floor(random()*9)],j)}
  ctx.putImageData(im,0,0);c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(12,8,1896,1061);
  for(let i=0;i<3700;i++){const x=14+random()*1888,y=12+random()*1048;line([x,y,x+random()*6-3,y+random()*4-2],'#9262300c')}
  for(const y of [185,384,584,784,983]){
    arc(46,y,13,0,7,'#e2d7c3',4);fill(34,y-12,24,24,12,'#ad895f');arc(46,y,11,3,6,'#8c7050',3);arc(46,y,14,.3,2.75,'#ffffff',2);
  }
  const lead='#33486438',pen='#31678c42',mark='#ce463a54';
  const print=(x,y,angle,str,col,size=32)=>{c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=col;c.font=`italic 600 ${size}px KaiTi, Georgia, serif`;c.fillText(str,0,0);c.restore()};
  // Pencil diagrams are kept in the corners, away from the central point of focus.
  print(153,213,-.08,'a² + b² = c²',pen,34);line([163,240,306,228,170,319,163,240],lead,2.4);
  line([165,257,181,256,180,239],lead,1.8);print(145,287,-.1,'a',lead,23);print(242,291,-.12,'c',lead,24);
  line([328,211,350,226,397,166],mark,4);line([338,218,350,230,398,168],mark,1.5);
  print(1610,223,.04,'S = π r²',pen,38);arc(1778,310,79,.5,5.41,lead,2.3);
  arc(1779,308,80,.11,2.6,lead,1.4);line([1778,310,1833,253,1778,310,1704,286],lead,2);
  arc(1778,310,24,3.46,5.46,lead);print(1801,277,-.14,'r',lead,25);
  print(155,933,-.085,'x = (−b ± √Δ) / 2a',lead,29);line([146,950,262,943,194,955,312,941],mark,2.5);
  print(1676,889,.052,'∠ABC = 60°',pen,27);print(1760,938,-.12,'再想想',mark,28);
  for(const [x,y] of [[346,844],[1490,950],[1610,248]]){
    for(let j=0;j<16;j++){
      const ox=random()*24,oy=random()*15;c.beginPath();c.moveTo(x+ox,y+oy);c.quadraticCurveTo(x+55,y-45+oy,x+95,y+oy-9);c.lineWidth=.6+random();c.strokeStyle='#37404b0a';c.stroke();
    }
    for(let j=0;j<19;j++)line([x+36+random()*14,y-35+random()*9,x+67+random()*18,y+9+random()*9],'#fffdf368',2+random()*4);
  }
  // The playable rectangle is distinct from the header and the physical paper edge.
  c.setLineDash([12,8]);line([23,115,1897,115,1897,1057,23,1057,23,115],'#718b9b73',2);c.setLineDash([]);
  for(const x of [23,1897])for(const y of [115,1057])line([x+(x<960?28:-28),y,x,y,x,y+(y<540?28:-28)],'#55718b94',3);
  sheet.setAttribute('aria-hidden','true');sheet.style.zIndex='-1';return sheet;
}
export function pageBackground(c){
  if(!paperLayer){paperLayer=makePaper();c.canvas.after(paperLayer)}
  c.clearRect(0,0,1920,1080);
}
