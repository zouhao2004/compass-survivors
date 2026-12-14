// 64-unit sticker artwork. Each SVG owns its strokes and uses no shared IDs.
const ink = '#193555', paper = '#fffdf1', sky = '#91dfff', blue = '#4c91ec';
const mint = '#49d4bd', leaf = '#98e879', gold = '#ffd354', amber = '#ff993e';
const red = '#ff6560', pink = '#ff9bb6', lilac = '#bc9aff', plum = '#8665d9';
const steel = '#b6ccdc', none = 'none';
const path = (d, fill = none, width = 2.6, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d, color = ink, width = 2) => path(d, none, width, color);
const box = (x,y,w,h,r,fill,sw=2.6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke-width="${sw}"/>`;
const oval = (x,y,rx,ry,fill,sw=2.6) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${sw}"/>`;
const dot = (x,y,r,fill=ink,sw=0) => oval(x,y,r,r,fill,sw);
const group = (transform,body) => `<g transform="${transform}">${body}</g>`;
const tilt = (a,body) => group(`rotate(${a} 32 32)`,body);
const glint = (x,y,s=1,fill=gold) => group(`translate(${x} ${y}) scale(${s})`,
  path('M0-9 Q1-2 7 0 Q1 1 0 9 Q-1 2-7 0 Q-2-1 0-9Z',fill,2));
const star = (x,y,s=1,fill=gold) => group(`translate(${x} ${y}) scale(${s})`,
  path('M0-12 3-4 12-3 5 3 7 11 0 7-7 11-5 3-12-3-3-4Z',fill,2.2));
const smile = (x,y) => group(`translate(${x} ${y})`,dot(-6,0,1.9)+dot(6,0,1.9)+
  line('M-2 3 Q0 6 2 3')+oval(-9,3,2.3,1.3,pink,0)+oval(9,3,2.3,1.3,pink,0));
const drop = (x,y,s=1,fill=blue) => group(`translate(${x} ${y}) scale(${s})`,
  path('M0-14 C-3-8-11-1-10 5 C-9 17 9 17 10 5 Q11 0 0-14Z',fill,2.4)+line('M-6 3 Q-7 6-4 8',paper,2.5));
const coin = (x,y,s=1) => group(`translate(${x} ${y}) scale(${s})`,
  dot(0,0,12,amber,2.4)+dot(-1,-1,9.3,gold,1.5)+line('M-5-5-1 0 3-5 M-5 0H3 M-4 3H2 M-1 0V6',ink,1.8));
const pencil = (body=gold) => box(25,6,14,42,2,body)+box(25,4,14,10,3,pink)+
  box(24,12,16,6,1,steel,2)+path('M25 47 29 44 32 47 35 44 39 47 32 60Z','#ffdcaa',2.3)+
  path('M29 54H35L32 60Z',ink,1.5)+line('M29 22V39',paper,2.4)+line('M35 21V40',ink,1.6);
const book = (cover) => box(12,8,41,49,5,cover)+box(13,46,37,9,3,paper,2)+
  box(10,6,41,42,4,cover)+line('M18 7V47 M21 52H46')+line('M14 12V40',paper,2);
const sheet = (fill=paper) => path('M13 7H41L52 18V56H13Z',fill)+path('M41 7V18H52Z',steel,2);
const clock = (x,y,s=1) => group(`translate(${x} ${y}) scale(${s})`,
  dot(0,0,20,mint,2.7)+dot(0,0,16,paper,2)+line('M0-13V-11 M13 0H11 M0 13V11 M-13 0H-11 M0-8V0L7 4',ink,2.4)+dot(0,0,2.7,red,1.3));
const compass = (color) => box(28,4,8,14,3,steel,2.3)+path('M29 16 6 52 13 55 35 21Z',color)+
  path('M34 15 56 49 49 53 29 21Z',color)+path('M6 52 5 60 13 55Z',steel,2)+
  path('M49 53 57 59 56 49Z',gold,2)+line('M16 37H47',ink,4)+box(28,33,7,8,1.5,gold,2)+
  dot(32,17,8,gold,2.5)+line('M29 19 35 15',ink,2.5);
const bottle = (body,cap=ink) => box(21,10,22,18,3,body)+box(18,7,28,12,3,cap)+
  line('M23 11V15 M29 11V15 M35 11V15 M41 11V15',paper,1.5)+
  path('M21 23H43L52 31V50Q52 56 46 56H18Q12 56 12 50V31Z',body)+line('M17 35V46',paper,3);

// The array index is the stable item.icon value, not the shop display order.
const art = [
  // 00 咖啡因
  () => box(40,23,17,20,7,amber)+box(43,28,9,10,3,paper,2)+
    path('M8 21H46V40Q46 55 27 55T8 40Z',gold)+oval(27,21,19,6,paper)+oval(27,22,14,3,'#914f39',1.8)+
    path('M28 29 19 41H26L24 50 36 36H29L32 29Z',red,2)+line('M18 13Q13 8 19 4 M30 12Q25 9 30 4',ink,2.4)+glint(51,12,.75),
  // 01 加长圆规
  () => compass(mint)+line('M17 55H44 M21 51 17 55 21 59 M40 51 44 55 40 59',blue,2.7)+glint(11,14,.8),
  // 02 超粗笔芯
  () => tilt(36,box(19,7,26,35,4,'#526583')+box(19,8,26,10,2,amber)+
    path('M19 41 26 38 32 42 38 38 45 41 38 55H26Z','#ffdfb3')+box(26,50,12,10,2,ink,2)+
    line('M25 23V34 M31 23V28',sky,3))+line('M8 55Q17 51 29 55T48 54',ink,4),
  // 03 错题本
  () => tilt(-8,book(red)+box(22,13,24,28,3,paper,2)+line('M28 19 40 30 M40 19 28 30',red,4)+line('M28 36H40'))+glint(54,11,.7),
  // 04 学霸眼镜
  () => line('M6 32 12 17 20 15 M58 32 52 17 44 15',ink,4)+
    path('M4 27Q19 23 29 28L27 39Q25 48 14 46T4 27Z',sky,3.4)+
    path('M60 27Q45 23 35 28L37 39Q39 48 50 46T60 27Z',sky,3.4)+line('M29 31Q32 28 35 31',ink,3.8)+
    line('M11 36 17 30 M16 40 23 33 M42 36 48 30',paper,3)+glint(48,16,1.15)+glint(30,50,.65),
  // 05 生锈关节
  () => path('M7 46 24 19 40 27 22 56Z',steel)+path('M27 27 40 16 58 38 47 48Z','#d78b4b')+
    dot(31,25,18,'#e58b45',3)+dot(31,25,11,steel,2.7)+line('M26 30 36 20',ink,4)+
    path('M15 19 21 11 28 9 27 16 21 21Z','#a4553d',1.6)+dot(39,37,3,'#a4553d')+dot(19,46,3,'#a4553d')+line('M50 9 46 16 M58 17 52 20',red,3),
  // 06 过期修正液
  () => tilt(10,box(25,4,14,20,3,red)+line('M30 8V15 M35 8V15',paper,1.5)+box(21,20,22,6,2,steel,2)+
    path('M20 26H44L49 36V53Q49 57 44 57H20Q15 57 15 53V36Z',paper)+box(16,34,32,17,1,'#c7e558',2)+
    line('M21 39 26 44 M26 39 21 44 M37 39 42 44 M42 39 37 44 M29 47Q32 43 35 47'))+drop(53,46,.58,leaf),
  // 07 作弊小抄
  () => tilt(-12,path('M6 16 23 10 39 17 56 11V49L39 55 23 48 6 54Z','#fff1a4')+
    line('M23 10V48 M39 17V55 M11 23 18 20 M11 29 18 26 M11 37 18 34 M27 23 35 26 M27 29 35 32 M44 21 51 18 M44 27 51 24'))+
    path('M23 41Q39 25 57 41Q40 58 23 41Z',paper,2.4)+dot(40,41,6,blue,2)+dot(42,39,2,paper),
  // 08 黑心文具店会员
  () => tilt(-10,box(5,13,54,38,5,'#425274')+box(6,21,52,7,1,ink,1.6)+box(11,33,12,10,2,gold,1.7)+line('M12 37H22 M17 34V42')+
    path('M40 46C34 42 25 36 31 31Q35 27 40 33Q45 27 49 31C55 37 46 42 40 46Z',ink,2,gold))+glint(49,10,.92),
  // 09 强迫症
  () => box(9,9,45,49,5,mint)+box(14,14,35,39,2,paper,2)+box(22,5,20,11,3,gold)+
    [22,33,44].map(y=>box(18,y,7,6,1,sky,1.5)+line(`M29 ${y+3}H44 M18 ${y+2}l3 3 6-7`,ink,1.9)).join('')+glint(53,44,.95),
  // 10 复写纸
  () => tilt(10,sheet(sky)+line('M21 25H43 M21 33H43 M21 41H36',blue,3))+
    group('translate(-3 -2) rotate(-9 32 32)',sheet('#7771bd')+line('M20 18H34 M20 25H43 M20 32H41',paper,2.7)+
      path('M24 41H35V36L44 44 35 52V47H24Z',mint,2)),
  // 11 永不干涸的墨水
  () => bottle(plum,mint)+path('M32 40C23 25 13 44 23 46C30 48 34 31 41 34C51 37 42 55 32 40Z',none,3.7,paper)+glint(53,18,.85),
  // 12 静电尺
  () => tilt(39,box(20,5,24,54,3,sky)+[11,18,25,32,39,46,53].map((y,i)=>line(`M21 ${y}h${i%2?6:11}`)).join('')+dot(37,12,2.5,paper,1.8))+
    path('M39 13 23 34H33L27 51 48 27H38L45 13Z',gold,2.4)+line('M9 15 13 20 7 22 M53 40 58 43 54 49',amber,3),
  // 13 卷笔刀
  () => tilt(-12,path('M9 18 40 8 55 17V46L25 56 9 46Z',mint)+path('M9 18 25 27 55 17 40 8Z',leaf)+
    path('M25 27V56L9 46V18Z','#2ca999')+oval(17,36,5,9,ink,1.5)+path('M31 30 49 24V41L31 47Z',steel,2)+dot(40,35,4,paper,2)+line('M38 36 42 34'))+
    line('M35 55Q53 60 56 51T48 48',amber,3.5),
  // 14 圆周率
  () => dot(32,32,24,sky,2.7)+dot(32,32,19,paper,1.8)+path('M17 24Q21 19 28 21H47 M27 22Q27 41 21 45 M38 22Q34 49 45 42',none,5,blue)+
    line('M5 34H12 M52 34H59 M32 5V11 M32 53V59',ink,2.3)+glint(52,13,.9),
  // 15 几何作业
  () => tilt(-8,sheet()+line('M19 15H35 M19 21H29')+dot(28,33,10,mint,2)+path('M23 47 38 25 48 47Z','#ffdc73',2.2)+line('M29 44 38 32 43 44Z'))+glint(53,16,.84,red),
  // 16 满分试卷
  () => tilt(9,sheet()+line('M20 15H35 M20 39H34 M20 46H30',steel,3)+
    line('M19 25 22 22V34 M28 28C28 19 35 19 35 28S28 37 28 28 M39 28C39 19 46 19 46 28S39 37 39 28 M18 38 46 35',red,2.7))+star(48,47,1.1),
  // 17 圆规套装
  () => box(6,6,52,52,7,blue)+box(10,10,44,43,4,'#d7eeff',2)+group('translate(7 10) scale(.68)',compass(mint))+
    group('translate(30 11) scale(.6)',pencil(red))+box(25,52,14,7,2,gold,2),
  // 18 橡皮屑
  () => tilt(22,box(9,12,42,26,5,pink)+box(19,12,22,26,1,mint)+line('M24 19H36 M24 25H32',paper,3))+
    path('M8 39 15 37 18 43 10 46Z M27 48 34 46 38 52 30 56Z M47 45 56 47 53 53 46 51Z',pink,2)+dot(20,54,2.4,ink)+dot(41,42,2.1,ink),
  // 19 墨水炸弹
  () => path('M35 22 39 12 49 16 45 26Z',steel)+line('M44 14Q48 4 54 11',ink,3)+glint(53,11,.88,amber)+
    path('M12 28Q21 12 38 20T48 47L57 54 43 52Q35 62 22 54L7 57 12 46Q6 36 12 28Z',plum)+
    line('M16 32Q17 26 24 25',paper,3)+line('M20 35 26 38 M37 35 31 38 M25 46 29 43 33 46',ink,3)+dot(6,25,2.8,blue),
  // 20 双面胶
  () => path('M24 17H48Q56 17 56 26V44H32Z',amber)+oval(34,32,21,22,gold)+oval(34,32,10,11,paper)+
    path('M9 21Q17 11 29 12L38 15Q20 15 18 32Q17 43 31 52L19 50Q3 42 9 21Z',paper,2.2)+
    path('M31 52 46 48 53 39 59 49 52 56 36 58Z',pink,2.2)+line('M43 50 50 54'),
  // 21 草稿纸
  () => tilt(11,sheet('#cdeafb'))+tilt(-9,sheet('#fff5c4')+line('M20 18Q31 9 25 21T37 19 M19 28Q35 20 30 32T43 28 M20 41 43 36 22 48 42 45',blue,2.5))+
    group('translate(33 12) rotate(31 14 19) scale(.55)',pencil()),
  // 22 磁铁文具盒
  () => tilt(-5,box(6,28,52,27,6,blue)+box(6,26,52,11,4,sky)+box(26,34,12,8,2,gold,2)+line('M13 48H24',paper,2.6))+
    path('M17 6H27V19Q32 26 37 19V6H47V21Q32 42 17 21Z',red)+box(17,5,10,9,1,paper,2)+box(37,5,10,9,1,paper,2)+line('M6 10 11 15 6 17 M57 10 52 15 57 17',amber,3),
  // 23 时间管理大师
  () => box(11,10,42,46,5,lilac)+box(15,17,34,34,3,paper,2)+line('M20 6V14 M43 6V14',ink,4)+
    line('M19 25 22 28 27 21 M19 36 22 39 27 32',mint,3)+clock(41,39,.93)+glint(10,17,.7),
  // 24 最后一支笔
  () => tilt(22,pencil(red))+line('M9 51 20 49 M8 56H32 M37 54H41 M46 54H47',ink,2.5)+
    line('M47 19V31',red,5)+dot(47,38,2.8,red)+glint(15,15,.8),
  // 25 文具收藏家
  () => group('translate(-2 2) rotate(-23 28 35) scale(.75)',pencil(red))+
    group('translate(12 0) scale(.72)',pencil(mint))+tilt(16,box(35,5,13,36,2,gold)+line('M36 11H43 M36 16H40 M36 21H43'))+
    path('M10 27H54L49 57H15Z',lilac)+box(8,26,48,8,3,plum,2.2)+star(32,45,.77),
  // 26 专一主义
  () => dot(31,32,25,red,2.8)+dot(31,32,18,paper,2.2)+dot(31,32,10,red,2)+dot(31,32,4,gold,1.8)+
    group('translate(31 32) rotate(45) scale(.6)',group('translate(-32 -60)',pencil()))+glint(11,12,.73),
  // 27 闭环印章
  () => tilt(-12,path('M25 35 27 25C8 6 54 3 38 25L40 35Z',amber)+oval(32,15,12,9,red)+line('M26 12 32 10',paper,2.6)+
    box(12,33,40,14,5,gold)+box(9,43,46,7,2,ink,2))+`<g stroke="${red}">${oval(35,55,18,5,none,2.8)}</g>`,
  // 28 分形蓝图
  () => tilt(7,box(9,7,46,50,3,blue)+box(6,7,9,50,4,sky,2)+
    line('M35 10V54 M18 32H52',sky,1.3)+group('translate(35 32)',
      [16,8].map(r=>path(`M${-r} 0a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`,none,2,paper)).join('')+
      [0,120,240].map(a=>group(`rotate(${a})`,dot(0,-13,5,gold,1.6))).join('')))+glint(52,11,.67),
  // 29 存钱罐
  () => coin(29,13,.8)+line('M12 36C-1 33 8 22 11 28Q13 32 6 33',ink,2.3)+
    path('M10 36Q13 18 37 22L48 15 47 27Q57 33 52 45L46 50 45 57H37L35 52H25L23 57H15L14 48Q8 45 10 36Z',pink)+
    oval(51,39,9,7,'#ff758a',2.3)+dot(48,39,1.4)+dot(54,39,1.4)+dot(40,32,2.2)+line('M22 26 33 25',ink,3)+star(23,39,.56),
  // 30 零钱袋
  () => path('M25 21 17 9 26 11 32 6 38 11 48 9 39 21Q63 46 49 54Q32 61 14 54Q1 45 25 21Z',gold)+
    box(21,18,22,6,3,red,2)+line('M23 26Q13 35 15 43',paper,3)+coin(33,40,.95)+coin(50,49,.69),
  // 31 回收箱
  () => path('M12 19H52L48 57H16Z',mint)+box(23,6,18,10,3,leaf)+box(8,13,48,9,3,leaf)+
    group('translate(32 39)',[0,120,240].map(a=>group(`rotate(${a})`,path('M-12-1-6-12H1L6-5 10-7 8 1-1-1 2-3-2-9-7 0Z',paper,1.6))).join('')),
  // 32 合订夹
  () => tilt(-10,path('M9 30H55L49 55H15Z',plum)+box(8,27,48,8,3,lilac)+
    line('M18 31 23 22C7-1 55-1 41 22L46 31 M18 32 24 42C17 61 47 61 40 42L46 32',ink,5)+
    line('M18 31 23 22C7-1 55-1 41 22L46 31 M18 32 24 42C17 61 47 61 40 42L46 32',steel,2.3)),
  // 33 课间铃
  () => tilt(9,dot(32,11,5,amber,2.4)+dot(32,49,7,red,2.5)+
    path('M10 46Q17 39 17 28C17 7 47 7 47 28Q47 39 54 46Z',gold)+box(9,43,46,8,4,amber)+
    line('M23 28Q23 22 28 20',paper,3)+smile(32,34))+line('M7 18 11 22 M56 17 52 21 M6 28H10 M54 27H59',red,2.8),
  // 34 风车书签
  () => path('M26 27H39V59L32 53 26 59Z',blue)+line('M32 33V48',sky,2.5)+
    group('translate(32 26)',[red,gold,mint,lilac].map((color,i)=>group(`rotate(${90*i})`,path('M0 0-22-6-8-22Q6-17 0 0Z',color,2.2)+line('M-22-6-8-7 0 0',ink,1.8))).join('')+dot(0,0,5,paper,2)),
  // 35 急救贴
  () => tilt(-39,box(4,20,56,24,11,'#ffc598')+box(21,19,22,26,4,paper,2)+
    path('M29 24H35V29H40V35H35V40H29V35H24V29H29Z',red,1.6)+
    [11,16,48,53].map(x=>dot(x,29,1.2)+dot(x,35,1.2)).join(''))+glint(12,13,.72,mint)+glint(52,49,.78),
  // 36 午睡眼罩
  () => box(4,26,56,14,6,plum)+path('M8 30Q8 17 21 18H44Q57 17 56 31L54 41Q51 52 39 47L32 40 25 47Q12 52 10 41Z',lilac)+
    line('M15 32Q21 39 27 32 M37 32Q43 39 49 32 M17 35 15 38 M47 35 49 38',ink,2.5)+
    line('M29 11H36L29 17H36 M41 5H50L41 13H50',blue,2.4)+glint(12,15,.69),
  // 37 尖头笔帽
  () => tilt(29,path('M16 49 20 28 29 6Q32 1 35 6L44 28 48 49Z',mint)+
    path('M24 18 30 5Q32 2 34 5L40 18Z',gold,2)+line('M26 24 22 43',paper,3)+
    path('M40 23 48 25 50 40 46 42Z',steel,2)+oval(32,49,16,7,sky)+oval(32,49,11,4,ink,1.5))+glint(13,18,.85),
  // 38 绘图手套
  () => tilt(10,path('M14 45 5 29Q4 24 9 23L18 31 16 13Q16 7 23 9L27 27 27 7Q31 2 35 7L36 26 40 11Q46 7 48 13L45 30 51 20Q57 18 58 24L51 44 43 54H22Z','#ffceac')+
    path('M19 38 33 42 38 31 40 11Q46 7 48 13L45 30 51 20Q57 18 58 24L51 44 43 54H22Z','#496397',2.2)+
    box(20,48,26,10,3,blue)+line('M45 30 42 37 M26 53H34',paper,2.2))+glint(11,12,.75),
  // 39 彩虹油墨
  () => bottle(sky,plum)+[red,gold,mint,blue].map((color,i)=>line(`M16 ${48+i*2}Q30 ${13+i*6} 48 ${48+i*2}`,color,4)).join('')+
    drop(48,18,.82,pink)+glint(11,23,.8),
  // 40 厚壳笔记本
  () => tilt(-12,box(10,9,46,49,5,ink)+box(11,43,42,12,3,paper,2)+line('M17 49H49 M20 52H43',steel,1.5)+
    box(8,5,46,41,4,blue,3)+box(8,6,10,40,3,'#315991',2)+box(23,14,23,15,2,paper,2)+line('M28 19H41 M28 24H36')+
    path('M35 46H44V60L40 56 35 60Z',red,2)+line('M50 9V42',gold,3)),
  // 41 折纸飞机
  () => path('M5 26 59 7 43 55 29 40 19 48 18 34Z',paper)+path('M18 34 59 7 26 36 19 48Z',sky,2.3)+
    path('M26 36 43 55 59 7Z','#b7e8ff',2.2)+path('M19 48 26 36 30 40Z',blue,2)+
    line('M7 45 11 41 M10 56 14 52 M25 55 31 49',mint,3)+glint(11,14,.8)
];

const markup = art.map(draw => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${draw()}</svg>`);
export function itemIcon(item) {
  const index = item?.icon;
  return markup[Number.isInteger(index) && index >= 0 && index < markup.length ? index : 0];
}
