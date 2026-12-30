'use strict';
// The sound envelope is read from the existing voice profiles in the game.
const samples=[['station','Ночной эфир'],['report','Сводка с моста'],['take','Прогноз погоды']];
let takeIndex=0,sampleTimer=0,scanTimer=0,roomTimer=0;
function refreshStation(){
 const playing=!!sampleTimer,button=act('preview');
 button.setAttribute('aria-pressed',String(playing));
 button.innerHTML='<span>'+(playing?'Ⅱ':'▶')+'</span> '+samples[takeIndex][1];
 $('#monitor-num').textContent=two(takeIndex+1)+' / 03';
 $('.monitor').classList.toggle('listening',playing);
 $('#monitor-caption').textContent=playing?lines[samples[takeIndex][0]][1]:'';
}
function endMonitor(){
 if(sampleTimer){clearTimeout(sampleTimer);sampleTimer=0;Sound.stop()}
 refreshStation();
}
function listenMonitor(){
 if(running||modal)return;
 if(sampleTimer)return endMonitor();
 const clip=samples[takeIndex][0];
 Sound.voice(clip);
 sampleTimer=setTimeout(endMonitor,lines[clip][2]*1000+350);
 refreshStation();
}
function skipTake(by){
 const resume=!!sampleTimer;
 endMonitor();takeIndex=(takeIndex+by+samples.length)%samples.length;
 if(resume)listenMonitor();else refreshStation();
}
function clearScan(){
 clearTimeout(scanTimer);
 stage.classList.remove('scanning');$('#scan-key').classList.remove('live');
}
function scanScene(){
 if(!running||dialogue||paused||modal||game.step>=12)return;
 clearScan();Sound.init();Sound.chime();
 void stage.offsetWidth;
 stage.classList.add('scanning');$('#scan-key').classList.add('live');
 scanTimer=setTimeout(clearScan,3900);
}
function announceRoom(index){
 const card=$('#room-card');clearTimeout(roomTimer);
 card.classList.remove('present');void card.offsetWidth;
 card.textContent='WNR-77   /   '+titles[index];card.classList.add('present');
 roomTimer=setTimeout(()=>card.classList.remove('present'),2900);
}
const cAir=$('#particles').getContext('2d'),vu=$('#vu').getContext('2d'),subtitleMeter=$('#levels').getContext('2d'),pulseArt=$('#pulse-art').getContext('2d');
const specks=Array.from({length:84},()=>({x:Math.random(),y:Math.random(),d:Math.random(),s:Math.random()*6.28}));
const streaks=Array.from({length:38},()=>({x:Math.random(),y:Math.random(),v:0,a:Math.random()*10,d:Math.random()}));
const glow=cAir.createRadialGradient(0,0,0,0,0,24);
glow.addColorStop(0,'#ffdf99');glow.addColorStop(.29,'#ed992f95');glow.addColorStop(1,'#ff804000');
function lamp(x,y,power,size){
 cAir.save();cAir.globalAlpha=power;cAir.translate(x,y);cAir.scale(size,size);cAir.fillStyle=glow;cAir.fillRect(-24,-24,48,48);cAir.restore();
}
function traceWave(ctx,t,level,red){
 const {width:w,height:h}=ctx.canvas;
 ctx.clearRect(0,0,w,h);
 ctx.beginPath();
 for(let x=0;x<w;x+=red?2:3){
  const r=x/w,mid=.47+.075*Math.sin(t*.86),mask=Math.exp(-(((r-mid)*4.1)**2));
  const wave=.52*Math.sin(x*.54+t*8)+.25*Math.sin(x*.84-t*11)+.23*Math.cos(x*.19+t*19);
  const env=red?mask*(.48+level*.52):(.28+.72*level)*(.55+.45*Math.cos(t*4+r*23));
  const y=h*.51+h*.5*env*wave;
  if(red){ctx.lineTo(x,y)}else{ctx.moveTo(x,h*.5);ctx.lineTo(x,y)}
 }
 ctx.strokeStyle=red?'#ed563e':'#ffb86e';ctx.lineWidth=red?4:2;ctx.stroke()
}
function resetAir(){
 cAir.clearRect(0,0,1280,720);subtitleMeter.clearRect(0,0,232,28);pulseArt.clearRect(0,0,364,400);
 traceWave(vu,2,.5,false);stage.style.removeProperty('--drift-x');stage.style.removeProperty('--drift-y');
}
let lookX=0,lookY=0;
document.addEventListener('pointermove',e=>{
 if(running||!pref.motion||modal||e.pointerType==='touch')return;
 lookX=(e.clientX/innerWidth-.5)*20;lookY=(e.clientY/innerHeight-.5)*12;
});
function renderAir(ms,dt,level){
 const t=ms*.001,room=+stage.dataset.room||0,roof=room===2,g=cAir;
 g.clearRect(0,0,1280,720);
 if(!running){
  stage.style.setProperty('--drift-x',(lookX+Math.sin(.31*t)*4)+'px');
  stage.style.setProperty('--drift-y',(lookY+Math.sin(.48*t)*2)+'px');
  const beat=sampleTimer?level:.18+.16*Math.sin(t*2)+.52*Math.pow(Math.max(0,Math.sin(t*1.75)),15);
  traceWave(vu,t,beat,false);traceWave(pulseArt,t,beat,true);
 }else if(dialogue)traceWave(subtitleMeter,t,level,false);
 if(running&&modal)return;
 // Raindrops collect, accelerate and leave faint trails on the studio windows.
 const w=room===1?305:366;
 g.lineCap='round';
 if(!roof){
  for(const p of streaks){
   p.a-=dt;
   if(p.a<0){p.v+=dt*(.13+p.d*.32);if(p.a<-.75){p.a=1+Math.random()*6;p.v*=.3}}
   p.y+=p.v*dt;p.v*=.982;
   if(p.y>1){p.y=0;p.v=0;p.x=Math.random()}
   let x=p.x*w+Math.sin(p.y*45+p.d)*1.2,y=p.y*(305-60*p.x);
   g.lineWidth=1.5*p.d+.4;g.strokeStyle='rgba(170,220,255,.17)';
   g.beginPath();g.moveTo(x,y);g.lineTo(x-.5,y-3-p.v*190);g.stroke();
   g.fillStyle='rgba(222,245,255,.43)';g.fillRect(x,y,1.6,1.8);
  }
  for(const p of specks){
   p.y=(p.y+1-dt*(.018+.02*p.d))%1;
   p.x=(p.x+dt*.015+1)%1;
   const x=p.x*1280,y=p.y*720+Math.sin(t+p.s)*9;
   const alpha=Math.max(.04,.9-Math.hypot((x-243)/382,(y-407)/260))*(.55+.33*Math.sin(t+p.s));
   g.fillStyle=`rgba(255,223,165,${alpha})`;
   g.beginPath();g.arc(x,y,.5+p.d*1.55,0,Math.PI*2);g.fill();
  }
  // A curl of steam rising above the coffee in Studio A.
  if(room===0){
   for(let k=0;k<8;k++){
    g.beginPath();
    for(let n=0;n<65;n+=2){
     const phase=t*1.3-n*.06+k*.22;
     g.lineTo(420+k*2+n*.19+Math.sin(phase)*n*.13,535-n+5*Math.sin(phase))
    }
    g.lineWidth=3;g.strokeStyle='#ffddba0d';g.stroke();
   }
   for(let i=0;i<8;i++){
    const energy=level*.78+.12+.14*Math.sin(i*3+t*4);
    lamp(459+70*i,510+Math.cos(i)*2,Math.min(.94,energy+.2),.88)
   }
  }else{
   lamp(863,391,.34+level*.5,.65);
   lamp(1155,274,.32+.24*Math.sin(t*2),.55)
  }
 }else{
  // Wind and moving reflections are restricted to the open roof.
  g.strokeStyle='#afc9e93d';g.lineWidth=1.1;
  for(const p of specks){
   if((p.y+=dt*(1.1+p.d))>1){p.y=0;p.x=Math.random()*1.23}
   const x=(p.x-.23*p.y)*1280,y=p.y*720;
   g.beginPath();g.moveTo(x,y);g.lineTo(x-5*p.d,y+19*p.d);g.stroke()
  }
  for(let i=0;i<17;i++){
   g.fillStyle=`rgba(248,74,44,${(.13+.09*Math.sin(t*3))*(1-i/22)})`;
   g.fillRect(920+Math.sin(2*t+i*32)*9,464+i*5,12+13*Math.sin(t*4+i*53),1.5)
  }
 }
}
resetAir();
