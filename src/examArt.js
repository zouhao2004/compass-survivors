import {c,at,ink,gold,red,blue,paper,oval,dot,box,path,text,face,cachedSprite} from './art.js';

const tau=Math.PI*2,scarlet='#e63343',purple='#7750be',sky='#8edafa',white='#fff';
const sides=[-1,1],clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
function curve(d,fill=null,width=3,color=ink){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  c.lineWidth=width;c.strokeStyle=color;c.stroke(p);
}
function arc(r,start,end,w,color){
  c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function glare(x,y,s){
  at(x,y,0,s,()=>{
    for(const k of sides)at(0,0,0,1,()=>{
      c.scale(k,1);oval(18,0,12,13,white,3);oval(14,2,5,8,ink);dot(13,-1,1.8,white);
      path([5,-6,32,-18],6);path([29,9,36,5],3,scarlet);
    });
    path([-16,21,-10,15,-3,19,3,14,10,18,15,14],4);
  });
}
const ghost='M-20 23 L-21 -6 Q-21 -26 0 -26 Q21 -26 21 -5 L21 22 L10 15 L1 24 L-10 15Z';
const clip='M-1 8 L-1 -10 C-1 -17 9 -17 9 -10 L9 11 C9 25 -12 25 -12 11 L-12 -13 C-12 -30 16 -30 16 -13 L16 8';
function small(type,side,hit,step){
  const tint=color=>hit?white:color;
  switch(type){
    case 6:
      path([-13,-26,12,-27,8,5,-7,6],3,ink,tint('#ff984e'));
      path([-8,-21,4,-22],3,'#ffe995');dot(1,18,8,tint(red),3);
      glare(0,-9,.49);path([-18,-18,-24,-23],3,scarlet);path([17,-15,24,-19],3,scarlet);break;
    case 7:
      at(0,0,0,1,()=>{
        c.scale(side===1?-1:1,1);
        curve('M9 -23 Q-13 -3 9 23 L0 23 Q-25 1 0 -23Z',tint(side===1?'#fb968d':sky));
        curve('M-2 -16 Q-13 0 -3 16',null,2,white);
        oval(-3,-1,6,8,white,2);oval(-1,0,2.5,4,ink);path([-10,-11,4,-6],3);
        path([0,10,8,6,13,10],3);dot(13,10,3,tint(gold),2);
      });break;
    case 8:
      for(const k of sides)for(let j=0;j<4;j++){
        const y=(j-1.5)*11,x=k*(j===0||j===3?24:31),h=step*(j%2?1:-1)*3;
        path([k*8,y*.4,k*22,y*1.17-4,x,y+6+h],3.6);dot(x,y+6+h,2.5,purple,1.4);
      }
      oval(0,-5,18,17,tint(purple),3);oval(-7,-15,6,3,'#d8c0ff');
      oval(0,8,15,12,tint('#a584ee'),2.6);glare(0,5,.43);
      dot(-4,-6,2,gold);dot(4,-6,2,gold);dot(19,-22,3,purple);break;
    case 9:
      for(const k of sides)path([-17,-17*k,17,17*k],17);
      for(const k of sides)path([-17,-17*k,17,17*k],11,tint(red));
      path([-19,-18,-13,-12],2,'#ffb599');path([13,-15,18,-20],2,'#ffb599');
      glare(0,-2,.44);break;
    case 10:
      curve(ghost,tint('#dff4ff'));path([-14,-15,8,-15],2,'#6293ac');path([-14,-11,-5,-11],2,'#6293ac');
      path([10,-18,16,-13,9,-12],1.6,ink,paper);oval(-8,1,4,6,ink);oval(8,1,4,6,ink);oval(0,10,3,4,ink);break;
    case 11:
      curve(clip,null,8);curve(clip,null,4,tint('#a9dfef'));
      curve('M-12 -11 Q-11 -23 1 -22',null,2,white);box(-12,-4,23,13,5,tint(gold),2);face(0,2,.32,true);break;
    case 12:
      path([-15,-5,-7,-15,12,-9,16,0,7,14,-13,8],2.6,ink,tint('#ff998f'));
      path([-14,-4,5,2,13,-7],2,'#ad4c62');path([-8,-10,2,-7],2.5,paper);
      face(0,0,.36,true);dot(16,12,2,tint(red),1);dot(-15,-14,2,tint(red),1);break;
  }
}
function eraser(stage,hit){
  const paint=hit?white:'#ff8c87';
  box(-99,-57,198,126,19,'#ce606d',6);
  box(-99,-71,198,123,18,paint,6);
  box(-68,-74,122,129,5,hit?white:blue,5);box(-68,55,122,16,3,'#208d9d',4);
  path([-58,-63,41,-63],4,'#cbfff4');path([-90,-49,-90,14],5,'#ffdad0');
  for(let i=0;i<5;i++)path([-58+19*i,44,-49+19*i,35],5,paper);
  for(const k of sides)at(k*84,13,k*.14,1,()=>{
    box(-21,-10,42,39,12,paint,5);path([-10,-3,-10,5,0,4,0,-4],3,'#b33b50');
  });
  glare(-4,-13,1.59);
  if(stage>=2)path([73,-66,62,-43,76,-33,66,-12],4);
  if(stage>=3)path([-95,-29,-76,-21,-85,-9,-59,-1,-68,18],4);
}
function sharpener(stage,hit,t){
  // Spin the casing and shavings around the readable, upright centre.
  at(0,0,t*(4+stage*2.4),1,()=>{
    for(let i=0;i<4;i++){
      arc(97,i*tau/4,i*tau/4+.87,4,i%2?red:gold);
      arc(104,i*tau/4+.38,i*tau/4+.75,2,ink);
    }
    box(-67,-67,134,134,24,hit?white:'#fa9a39',6);
    box(-60,-61,120,110,19,hit?white:gold,3);
    for(const k of sides){
      at(k*46,0,k*.22,1,()=>{
        box(-14,-51,28,102,6,'#adc5dd',4);path([7,-44,7,43],5,white);
        for(const y of [-35,35]){dot(0,y,6,paper,2);path([-3,y,3,y],2)}
      });
      curve(k>0?'M17 -63 Q13 -99 42 -87 Q57 -71 38 -74':'M-18 63 Q-15 99 -43 87 Q-57 71 -38 74',null,7,'#e26d30');
    }
  });
  dot(0,0,46,'#cadfea',5);dot(0,0,37,hit?white:'#6e5ab9',4);
  at(0,0,-t*8,1,()=>{for(let j=0;j<6;j++)arc(31,j*tau/6,j*tau/6+.55,4,'#bd9cee')});
  glare(0,-3,.97);
}
function score(progress=0){
  // Reuse the original red zero as the last digit of the new grade.
  const a=progress;
  at(14*a,0,-.13,1,()=>{
    oval(0,0,12,18,null,4.8,scarlet);
    if(a>0){
      c.globalAlpha*=a;oval(-30,0,12,18,null,4.8,scarlet);
      path([-63,-8,-53,-18,-53,18,-61,18,-46,18],4.8,scarlet);
      c.globalAlpha/=a;
    }
    text('分',28,6,19,scarlet);path([-17-48*a,25,38,22],3.5,scarlet);
  });
}
function exam(stage,hit,withScore=true){
  box(-76,-94,164,201,6,'#b7dbe9',4);
  path([-84,-103,51,-103,82,-73,82,98,-84,98],4,ink,hit?white:paper);
  path([51,-103,51,-73,82,-73],3,ink,'#ffdf84');
  path([-66,-98,-66,94],1.8,'#f4a39c');
  for(let i=0;i<7;i++)dot(-75,-82+i*27,3.4,'#a9bdce',1.3);
  text('终极考试',-19,-81,17);
  for(let i=0;i<7;i++)path([-60,-62+i*23,71,-62+i*23],1.5,'#b9d7e2');
  text('π ≈ ?',-32,-46,16);text('3² = 6',-30,-24,15);
  if(withScore)at(31,-41,0,1,()=>score());
  glare(2,14,1.52);
  text('x² + y² = r²',-4,74,17,'#476381');
  if(stage>=2)path([46,64,64,80,48,79,64,63],4,scarlet);
  if(stage>=3)path([-45,-105,-38,-94,-31,-104,-22,-91,-15,-105],4,scarlet);
}
export function drawSpecial(g,e){
  if(e.type<6||e.type>15)return;
  const t=g.time,phase=e.phase||0,hit=e.flash>0,stage=e.stage||1;
  if(e.type===10){
    if(e.hidden&&!(e.reveal>0))return;
    if(e.reveal>0){
      at(e.x,e.y,0,1,()=>{c.globalAlpha*=.5+.45*Math.cos(t*32);c.setLineDash([6,4]);curve(ghost,null,3,'#467eb8')});return;
    }
  }
  const wobble=Math.sin(t*(e.type===8?16:7)+phase);
  at(e.x,e.y,e.type===14?0:(e.type===13?-.16:e.type===11?.33:0)+wobble*(e.type<13?.105:.055),1,()=>{
    if(hit)c.scale(1.09,.92);
    if(e.type<13){
      const step=e.type===8?Math.round(wobble):0,side=e.type===7?e.side:0;
      cachedSprite(`exam:${e.type}:${side}:${+hit}:${step}`,()=>small(e.type,side,hit,step));
    }else if(e.type===13)eraser(stage,hit);
    else if(e.type===14)sharpener(stage,hit,t);
    else exam(stage,hit);
  });
}

// Time-addressable confetti: never touch the simulation's RNG or own a frame loop.
const palette=[red,gold,blue,'#7f58d7','#68c560','#f39435','#ef65b5','#318fe1'];
const bits=Array.from({length:215},(_,i)=>{
  const f=k=>{const v=Math.sin(i*37.45+k)*17921;return v-Math.floor(v)};
  return {delay:f(1)*.42,vx:(f(2)-.5)*1760,vy:-140-f(3)*835,spin:4+f(4)*14,size:5+f(5)*9,color:palette[i%8]};
});
const seam=[[-4,-121],[7,-87],[-5,-69],[10,-46],[-6,-27],[4,-5],[-6,11],[12,24],[-4,49],[6,66],[-10,88],[7,104],[5,121]];
function scrap(side,row){
  const cut=seam.slice(row*4,row*4+5);
  c.beginPath();c.moveTo(side*120,cut[0][1]);
  for(const [x,y] of cut)c.lineTo(x,y);
  c.lineTo(side*120,cut[4][1]);c.closePath();c.clip();exam(3,false,false);
  path(cut.flat(),2.5,'#7397b3');
}
export function drawFinale(g,fx=1){
  if(!g.boss||!(g.finale>0))return;
  const t=Math.min(3.2,g.finale),move=ease(t/.76),rip=ease((t-.84)/1.2),pop=ease((t-1.04)/.45);
  const x=g.boss.x+(960-g.boss.x)*move,y=g.boss.y+(540-g.boss.y)*move;
  const scale=1+move*1.15,angle=(1-move)*-.15;
  c.save();
  c.fillStyle=`rgba(255,250,224,${.91*move})`;c.fillRect(0,0,1920,1080);
  if(rip>0){
    at(960,540,t*.15,1,()=>{for(let i=0;i<22;i++){
      c.rotate(tau/22);path([0,0,1300,-75,1300,75],0,ink,`rgba(255,202,65,${.2*rip})`);
    }});
  }
  at(x,y,angle,scale,()=>{
    if(!rip)exam(3,false,false);
    else for(const side of sides)for(let row=0;row<3;row++){
      const v=row-1;
      at(side*rip*(310-48*v),rip*(v*166+62*rip),side*rip*(.38+v*.98),1,()=>{
        c.globalAlpha*=1-ease((t-1.53)/.6);scrap(side,row);
      });
    }
  });
  if(t>=1.03)for(let i=0;i<Math.round(bits.length*fx);i++){
    const b=bits[i];
    const age=t-1.03-b.delay;if(age<0)continue;
    const px=960+b.vx*age,py=540+b.vy*age+478*age*age;
    if(px<0||px>1920||py>1090||py<0)continue;
    at(px,py,b.spin*age,1,()=>{c.scale(1,.2+.8*Math.abs(Math.sin(age*b.spin)));box(-b.size*.5,-b.size,b.size,b.size*2,2,b.color,1)});
  }
  const lift=ease((t-.78)/.55),burst=Math.sin(Math.PI*pop);
  at(x+(1-lift)*31*scale,y-(1-lift)*41*scale,angle,scale+lift*3.4+burst*1.35,()=>{
    if(pop>0){c.globalAlpha=pop;oval(0,0,59,35,paper,1.8,scarlet);c.globalAlpha=1}
    score(pop);
  });
  c.restore();
}
