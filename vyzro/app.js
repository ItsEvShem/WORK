'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=(id,c='')=>`<svg class="${c}" aria-hidden="true"><use href="#${id}"/></svg>`;
const flavours=[
 {name:'Citrus Rush',brief:'Апельсин и лимон',copy:'Сочный апельсин, лимонная цедра<br>и звонкая кислинка.',notes:[2,5],fruit:[0,3],color:'#ff8934',alt:'Оранжевая'},
 {name:'Blue Drift',brief:'Голубика и лимон',copy:'Спелая голубика, капля лимона<br>и мягкое ягодное послевкусие.',notes:[4,2],fruit:[1,3],color:'#96cdff',alt:'Синяя'},
 {name:'Raspberry Pop',brief:'Малина и апельсин',copy:'Малиновое пюре, красный апельсин<br>и терпкая цитрусовая нота.',notes:[4,4],fruit:[0,2],color:'#ff95be',alt:'Розовая'}
];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const hero=$('.hero'), box=$('#box'), rotate=$('#rotate');
let current=0, stopped=motion.matches;
function applyMotion(){
 document.body.classList.toggle('still',stopped);
 $('#motion').setAttribute('aria-label',stopped?'Включить анимацию':'Приостановить анимацию');
 $('#motion').hidden=motion.matches;
}
applyMotion();
motion.addEventListener('change',()=>{stopped=motion.matches;applyMotion()});
$('#motion').onclick=()=>{stopped=!stopped;applyMotion()};
const ribbon=flavours.map(f=>`<span>${f.name} ${icon('spark')}</span>`).join('');
$('.ribbon>div').innerHTML=ribbon.repeat(8);
function meter(value){return `<span class="meter" role="meter" aria-label="Оценка" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${value}">${[1,2,3,4,5].map(n=>`<i class="${n<=value?'full':''}"></i>`).join('')}</span>`}
$('#range').innerHTML=flavours.map((f,i)=>`<article data-taste="${i}">
 <button class="shot" data-view="${i}" aria-label="Рассмотреть ${f.name}"><img loading="lazy" src="can${i}.webp" alt="">${icon('orbit')}</button>
 <h3>${f.name}</h3><p>${f.brief}</p>
 <div class="pair">Сладость${meter(f.notes[0])}</div>
 <div class="pair">Кислинка${meter(f.notes[1])}</div>
 <button class="pill" data-quick="${i}">В бокс ${icon('plus')}</button>
 </article>`).join('');
function taste(i){
 const index=(i+flavours.length)%flavours.length;
 if(index===current)return;
 const f=flavours[index];
 current=index;
 document.body.dataset.taste=index;
 $('meta[name="theme-color"]').content=f.color;
 $$('.swatches button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
 const main=$('.can img');
 main.src=`can${index}.webp`;
 main.alt=`${f.alt} банка VYZRO ${f.name} с каплями воды`;
 $$('.fruit img').forEach((im,k)=>im.src=`fruit${f.fruit[k]}.webp`);
 $$('h1 span').forEach((el,k)=>el.textContent=f.name.split(' ')[k]);
 $('.note').innerHTML=f.copy;
 $('#number').textContent='0'+(index+1);
 $('.bar').style.setProperty('--offset',index*100+'%');
 hero.classList.remove('switching');
 void hero.offsetWidth;hero.classList.add('switching');
}
const stage=$('.art');
let gesture,swiped=false;
stage.addEventListener('pointermove',e=>{
 if(!stopped&&e.pointerType==='mouse'){
  const r=stage.getBoundingClientRect();
  stage.style.setProperty('--dx',((e.clientX-r.left)/r.width-.5)*26+'px');
  stage.style.setProperty('--dy',((e.clientY-r.top)/r.height-.5)*19+'px');
 }
});
stage.onpointerleave=()=>{stage.style.setProperty('--dx','0px');stage.style.setProperty('--dy','0px')};
$('.exhibition').addEventListener('pointerdown',e=>{swiped=false;gesture=[e.clientX,e.clientY]});
$('.exhibition').addEventListener('pointerup',e=>{
 if(!gesture)return;
 const dx=e.clientX-gesture[0],dy=e.clientY-gesture[1];gesture=null;
 if(Math.abs(dx)>58&&Math.abs(dy)<Math.abs(dx)*.7){swiped=true;taste(current-Math.sign(dx))}
});
hero.onkeydown=e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();taste(current+(e.key==='ArrowLeft'?-1:1));
};
function spin(i){
 const f=flavours[i];
 $('#turn-title').textContent=f.name;
 rotate.dataset.taste=i;rotate.showModal();
 spinCan(i,f.name,$(`.swatches [data-choose="${i}"] img`),stopped);
}
const key='vyzro:mix:v1';
const sum=()=>counts.reduce((a,b)=>a+b,0);
const price=()=>limit===6?18000:15000;
const money=n=>n.toLocaleString('ru-RU')+' сум';
let limit=6,counts=[0,0,0];
function valid(items){
 return Array.isArray(items)&&items.length===4&&[6,12].includes(items[0])&&items.every(x=>Number.isInteger(x)&&x>=0)&&items[1]+items[2]+items[3]<=items[0];
}
function restore(){
 let saved;try{saved=JSON.parse(localStorage.getItem(key) ?? localStorage.getItem('rift:mix:v1'))}catch{}
 const shared=new URLSearchParams(location.search).get('mix');
 const parts=shared&&/^(6|12)-\d{1,2}-\d{1,2}-\d{1,2}$/.test(shared)?shared.split('-').map(Number):null;
 const selection=valid(parts)?parts:saved;
 if(valid(selection)){limit=selection[0];counts=selection.slice(1)}
}
restore();
function save(){
 try{localStorage.setItem(key,JSON.stringify([limit,...counts]))}catch{}
 if(location.search.includes('mix='))history.replaceState(null,'',location.pathname+location.hash);
}
function step(i,n,label){
 return `<button class="round" data-change="${i}" data-by="${n}" aria-label="${label} · ${flavours[i].name}">${icon(n>0?'plus':'minus')}</button>`;
}
$('#config').innerHTML=flavours.map((f,i)=>`<div class="config-row"><img alt="" src="can${i}.webp">
 <div><strong>${f.name}</strong><small>${f.brief}</small></div>
 <div class="step">${step(i,-1,'Убрать')}<b></b>${step(i,1,'Добавить')}</div>
 </div>`).join('');
