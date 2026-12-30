'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const svg=(n,cl='')=>`<svg class="${cl}" aria-hidden="true"><use href="#${n}"/></svg>`;
const dishes=[
 ['Буррата с томатами','Сладкие томаты, базилик, буррата и оливковое масло','240 г',82,1],
 ['Брускетта','Поджаренный хлеб на закваске с томатами, чесноком и базиликом','180 г',43,1],
 ['Фокачча и оливки','Тёплая фокачча с розмарином, морская соль, зелёные оливки','220 г',39,1],
 ['Маргарита','Томатный соус, моцарелла, базилик и бортик с дымком','420 г',89,3],
 ['Равиоли с рикоттой','Домашнее тесто, рикотта, шалфей и сливочное масло','260 г',79,2],
 ['Паппарделле с рагу','Широкая паста, томлёная говядина, томаты и пармезан','310 г',96,2],
 ['Тирамису','Савоярди, крем из маскарпоне, эспрессо и какао','150 г',48,4],
 ['Сорбет в лимоне','Лимонный сок, цедра, сахар и листочек мяты','130 г',39,4],
 ['Лимонад Cedravella','Свежий лимон, мята, сироп и газированная вода со льдом','400 мл',29,4],
 ['Спагетти аль лимоне','Свежая паста, цедра лимона, пармезан, сливочное масло и базилик','280 г',75,2]
].map(([name,desc,size,price,group],id)=>({name,desc,size,price,group,id}));
const order=[9,0,3,6,1,2,4,5,7,8], filters=['Выбор шефа','Закуски','Паста','Пицца','Десерты и напитки','Все блюда'];
const panel=$('#panel'),content=$('#content'),cash=n=>(n*1000).toLocaleString('ru-RU')+' сум';
let tab=0,view='',slide=0,cart=Array(10).fill(0);
try{
 const saved=JSON.parse(localStorage.getItem('cedravella:menu') ?? localStorage.getItem('limone:menu'));
 if(Array.isArray(saved)&&saved.length===10&&saved.every(x=>Number.isInteger(x)&&x>=0&&x<=20))cart=saved;
}catch{}
const total=()=>cart.reduce((v,q,i)=>v+q*dishes[i].price,0);
const img=i=>`<img loading="lazy" class="${i===9?'pasta':''}" alt="" src="${i===9?'mobile':'food'+i}.webp">`;
const btn=(cmd,label,cl='btn')=>`<button class="${cl}" data-action="${cmd}">${label}</button>`;
function stepper(id){
 const q=cart[id],n=dishes[id].name;
 return `<div class="count" data-count="${id}">${q?`<button class="round" aria-label="Убрать порцию · ${n}" data-action="minus" data-id="${id}">${svg('minus')}</button><b>${q}</b>`:''}<button class="round" aria-label="Добавить порцию · ${n}" data-action="plus" data-id="${id}" ${q===20?'disabled':''}>${svg('plus')}</button></div>`;
}
function showCount(){
 const q=cart.reduce((v,n)=>v+n,0);
 $('.bill span').textContent=$('.bell b').textContent=q;
 $('.bell b').hidden=!q;
 $('.bell').setAttribute('aria-label','Мой ужин, порций '+q);
}
function drawMenu(){
 $('#filters').innerHTML=filters.map((name,i)=>`<button data-tab="${i}" aria-pressed="${tab===i}">${name}</button>`).join('');
 const ids=tab===0?order.slice(0,4):order.filter(i=>tab===5||dishes[i].group===tab);
 $('#cards').innerHTML=ids.map((i,k)=>{
  const d=dishes[i];
  return `<article class="card" style="animation-delay:${k*.036}s">
  <button class="card-top" data-action="info" data-id="${i}"><span class="frame">${img(i)}</span><span class="card-title">${d.name}</span></button>
  <p>${d.desc}</p><div class="card-bottom">${cash(d.price)}${stepper(i)}</div></article>`;
 }).join('');
 showCount();
}
function show(next,html,keep=false){
 const y=panel.scrollTop;
 view=next;content.innerHTML=html;
 if(!panel.open)panel.showModal();
 if(!keep){$('#panel-title').tabIndex=-1;$('#panel-title').focus({preventScroll:true})}
 panel.scrollTop=keep?y:0;
}
function title(t){return `<h2 id="panel-title">${t}</h2>`}
function detail(id){
 const d=dishes[id];
 show('detail',`<div class="detail">${img(id)}</div><div class="eye">${filters[d.group]} · ${d.size}</div>${title(d.name)}
 <p class="sub">${d.desc}</p><div class="amount"><strong>${cash(d.price)}</strong>${stepper(id)}</div>
 ${btn('list','Мой ужин '+svg('dish'))}${btn('close','Вернуться','btn outline')}`);
}
function rows(edit){
 return order.filter(i=>cart[i]).map(i=>`<div class="row">${img(i)}<div><strong>${dishes[i].name}</strong><p>${cart[i]} × ${cash(dishes[i].price)}</p></div>${edit?stepper(i):`<strong>${cash(cart[i]*dishes[i].price)}</strong>`}</div>`).join('')+
 `<div class="amount"><span>Итого за блюда</span><strong>${cash(total())}</strong></div>`;
}
function list(keep=false){
 const active=!!total();
 show('list',`${title('Мой <em>ужин</em>')}${active?rows(true):'<p>Здесь появятся блюда, которые вы добавите кнопкой «+» в меню.</p>'}
 ${btn('menu',active?'Добавить блюда':'Открыть меню',active?'btn outline':'btn')}${btn('book','Выбрать столик '+svg('date'),active?'btn':'btn outline')}<p class="sub">Это план вашего ужина. Выбор хранится в этом браузере, заказ в ресторан не отправляется.</p>`,keep);
}
function change(id,q){
 cart[id]=Math.min(20,Math.max(0,cart[id]+q));
 try{localStorage.setItem('cedravella:menu',JSON.stringify(cart))}catch{}
 $$(`[data-count="${id}"]`).forEach(el=>el.outerHTML=stepper(id));
 showCount();
 if(panel.open&&view==='list')list(true);
 const holder=(panel.open?content:$('#cards')).querySelector(`[data-count="${id}"]`);
 if(holder) (holder.querySelector(`[data-action="${q>0?'plus':'minus'}"]:enabled`)||holder.querySelector('button:enabled'))?.focus({preventScroll:true});
 else if(panel.open)$('#panel-title').focus({preventScroll:true});
 $('#notice').textContent=`${dishes[id].name}, порций ${cart[id]}. Всего ${cash(total())}`;
}
const tables=[['У окна слева',2],['У центрального окна',4],['У окна справа',2],['Тихий уголок',2],['В центре зала',4],['У оливы',6]];
const format=(d,options)=>d.toLocaleDateString('ru-RU',{...options,timeZone:'Asia/Tashkent'});
const dateLabel=t=>format(new Date(t),{day:'numeric',month:'long'});
const shortTime=t=>new Date(t).toLocaleTimeString('ru-RU',{timeZone:'Asia/Tashkent',hour:'2-digit',minute:'2-digit'});
const dayMs=86400000;
const booking={guests:2,day:0,time:0,seat:-1};
function week(){
 const now=Date.now(),midnight=Math.floor((now+18e6)/dayMs)*dayMs-18e6;
 const start=now+1800000>midnight+21*36e5?midnight+dayMs:midnight;
 return Array.from({length:7},(_,i)=>start+i*dayMs);
}
const slots=day=>[12,13,14,15,16,17,18,18.5,19,19.5,20,21].map(h=>day+h*36e5);
function available(time,i){
 const {guests}=booking;
 if(time<Date.now()+1800000||guests>tables[i][1])return false;
 const stamp=Math.round(time/18e5);
 // Stable illustrative occupancy for this sitting, without a booking server.
 return (stamp+3*i+Math.floor(stamp/31))%7!==0;
}
function canSit(t){return tables.some((_,i)=>available(t,i))}
function plan(keep=false){
 const b=booking,days=week();
 if(!days.includes(b.day)||!slots(b.day).some(canSit))b.day=days.find(d=>slots(d).some(canSit));
 const times=slots(b.day);
 if(!times.includes(b.time)||!canSit(b.time))b.time=times.find(t=>canSit(t)&&shortTime(t)==='19:00')||times.find(canSit);
 if(b.seat>=0&&!available(b.time,b.seat))b.seat=-1;
 const options=(field,values,label,ok=()=>true)=>values.map(v=>`<button data-field="${field}" data-value="${v}" class="choice" aria-pressed="${v===b[field]}" ${ok(v)?'':'disabled'}>${label(v)}</button>`).join('');
 show('plan',`<div class="eye">Cedravella · Ташкент</div>${title('Выбрать <em>столик</em>')}
 <small>Демобронирование. Время местное, столик на два часа.</small>
 <label class="field">Гостей</label><div class="options" role="group" aria-label="Количество гостей">${options('guests',[1,2,3,4,5,6],String)}</div>
 <span class="field">Дата · ${dateLabel(b.day)}</span><div class="options" id="days" role="group" aria-label="Дата">${options('day',days,v=>`<small>${format(new Date(v),{weekday:'short'})}</small>${format(new Date(v),{day:'numeric'})}`,d=>slots(d).some(canSit))}</div>
 <span class="field">Начало</span><div class="options" id="times" role="group" aria-label="Время">${options('time',times,shortTime,canSit)}</div>
 <span class="field">Зал ${b.seat>=0?'· '+tables[b.seat][0]:''}</span>
 <div class="floor" role="group" aria-label="Схема зала">${tables.map(([place,n],i)=>`<button class="table" data-field="seat" data-value="${i}" ${available(b.time,i)?'':'disabled'} aria-pressed="${i===b.seat}" aria-label="Стол ${i+1}, ${place}, мест ${n}">№ ${i+1}<small>${n} ${n===6?'мест':'места'}</small></button>`).join('')}</div>
 <div class="legend">Серым отмечены занятые или слишком маленькие столы</div>
 ${total()?btn('list','Мой ужин · '+cash(total()),'link'):''}
 <button class="btn" data-action="summary" ${b.seat<0?'disabled':''}>${b.seat<0?'Укажите столик на схеме':'Посмотреть план ужина '+svg('arrow')}</button>`,keep);
}
function summary(){
 const b=booking;
 if(b.seat<0||!available(b.time,b.seat)){b.seat=-1;plan();return}
 show('summary',`<div class="eye">Trattoria Cedravella</div>${title('План <em>ужина</em>')}<p class="sub">Это демонстрация. Столик не забронирован, заявка не отправлена.</p>
 <div class="summary"><strong>${dateLabel(b.day)} · ${shortTime(b.time)} – ${shortTime(b.time+72e5)}</strong>Ташкент · Гостей — ${b.guests}<br>Стол № ${b.seat+1} · ${tables[b.seat][0]}</div>
 ${total()?rows(false):''}${btn('list',total()?'Изменить блюда':'Добавить блюда','link')}
 ${btn('print','Печать / сохранить в PDF')}${btn('book','Изменить столик','btn outline')}`);
}
const slides=['Спагетти аль лимоне','Паста ручной работы','Зал траттории'];
function go(n){
 slide=(n+3)%3;
 $$('.slides picture').forEach((el,i)=>el.classList.toggle('active',i===slide));
 $('.arrows small').textContent='0'+(slide+1);
 $('.track').style.setProperty('--pos',slide*100+'%');
 $('#caption span').textContent=slides[slide];
}
function nav(open){
 $('.burger').setAttribute('aria-expanded',String(open));$('#links').classList.toggle('open',open);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(e.target.closest('.burger'))return nav(!$('#links').classList.contains('open'));
 nav(false);
 if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}
 if(!b||b.disabled)return;
 const {action,id,field,value}=b.dataset;
 if(b.dataset.tab!=null){tab=+b.dataset.tab;drawMenu();$(`[data-tab="${tab}"]`).focus({preventScroll:true});return}
 if(field){
  booking[field]=+value;
  if(field!=='seat')booking.seat=-1;
  if(field==='day')booking.time=0;
  plan(true);$(`[data-field="${field}"][data-value="${value}"]`)?.focus({preventScroll:true});return;
 }
 switch(action){
  case 'prev':go(slide-1);break;
  case 'next':go(slide+1);break;
  case 'slide-link': if(slide)location.hash=slide===1?'about':'tables';else detail(9);break;
  case 'signature':detail(9);break;
  case 'close':panel.close();break;
  case 'menu':panel.close();$('#menu').scrollIntoView();break;
  case 'info':detail(+id);break;
  case 'plus':case 'minus':change(+id,action==='plus'?1:-1);break;
  case 'book':plan();break;
  case 'list':list();break;
  case 'summary':summary();break;
  case 'print':window.print();break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')nav(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))nav(false)});
let touch;
$('.hero').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
$('.hero').addEventListener('touchend',e=>{
 if(!touch)return;
 const pt=e.changedTouches[0],dx=pt.clientX-touch.clientX;
 if(Math.abs(dx)>60&&Math.abs(dx)>1.3*Math.abs(pt.clientY-touch.clientY))go(slide-Math.sign(dx));
 touch=null;
},{passive:true});
drawMenu();

