'use strict';
// Orthographic projection of a cylindrical label. The top and foot are bare metal.
// Unroll the front from the photographed mock-up and build a continuous back print.
function spinCan(index,name,image,reduced){
 const viewer=document.querySelector('#rotate'),canvas=viewer.querySelector('canvas'),ctx=canvas.getContext('2d');
 const full=Math.PI*2,w=1188,mid=240,radius=189;
 let degree=0,target=0,drag=null,frame=0;
 const atlas=document.createElement('canvas');
 atlas.width=w;atlas.height=1024;
 const g=atlas.getContext('2d');
 function prepare(){
  const front=w/4,t=w/2;
  // Finish wraps past the edge, so the vertical join is outside the artwork.
  const color=['#fb5007','#133fd8','#df0355'][index];
  g.fillStyle=color;g.fillRect(0,0,w,1024);
  // Condensation on the reverse is fixed to the label, not the screen.
  let seed=7129;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let n=0;n<3900;n++){
   const x=t+rand()*t,y=36+rand()*942,r=.65+Math.pow(rand(),6)*5;
   const lens=g.createRadialGradient(x+r*.2,y-r*.4,0,x,y,r);
   lens.addColorStop(0,'#ffffff91');lens.addColorStop(.34,'#ffffff0c');
   lens.addColorStop(.7,'#1b0b2033');lens.addColorStop(.95,'#fff5e149');lens.addColorStop(1,'#fff0');
   g.fillStyle=lens;g.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let x=-front;x<front;x++){
   const a=Math.sin(x*full/w);
   g.globalAlpha=Math.min(1,Math.max(0,(front-Math.abs(x))/58));
   // Taper the shoulder and foot to keep the lettering aligned with the rim.
   g.drawImage(image,mid+162*a,28,1.15,76,x+front,28,1,76);
   g.drawImage(image,mid+radius*a,104,1.15,870,x+front,104,1,870);
  }
  g.globalAlpha=1;
  g.save();
  g.beginPath();g.rect(t,0,t,1024);g.clip();g.translate(t*1.5,0);
  g.fillStyle='#fff7df';g.textAlign='center';
  g.font='900 italic 118px Onest, sans-serif';g.fillText('VYZRO',0,310,460);
  g.font='800 32px Onest, sans-serif';g.fillText('E N E R G Y',0,370);
  g.fillRect(-168,420,336,3);
  g.font='850 italic 56px Onest, sans-serif';g.fillText(name.toUpperCase(),0,522,416);
  g.font='750 27px Onest, sans-serif';g.fillText('0'+(index+1)+'  /  03     •     330 ML',0,583);
  g.fillRect(-168,657,336,3);
  g.font='650 23px Onest, sans-serif';g.fillText('EVSHEM  /  CONCEPT',0,710);
  // Companion bands follow the rising lines on the front of the can.
  for(const [y1,y2,thick] of [[776,837,34],[808,890,19]]){
   g.beginPath();g.moveTo(-t/2,y1);g.lineTo(t/2,y2);g.lineTo(t/2,y2+thick);g.lineTo(-t/2,y1+thick);g.fill();
  }
  g.restore();
  // Feather the paint into the metallic top and base.
  g.globalCompositeOperation='destination-in';
  const fade=g.createLinearGradient(0,0,0,1024);
  for(const [y,a] of [[0,0],[36,0],[67,1],[961,1],[975,0],[1024,0]])fade.addColorStop(y/1024,'rgba(0,0,0,'+a+')');
  g.fillStyle=fade;g.fillRect(0,0,w,1024);
  g.globalCompositeOperation='source-over';
 }
 const map=Array.from({length:radius*2},(_,x)=>{
  const a=Math.asin((x-radius+.5)/radius);
  return w*.25+w*a/full;
 });
 const shine=ctx.createLinearGradient(mid-radius,0,mid+radius,0);
 [[0,'#1e122869'],[.07,'#55280919'],[.23,'#ffffff38'],[.38,'#ffffff06'],[.78,'#20031a12'],[.93,'#ffedcb23'],[1,'#1a081963']].forEach(([n,c])=>shine.addColorStop(n,c));
 function render(next){
  degree=next;
  const d=((next%360)+360)%360;
  ctx.clearRect(0,0,480,1024);ctx.drawImage(image,0,0,480,1024);
  if(d<.3||d>359.7)return;
  ctx.save();ctx.globalCompositeOperation='source-atop';
  const u=d*w/360;
  for(let x=0;x<map.length;x++){
   const tx=(map[x]+u)%w;
   const width=x===map.length-1?5:Math.max(1,map[x+1]-map[x]+.18);
   ctx.drawImage(atlas,Math.min(w-width,tx),36,width,939,x+mid-radius,36,1,939);
  }
  ctx.globalAlpha=Math.min(1,Math.min(d,360-d)/30);ctx.fillStyle=shine;ctx.fillRect(mid-radius,49,2*radius,920);
  ctx.restore();
 }
 function turn(by,front=false){
  cancelAnimationFrame(frame);
  const from=degree,start=performance.now();
  // Preserve every click if the next one comes before the animation ends.
  target=front ? Math.round(from/360)*360 : target+by;
  const distance=target-from;
  if(reduced||distance===0)return render(target);
  function animate(t){
   const p=Math.min(1,(t-start)/370);
   render(from+distance*(1-(1-p)**3));
   if(p<1)frame=requestAnimationFrame(animate);
  }
  frame=requestAnimationFrame(animate);
 }
 function setup(){
  if(!viewer.open)return;
  prepare();target=0;render(0);
  canvas.onpointerdown=e=>{
   if(!e.isPrimary)return;
   cancelAnimationFrame(frame);target=degree;drag={x:e.clientX,deg:degree};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
   if(drag){target=drag.deg+(drag.x-e.clientX)*250/canvas.clientWidth;render(target)}
  };
  canvas.onlostpointercapture=()=>{drag=null};
  for(const b of viewer.querySelectorAll('[data-turn]'))b.onclick=()=>turn(+b.dataset.turn);
  viewer.querySelector('#return-front').onclick=()=>turn(0,true);
  viewer.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-45:45)}
  };
  viewer.onclose=()=>{cancelAnimationFrame(frame);drag=null};
 }
 if(image.complete&&image.naturalWidth)setup();else image.addEventListener('load',setup,{once:true});
}

