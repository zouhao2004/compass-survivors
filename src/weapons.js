// All distances are design pixels. Speed is relative to the 1.2-turn/s HB shaft.
export const scales=[1,1.65,2.7,4.5];
export const tuning={maxSlots:6,maxRadius:416,traceLimit:4096,inkStep:6,inkCd:.5,inkDelay:.18,warning:.36,fade:.34,
  swingSample:.025,arcSample:.08,trailQuality:.18,sizeQuality:.045,qualityForce:.08,areaQuality:.08,baseDamage:14,baseRadius:105,baseSize:15};
const rows=[
 ['HB铅笔',14,1,105,15,'#424754',2.6,3,'石墨 标准','稳定描圆，品质提高笔尖尺寸。','生成对称虚影，独立判定命中。',{motion:'orbit',mirror:1}],
 ['2B铅笔',28,.7,112,24,'#353045',7,4,'石墨 重击','转速七成，宽笔尖和强击退。','重击留下震荡圈，伤及附近敌人。',{force:1.8,quake:82,ratio:.45,cool:.35}],
 ['自动铅笔',8,1.6,98,12,'#286c90',2,4,'石墨 连击','额外暴击率 15%，连续命中同一目标增伤。','连续三击后进入超高速旋转。',{crit:.15,chain:.15,chainTier:.04,maxChain:6,boostHits:3,boost:1.85,boostTime:1.6}],
 ['红色中性笔',11,1.08,119,14,'#e2464d',4,4,'墨水 持续','红墨持续 3 秒，独立计时，最多五层。','叠满五层时及满层后每次命中均引爆并刷新持续时间。',{life:3,tick:.5,dot:2,limit:5,burst:84,detonate:18}],
 ['蓝色钢笔',16,.95,139,16,'#2477cc',4,5,'墨水 波动','周期性波动半径，命中有概率墨爆。','每次墨爆追加一圈扩散墨浪。',{motion:'wave',amp:.24,hz:.68,chance:.28,chanceTier:.08,blast:79,ratio:.8,cool:.22}],
 ['荧光笔',8,.92,127,18,'#83bf19',24,4,'墨水 减速','宽轨迹自带伤害，经过时减速。','荧光线交叉时引发局部爆炸。',{ink:5,slow:.35,slowTier:.07,life:.7,cross:91,ratio:1.3,cool:.48}],
 ['毛笔',24,.78,154,20,'#53407b',10,5,'墨水 伸缩','半径伸缩，每转一圈泼墨一次。','在对称位置追加一次泼墨。',{motion:'wave',amp:.37,hz:.44,splash:105,ratio:1.1}],
 ['橡皮擦',12,-.88,87,25,'#2daba7',6,4,'逆转 防御','反向旋转，强击退，可擦掉普通弹幕。','擦除弹幕时释放反击冲击波。',{force:1.95,counter:125,ratio:1.6,cool:.2}],
 ['三角尺',18,.85,148,27,'#ce7923',4,5,'尺规 区域','三角轮廓接触，每转 120° 压印三角区。','对称追加一枚三角形压印。',{motion:'triangle',steps:3,stamp:94,ratio:.72}],
 ['直尺',22,.72,229,10,'#b2802c',3,5,'尺规 线段','往复摆动，整条尺边都能击中。','新增反向延长线，背面也能攻击。',{motion:'swing',amplitude:1.16,back:.83}],
 ['量角器',17,.64,151,20,'#078daa',5,5,'尺规 扇形','来回摆动 180°，换向时释放扇形冲击。','扇形后方追加镜像冲击。',{motion:'swing',amplitude:Math.PI/2,fan:225,half:.69,ratio:.95}],
 ['小圆规',10,.84,146,13,'#9553b4',3,6,'嵌套 分形','外轴上安装独立反转的小笔尖。','增加第二级嵌套旋转。',{motion:'nested',satellite:48,satRate:-2.25,extra:25,extraRate:3.7}]
];
export const catalog=rows.map(([name,damage,speed,radius,size,color,width,price,tags,desc,legend,special],id)=>
  ({id,name,damage,speed,radius,size,color,width,price,tags:tags.split(' '),desc,legend,motion:'orbit',force:1,...special}));
export const reactions=[
 {id:'circle',name:'闭环印章',desc:'完整圆 · 单笔转满两圈，释放圆形脉冲。',price:3,cd:2.4,damage:22,color:'#09847c',turns:2,pad:47},
 {id:'ring',name:'圆规套装',desc:'同心圆 · 两条不同半径的圆轨之间产生环击。',price:4,cd:3.2,damage:32,color:'#1376c5',gap:5,pad:17},
 {id:'triangle',name:'几何作业',desc:'三角形 · 至少三支旋转笔尖连线攻击。',price:4,cd:3.6,damage:38,color:'#bd641a'},
 {id:'star',name:'满分试卷',desc:'五角星 · 至少五支旋转笔尖时激活。',price:5,cd:4.8,damage:60,color:'#cf4f37',radius:1.62},
 {id:'fractal',name:'分形蓝图',desc:'分形圆 · 小圆规内轴转满一圈，生成三枚临时旋转圆。',price:5,cd:4,damage:16,color:'#8d45c4',count:3,orbit:115,r:52,life:1.6,tick:.4,speed:4.6}
];
export const priceFor=(g,base)=>Math.round(base*(1-g.p.discount)*100)/100;
function pay(g,base,dev){
  if(dev){g.debugged=true;return true}
  const cost=priceFor(g,base);if(g.coins+1e-8<cost)return false;
  g.coins=+(g.coins-cost).toFixed(4);return true;
}
export function equip(g,id,tier=1,dev=false,replace=false){
  if(!Number.isInteger(id)||!catalog[id]||!Number.isInteger(tier)||tier<1||tier>4||(!dev&&(tier!==1||replace)))return false;
  if(!replace&&g.slots.length>=tuning.maxSlots)return false;
  if(!pay(g,catalog[id].price,dev))return false;
  if(replace)g.slots=[];
  g.slots.push({id,tier});g.rebuild();return true;
}
export function merge(g,index){
  const a=g.slots[index];if(!a||a.tier>=4)return false;
  const other=g.slots.findIndex(b=>b!==a&&b.id===a.id&&b.tier===a.tier);
  if(other<0)return false;
  a.tier++;a.paid=+((a.paid||0)+(g.slots[other].paid||0)).toFixed(2);
  g.slots.splice(other,1);g.rebuild();g.emit('merge',{slot:a});return true;
}
export function removeSlot(g,index){
  if(g.slots.length<=1||!g.slots[index])return false;
  g.slots.splice(index,1);g.rebuild();return true;
}
export function unlock(g,id,dev=false){
  const item=reactions.find(r=>r.id===id);
  if(!item||g.unlocked.has(id)||!pay(g,item.price,dev))return false;
  g.unlocked.add(id);return true;
}
