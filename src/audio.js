// A tiny local instrument rack: rubber-band bass, music-box tines, paper and graphite.
// Nothing connects to an output device until a user gesture unlocks the context.
export const voiceLimit=12;
const gaps={scratch:.26,turn:.34,tip:.073,brace:.1,hurt:.2,kill:.095,crit:.108,ink:.13,shot:.16,erase:.19,rubber:.12,boom:.16,xp:.13,pickup:.14,level:.42,clear:.8,boss:.55,click:.055,refresh:.2,dash:.18,pass:1,win:1,loss:1};
const tunes={
  boss:[196,146.83,98],clear:[392,523.25,659.25],level:[587.33,739.99,880,1174.66],
  win:[523.25,659.25,783.99,1046.5,987.77,1046.5],loss:[440,392,329.63,293.66,261.63],
  purchase:[1046.5,1567.98,2093],pass:[523.25,783.99,1046.5],refresh:[440,587.33,659.25]
};
const lead=[
 [76,0,79,81,0,79,76,0],[74,0,72,0,0,67,69,72],[74,76,0,79,0,76,74,0],[69,0,67,0,0,0,72,74],
 [76,0,79,0,81,0,84,83],[81,79,0,76,0,72,74,0],[77,0,76,74,0,69,71,74],[72,0,0,0,0,0,67,0]
];
const harmony=[[48,55,64],[45,52,60],[41,48,57],[43,50,59],[48,55,64],[45,52,60],[41,48,57],[43,50,59]];
const hz=n=>440*Math.pow(2,(n-69)/12);
export function createAudio(prefs){
  let ctx,music,sfx,noise,next=0,step=0,active=0,peak=0,quiet=false;
  const last=new Map();
  function sync(){
    if(!ctx)return;
    music.gain.setTargetAtTime(prefs.music&&!quiet?prefs.musicVolume/100:0,ctx.currentTime,.025);
    sfx.gain.setTargetAtTime(prefs.sound&&!quiet?prefs.soundVolume/100:0,ctx.currentTime,.015);
  }
  function unlock(){
    if(!window.AudioContext||(!prefs.music&&!prefs.sound))return;
    if(!ctx){
      try{ctx=new AudioContext()}catch{return}
      const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-17;limiter.knee.value=10;limiter.ratio.value=7;
      limiter.attack.value=.003;limiter.release.value=.17;limiter.connect(ctx.destination);
      music=ctx.createGain();sfx=ctx.createGain();music.gain.value=sfx.gain.value=0;music.connect(limiter);sfx.connect(limiter);
      noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.6),ctx.sampleRate);
      const a=noise.getChannelData(0);let seed=109;
      for(let i=0;i<a.length;i++){seed=seed*16807%2147483647;a[i]=seed/1073741824-1}
      sync();
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function voice(bus,at,len,volume,from,to,shape='sine',priority=false){
    if(active>=(priority?voiceLimit:8))return;
    const hiss=shape==='noise',source=hiss?ctx.createBufferSource():ctx.createOscillator(),amp=ctx.createGain();
    if(hiss){
      source.buffer=noise;const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.95;
      filter.frequency.setValueAtTime(from,at);filter.frequency.exponentialRampToValueAtTime(to,at+len);source.connect(filter);filter.connect(amp);
    }else{
      source.type=shape;source.frequency.setValueAtTime(from,at);source.frequency.exponentialRampToValueAtTime(to,at+len);
      source.connect(amp);
    }
    amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(volume,at+Math.min(.009,len*.18));
    amp.gain.exponentialRampToValueAtTime(.0001,at+len);amp.connect(bus);
    active++;peak=Math.max(peak,active);source.onended=()=>{active--;source.disconnect();amp.disconnect()};
    source.start(at);source.stop(at+len+.01);
  }
  function sound(id){
    if(!ctx||!prefs.sound||quiet||ctx.state==='closed')return false;
    const t=ctx.currentTime;if(t-(last.get(id)??-100)<(gaps[id]??.09))return false;
    last.set(id,t);
    const note=(from,to,len,vol,type='sine',delay=0)=>voice(sfx,t+delay,len,vol,from,to,type);
    if(tunes[id]){
      const seq=tunes[id];seq.forEach((f,i)=>{
        const gap=id==='purchase'?.049:id==='refresh'?.04:id==='loss'?.19:id==='win'?.125:.093;
        voice(sfx,t+i*gap,i===seq.length-1?.5:.22,.106,f,f*.997,id==='boss'?'triangle':'sine',true);
      });
      if(id==='purchase')note(800,240,.085,.15,'noise');
      if(id==='refresh')note(850,3600,.23,.11,'noise');
      return true;
    }
    switch(id){
      case 'scratch':note(2650,1190,.17,.038,'noise');note(1550,3230,.11,.029,'noise',.073);break;
      case 'turn':note(500,1560,.25,.027,'noise');note(760,650,.055,.023,'triangle');break;
      case 'tip':case 'brace':note(1030,360,.062,.054,'triangle');note(1900,460,.08,.066,'noise');break;
      case 'erase':case 'rubber':note(1250,220,.18,.12,'noise');note(760,1550,.11,.089,'noise',.062);break;
      case 'crit':note(980,1710,.12,.069);note(1410,1290,.17,.057,'sine',.035);break;
      case 'kill':note(478,152,.118,.079,'triangle');note(1530,530,.096,.099,'noise');break;
      case 'boom':note(184,58,.24,.12);note(1390,140,.3,.17,'noise');break;
      case 'ink':note(345,99,.13,.065);break;
      case 'xp':note(587,880,.085,.042);break;
      case 'pickup':note(1175,1190,.112,.041);note(1568,1550,.14,.032,'sine',.031);break;
      case 'hurt':note(248,82,.23,.13,'triangle');break;
      case 'shot':note(350,198,.11,.033,'triangle');break;
      case 'dash':note(600,3100,.19,.14,'noise');break;
      default:note(630,420,.082,.05,'triangle');
    }
    return true;
  }
  function tick(page,g){
    if(!ctx||ctx.state==='closed'||quiet)return;
    const t=ctx.currentTime;
    if(page==='play'&&g.finale===null&&prefs.sound){
      if((last.get('scratch')??-10)+.43<=t)sound('scratch');
    }
    if(!prefs.music||['pause','lost','won','dev'].includes(page)||g?.finale!=null){next=t+.12;return}
    if(next<t)next=t+.025;
    const beat=g?.boss&&page==='play'?.242:.305;
    while(next<t+.14){
      const bar=(step>>3)%8,i=step%8,melody=lead[bar][i],chord=harmony[bar];
      if(melody){const f=hz(melody);voice(music,next,.47,.078,f,f*.998);voice(music,next,.094,.016,f*2.005,f*2)}
      if(i%2===0){const f=hz(chord[i===0?0:i===4?1:2]);voice(music,next,.47,.074,f,f,'triangle')}
      if(i===2||i===6)voice(music,next,.09,.029,1600,650,'noise');
      step=(step+1)%64;next+=beat;
    }
  }
  return {unlock,sound,tick,sync,mute(value){quiet=value;sync()},get peak(){return peak},get active(){return active},get state(){return ctx?.state??'idle'}};
}