function draw(message=''){
 const n=sum(),left=limit-n;
 for(const b of $$('[data-size]'))b.setAttribute('aria-pressed',String(limit===Number(b.dataset.size)));
 $$('.step').forEach((el,i)=>{
  el.firstElementChild.disabled=!counts[i];el.lastElementChild.disabled=!left;
  el.querySelector('b').textContent=counts[i];
 });
 $('#count').textContent=n;
 $('#amount').textContent=n+' из '+limit;
 $('#unit').textContent=money(price())+' за банку';
 $('#price').textContent=money(limit*price());
 $('#reset').disabled=n===0;
 $('#finish').disabled=!!left;
 $('#fill').textContent='Заполнить поровну';
 $('#hint').textContent=message||(left?'Свободных мест в боксе — '+left:'Бокс собран. Нажми на банку, чтобы её убрать.');
 const tray=$('#crates');tray.classList.toggle('long',limit===12);
 const slots=counts.flatMap((n,i)=>Array(n).fill(i));
 // Only replace changed positions, so existing cans stay still.
 while(tray.children.length>limit)tray.lastElementChild.remove();
 for(let s=0;s<limit;s++){
  const i=slots[s],prev=tray.children[s];
  if(prev&&prev.dataset.taste===(i===undefined?undefined:String(i)))continue;
  const el=document.createElement(i===undefined?'div':'button');
  el.className='space';
  if(i===undefined){el.innerHTML=icon('plus');el.setAttribute('aria-hidden','true')}
  else{
   el.dataset.taste=i;el.dataset.change=i;el.dataset.by=-1;
   el.setAttribute('aria-label','Убрать '+flavours[i].name+' из бокса');
   el.innerHTML=`<img src="can${i}.webp" alt="">`;
  }
  if(prev)prev.replaceWith(el);else tray.appendChild(el);
 }
}
draw();
function overview(){
 const n=sum(),complete=n===limit;
 $('#receipt').innerHTML=`<h2 id="box-title">Твой бокс</h2>
 <p>${n?`В наборе ${n} из ${limit} · 330 мл`:'Выбери вкусы в конструкторе, чтобы собрать первый набор.'}</p>
 ${flavours.map((f,i)=>!counts[i]?'':`<div class="config-row"><img src="can${i}.webp" alt=""><div><strong>${f.name}</strong>${counts[i]} × ${money(price())}</div><b>${money(counts[i]*price())}</b></div>`).join('')}
 <div class="summary">${complete?'Итого':'Цена полного бокса'} <strong>${money(limit*price())}</strong></div>
 ${complete?`<button class="pill dark" id="share">Скопировать ссылку ${icon('arrow','diagonal')}</button><input hidden readonly aria-label="Ссылка на бокс"><p role="status" id="copied"></p>`:''}
 <button class="pill" data-edit="yes">${complete?'Изменить состав':'Перейти к конструктору'}</button>
 <p>Демонстрация · Без оформления заказа и оплаты.</p>`;
 if(complete)$('#share').onclick=async()=>{
  const url=new URL(location.href);
  url.search='';url.hash='mix';url.searchParams.set('mix',[limit,...counts].join('-'));
  try{await navigator.clipboard.writeText(url.href);$('#copied').textContent='Ссылка скопирована. В ней сохранён состав бокса.'}
  catch{const field=$('#receipt input');field.hidden=false;field.value=url.href;field.select();$('#copied').textContent='Скопируй выделенную ссылку.'}
 };
 box.showModal();box.scrollTop=0;
}
function toMix(){if(box.open)box.close();$('#mix').scrollIntoView()}
$('#fill').onclick=()=>{counts=counts.map(()=>limit/3);save();draw('Поровну каждого вкуса. Состав можно изменить.')};
$('#reset').onclick=()=>{counts=[0,0,0];save();draw()};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled)return;
 const a=b.dataset;
 if(a.close!=null)return b.closest('dialog').close();
 if(a.choose!=null)return taste(+a.choose);
 if(a.dir)return taste(current+Number(a.dir));
 if(a.show==='rotate'&&!swiped)return spin(current);
 if(a.view!=null)return spin(+a.view);
 if(a.show==='box')return overview();
 if(a.edit)return toMix();
 if(a.size){
  const size=Number(a.size);
  if(sum()>size)return draw('Чтобы выбрать маленький бокс, оставь до 6 банок.');
  limit=size;save();draw();
 }
 if(a.quick!=null||a.change!=null){
  const i=Number(a.quick??a.change),by=Number(a.by||1);
  if(by>0&&sum()>=limit){overview();return}
  if(counts[i]+by<0)return;
  counts[i]+=by;
  save();draw();
  if(a.quick!=null)toMix();
 }
});
for(const d of [box,rotate])d.onclick=e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
};

