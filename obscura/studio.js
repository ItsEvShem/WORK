'use strict';
const $ = q => document.querySelector(q);
const $$ = q => Array.from(document.querySelectorAll(q));
const icon = (id, cls='') => `<svg aria-hidden="true" class="${cls}"><use href="#${id}"/></svg>`;
const num = n => String(n).padStart(2,'0');
const money = n => (n*1000).toLocaleString('ru-RU') + ' сум';
const pressed = val => `aria-pressed="${!!val}"`;
const shots = [
  {id:'amber',title:'Тёплая тень',type:0,light:1,focus:68,alt:'Портрет с закрытыми глазами в луче золотого света'},
  {id:'silk',title:'Красный шёлк',type:1,light:1,focus:87,alt:'Модель в летящем красном платье на бордовом фоне'},
  {id:'stone',title:'Камень и стекло',type:2,light:1,focus:86,alt:'Стеклянный флакон на фактурном камне в солнечных бликах'},
  {id:'pause',title:'Пауза',type:0,light:0,focus:50,alt:'Чёрно-белый мужской портрет крупным планом'},
  {id:'gold',title:'Жидкое золото',type:2,light:1,focus:50,alt:'Золотые серьги на складках бордового атласа'},
  {id:'cut',title:'Линия кроя',type:1,light:0,focus:50,alt:'Модель в строгом чёрном костюме на светлом фоне'}
];
const rooms = [
  {name:'Loft',file:'loft',size:52,price:250,alt:'Зал с широким окном и рулонным фоном',text:'Высокое окно и тёмный пол. Для мягкого портрета ставим кресло у окна, для делового — разворачиваем белый фон и включаем софтбокс.'},
  {name:'Forma',file:'white',size:84,price:350,alt:'Большая белая циклорама с подвесной системой света',text:'Широкая белая циклорама и подвесной свет. Здесь можно пройти несколько шагов в кадре, поймать движение платья или снять лукбук в полный рост.'},
  {name:'Noir',file:'noir',size:38,price:300,alt:'Затемнённый павильон с предметным светом и лампой',text:'Чёрные шторы убирают лишние отражения. Узкий луч отделяет стекло от фона, а мягкие источники проявляют фактуру металла и ткани.'}
];
const lights = [
  {name:'Мягкий',file:'soft',paint:'#ebdfcc',text:'Большой рассеиватель сглаживает тени. На первый план выходят взгляд и естественный оттенок кожи.'},
  {name:'Контрастный',file:'hard',paint:'linear-gradient(115deg,#e9af69 47%,#452a21 51%)',text:'Узкий луч сбоку подчёркивает скулы и фактуру кожи. Половина лица остаётся в глубокой тени.'},
  {name:'Цветной',file:'gel',paint:'linear-gradient(120deg,#ec4927 25%,#285df2 75%)',text:'Тёплый источник рисует лицо, синий отделяет контур от фона. Смешение оттенков видно в полутенях.'}
];
// All rates are illustrative and stored in thousands of UZS.
const packages = [
  {name:'Портрет',desc:'Один человек, до двух образов',min:1,frames:8,price:600,room:0,shot:0},
  {name:'Мода',desc:'Лукбук или съёмка коллекции',min:2,frames:16,price:1200,room:1,shot:1},
  {name:'Предметы',desc:'До пяти предметов за сессию',min:2,frames:10,price:1050,room:2,shot:2}
];
const team = [{name:'Мира',desc:'Мягкие тени и естественные оттенки',price:0},{name:'Тимур',desc:'Графичный свет и насыщенный цвет',price:150}];
const options = [{name:'Ещё 5 кадров с ретушью',price:200},{name:'Обработка за 48 часов',price:300},{name:'Визажист на площадке',price:350}];
const $panel=$('#panel'), $inside=$('#inside');
let galleryType='all', coverIndex=0, currentRoom=0, currentLight=1, viewIndex=0, viewList=[], fromSaved=false;
let favs=[],toastTimer, step=0;
const favKey='obscura:refs:1';
try {
  const ids=JSON.parse(localStorage.getItem(favKey));
  if(Array.isArray(ids)) favs=shots.map(s=>s.id).filter(id=>ids.includes(id));
} catch {}
function notify(text){
  const el=$panel.open?$("#panel-toast"):$("body > .toast");
  el.textContent=text;
  el.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{el.hidden=true},2600);
}
function mode(title, cls, html, reset=true){
  const scroll=$inside.scrollTop;
  $panel.className=cls;
  $('#panel-title').textContent=title;
  $inside.innerHTML=html;
  $('#panel-toast').hidden=true;
  if(!$panel.open) {menu(false);$panel.showModal()}
  $inside.scrollTop=reset?0:scroll;
  if(reset) $panel.querySelector('[data-action=close]').focus({preventScroll:true});
}
function menu(open){
  $('#mast').classList.toggle('open',open);
  $('.menu').setAttribute('aria-expanded',String(open));
  $('.menu').setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
}
function setCover(i){
  coverIndex=(i+3)%3;
  $$('.visuals img').forEach((el,k)=>el.classList.toggle('active',k===coverIndex));
  $$('.miniatures button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===coverIndex)));
  $('.counter b').textContent=num(coverIndex+1);
  $('.counter').style.setProperty('--progress',(coverIndex+1)/3);
  $('#slide-name').textContent=shots[coverIndex].alt;
}
function swipe(element,handler){
  let start;
  element.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  element.addEventListener('touchend',e=>{
    if(!start||e.changedTouches.length!==1)return;
    const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(x)>58&&Math.abs(x)>Math.abs(y)*1.7)handler(x>0?-1:1);
  },{passive:true});
}
function thumb(s,cls=''){
  return `<img class="${cls}" src="media/${s.id}.webp" alt="${s.alt}" style="--focus:${s.focus}%" loading="lazy">`;
}
function tile(i){
  const s=shots[i];
  return `<article class="tile"><button class="tile-open" data-action="view" data-id="${i}" aria-label="Открыть кадр «${s.title}»">
    <span class="tile-photo">${thumb(s)}</span><span class="tile-name"><b>${s.title}</b><small>${packages[s.type].name}</small></span></button>
    <button class="like" data-action="like" data-id="${i}">${icon('heart')}</button></article>`;
}
const selected=()=>shots.map((s,i)=>i).filter(i=>favs.includes(shots[i].id));
const filtered=()=>[3,1,2,4,5,0].filter(i=>galleryType==='all'||shots[i].type===+galleryType);
function refreshFavs(){
  $('.collection span').hidden=!favs.length;
  $('.collection span').textContent=favs.length;
  $('#fav-num').textContent='('+favs.length+')';
  $('.collection').setAttribute('aria-label','Избранное, кадров — '+favs.length);
  $$('[data-action=like]').forEach(el=>{
    const s=shots[+el.dataset.id],on=favs.includes(s.id);
    el.classList.toggle('liked',on);
    el.setAttribute('aria-pressed',String(on));
    el.setAttribute('aria-label',(on?'Убрать из подборки':'Сохранить кадр')+' «'+s.title+'»');
  });
}
function gallery(id){
  galleryType=id;
  $$('[data-action=filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===String(id))));
  $('#frames').innerHTML=filtered().map(tile).join('');
  refreshFavs();
}
function like(i){
  const s=shots[i],on=favs.includes(s.id);
  if(on)favs=favs.filter(id=>id!==s.id);else favs.push(s.id);
  let stored=true;
  try {localStorage.setItem(favKey,JSON.stringify(favs))}catch{stored=false}
  if($panel.open&&$panel.classList.contains('favorites')) saved();
  refreshFavs();
  notify((on?'Кадр убран из подборки':'Кадр добавлен в подборку')+(stored?'':' · Только в этой вкладке'));
}
function saved(){
  const items=selected();
  mode('Моя подборка','favorites',items.length?
    `<div class="saved-grid">${items.map(tile).join('')}</div>
     <div class="actions-end"><p>Подборка войдёт в ваш план съёмки.</p><button class="cta ink" data-action="board-book">Собрать съёмку ${icon('up-right')}</button></div>`:
    `<div class="empty">${icon('heart')}<h3>Какие кадры вам близки?</h3><p>Нажмите на сердце в портфолио. Избранные кадры останутся здесь как ориентир для фотографа.</p><a href="#works" data-action="close" class="cta ink">Выбрать кадры ${icon('arrow')}</a></div>`);
  refreshFavs();
}
function view(i){
  viewIndex=i;
  const s=shots[i];
  mode(s.title,'photo',`<div class="viewer">
    <img src="media/${s.id}.webp" alt="${s.alt}">
    ${viewList.length>1?`<button data-action="view-prev" class="round" aria-label="Предыдущее фото">${icon('arrow','prev')}</button>
    <button data-action="view-next" class="round" aria-label="Следующее фото">${icon('arrow')}</button>`:''}
    </div>
    <div class="toolbar"><div>${fromSaved?'<button class="plain-link" data-action="saved">К подборке</button>':packages[s.type].name} <span>${num(viewList.indexOf(i)+1)} / ${num(viewList.length)}</span></div>
    <div class="row-btns"><button class="round" data-action="like" data-id="${i}">${icon('heart')}</button>
    <button class="cta ivory" data-action="view-book">Хочу такой кадр ${icon('up-right')}</button></div></div>`);
  refreshFavs();
}
function moveView(d){view(viewList[(viewList.indexOf(viewIndex)+d+viewList.length)%viewList.length])}
function chooseRoom(i){
  currentRoom=i;
  const r=rooms[i];
  $('#room-image').src='media/'+r.file+'.avif';$('#room-image').alt=r.alt;
  $$('[data-action=room]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  $('#room-text').innerHTML=`<p class="eyebrow">Зал ${num(i+1)} · ${r.size} м²</p><h3>${r.name}</h3><p>${r.text}</p>
  <div class="room-rate">${money(r.price)} / час</div>
  <button class="cta ink" data-action="room-book">Выбрать зал ${icon('up-right')}</button>`;
}
function chooseLight(i){
  currentLight=i;
  const l=lights[i];
  $$('[data-action=light]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  $$('.comparison img').forEach(el=>el.src='media/'+l.file+'.webp');
  $('.after').alt='Портрет · '+l.name.toLowerCase()+' свет';
  $('#light-text').textContent=l.text;
}
const dot=l=>`<i class="swatch" style="--light:${l.paint}"></i>`;
$('#light-tabs').innerHTML=lights.map((l,i)=>`<button data-action="light" data-id="${i}">${dot(l)} ${l.name}</button>`).join('');
$('#room-tabs').innerHTML=rooms.map((r,i)=>`<button data-action="room" data-id="${i}">${r.name}</button>`).join('');
$('.comparison input').addEventListener('input',e=>$('.comparison').style.setProperty('--split',e.target.value+'%'));
const firstPrice=i=>packages[i].price+rooms[0].price*packages[i].min;
$('#rates').innerHTML=packages.map((p,i)=>`<button class="rate" data-action="package" data-id="${i}">
  <span class="index">${num(i+1)}</span><span class="type">${p.name}</span>
  <span class="quiet">${p.min} ч · ${p.frames} фото с ретушью</span><b>от ${money(firstPrice(i))}</b><span class="round">${icon('up-right')}</span></button>`).join('');
gallery('all');chooseRoom(0);chooseLight(1);

const localeDate=(time,opts)=>new Intl.DateTimeFormat('ru-RU',{timeZone:'UTC',...opts}).format(time);
const dayMs=86400000;
const localDay=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',year:'numeric'});
function today(){
  const [d,m,y]=localDay.format(new Date()).split('.').map(Number);
  return Date.UTC(y,m-1,d);
}
const monthOf=t=>new Date(t).setUTCDate(1);
const showDate=t=>localeDate(t,{day:'numeric',month:'long',year:'numeric'});
const showTime=t=>num(t)+':00';
let plan,month,hasDraft=false;
function changeMonth(next){
  month=monthOf(next);
  plan.date=null;
  plan.time=null;
  builder(true);
}
function updateSelection(key,value){
  if(!hasDraft){start({[key]:value});return}
  if(key==='room'&&plan.room!==value)plan.time=null;
  plan[key]=value;
  step=0;
  builder();
}
function start({type=0,room,light,frame}={}){
  plan={type,room:room??packages[type].room,light:light??(type===0?0:1),frame,person:0,hours:packages[type].min,addons:[],date:null,time:null};
  month=monthOf(today()+dayMs);
  hasDraft=true;
  step=0;
  builder();
}
const items=()=>{
  const p=packages[plan.type];
  return [
    [p.name+' · '+p.min+' ч',p.price],
    ...(plan.hours>p.min?[['Доп. время фотографа',(plan.hours-p.min)*250]]:[]),
    ['Зал '+rooms[plan.room].name+' · '+plan.hours+' ч',rooms[plan.room].price*plan.hours],
    ['Фотограф · '+team[plan.person].name,team[plan.person].price],
    ...plan.addons.map(i=>[options[i].name,options[i].price])
  ];
};
const price=()=>money(items().reduce((sum,item)=>sum+item[1],0));
function referenceIds(){
  return [...new Set([plan.frame,...selected()].filter(i=>typeof i==='number'))];
}
function summary(){
  const p=packages[plan.type],frame=shots[plan.frame??p.shot],refs=referenceIds();
  const count=p.frames+(plan.addons.includes(0)?5:0);
  return `<aside class="summary">
    <div class="plan-preview">${thumb(frame)}</div>
    <h3>Расчёт</h3>
    ${items().map(([name,cost])=>`<div class="cost"><span>${name}</span><b>${cost?money(cost):'Включено'}</b></div>`).join('')}
    <div class="cost total"><span>Итого</span><b>${price()}</b></div>
    <p>${lights[plan.light].name} свет · ${count} фото с ретушью<br>Обработка за ${plan.addons.includes(1)?'48 часов':'7 дней'}</p>
    ${plan.date?`<p>${showDate(plan.date)}${plan.time!==null?' · '+showTime(plan.time)+'–'+showTime(plan.time+plan.hours):''}</p>`:''}
    ${refs.length?`<div class="refs" aria-label="Выбранные кадры">${refs.map(i=>thumb(shots[i])).join('')}</div>`:''}
    ${briefSummary()}
    </aside>`;
}
const selectButtons=(action,values,key,html)=>`<div class="picks">${values.map((o,i)=>`<button class="pick" data-action="${action}" data-id="${i}" ${pressed(i===plan[key])}>${html(o,i)}</button>`).join('')}</div>`;
function config(){
  const p=packages[plan.type];
  return `<h3>Параметры съёмки</h3>
    <fieldset><legend>Формат</legend>
    ${selectButtons('format',packages,'type',o=>o.name)}
    <p class="hint">${p.desc} · от ${p.min} ч</p></fieldset>
    <div class="two">
      <label>Зал<select id="hall">${rooms.map((r,i)=>`<option value="${i}" ${plan.room===i?'selected':''}>${r.name} · ${money(r.price)}/ч</option>`).join('')}</select></label>
      <label>Длительность<select id="hours">${[1,2,3,4].filter(n=>n>=p.min).map(n=>`<option value="${n}" ${plan.hours===n?'selected':''}>${n} ч</option>`).join('')}</select></label>
    </div>
    <fieldset><legend>Свет</legend>${selectButtons('scheme',lights,'light',o=>dot(o)+o.name)}</fieldset>
    <fieldset><legend>Фотограф</legend>${selectButtons('artist',team,'person',o=>o.name+' · '+(o.price?'+'+money(o.price):'Включено'))}
    <p class="hint">${team[plan.person].desc}</p></fieldset>
    <fieldset><legend>Дополнительно</legend>
    ${options.map((o,i)=>i===2&&plan.type===2?'':`<label class="addon"><input type="checkbox" data-addon="${i}" ${plan.addons.includes(i)?'checked':''}><span>${o.name}</span><b>+${money(o.price)}</b></label>`).join('')}</fieldset>`;
}
// A deterministic demonstration calendar, independent of real availability.
function times(t){
  if(!t||t<=today()||t>today()+60*dayMs)return [];
  const day=t/dayMs;
  const busy=10+(day+plan.room*3+plan.person)%8;
  return Array.from({length:12},(_,i)=>9+i).filter(h=>h+plan.hours<=21&&(h+plan.hours<=busy||h>=busy+1));
}
function calendar(){
  const first=today()+dayMs,last=today()+60*dayMs;
  if(month<monthOf(first))month=monthOf(first);
  const date=new Date(month),offset=(date.getUTCDay()+6)%7;
  const days=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
  const available=times(plan.date);
  return `<h3>Дата и время</h3><p class="hint">Ближайшие 60 дней · Время Ташкента (UTC+5)</p>
    <div class="calbar">
      <button data-action="prev-month" aria-label="Предыдущий месяц" ${month<=monthOf(first)?'disabled':''}>${icon('arrow','prev')}</button>
      <b>${localeDate(month,{month:'long',year:'numeric'})}</b>
      <button data-action="next-month" aria-label="Следующий месяц" ${month>=monthOf(last)?'disabled':''}>${icon('arrow')}</button>
    </div>
    <div class="calendar">
    ${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(s=>`<small>${s}</small>`).join('')}
    ${'<span></span>'.repeat(offset)}
    ${Array.from({length:days},(_,i)=>{
      const t=month+i*dayMs;
      return `<button data-action="date" data-id="${t}" aria-label="${showDate(t)}" ${pressed(t===plan.date)} ${times(t).length?'':'disabled'}>${i+1}</button>`;
    }).join('')}</div>
    ${available.length?`<fieldset><legend>Начало · ${localeDate(plan.date,{day:'numeric',month:'long'})}</legend>
      <div class="slots">${available.map(h=>`<button class="pick" data-action="time" data-id="${h}" ${pressed(h===plan.time)}>${showTime(h)}</button>`).join('')}</div></fieldset>`:
    '<p class="hint">Выберите день, чтобы увидеть свободные часы.</p>'}`;
}
function finalPlan(){
  return `<h3>План готов</h3>
    <p class="date-text">${showDate(plan.date)}<br>${showTime(plan.time)} – ${showTime(plan.time+plan.hours)} · Ташкент</p>
    <p>Зал ${rooms[plan.room].name} · Фотограф ${team[plan.person].name}</p>
    <p class="hint">Это пример бронирования. Дата не зарезервирована. Расчёт можно распечатать или сохранить в PDF через меню печати.</p>
    <button class="cta ink" data-action="print">Печать / PDF ${icon('download')}</button>
    <button class="plain-link" data-action="restart">Собрать заново</button>`;
}
function builder(keep=false){
  const valid=plan.date&&times(plan.date).includes(plan.time);
  if(step===2&&!valid){step=1;plan.date=null;plan.time=null}
  const body=step===0?config():step===1?calendar():finalPlan();
  const html=`<div class="demo"><span>Демо · Шаг ${step+1} из 3</span><span>Без реальной записи и оплаты</span></div>
    <div class="booking-body"><div class="steps">${body}</div>${summary()}</div>
    <div class="actions-end booking-end">
      ${step?`<button class="more" data-action="back">${icon('arrow','prev')} Назад</button>`:`<strong class="compact-price">${price()}</strong>`}
      ${step===2?'<button class="cta ink" data-action="finish">Готово</button>':`<button class="cta ink" data-action="next" ${step===1&&!valid?'disabled':''}>${step?'Получить план':'Выбрать дату'} ${icon('arrow')}</button>`}
    </div>`;
  const active=document.activeElement;
  const selector=active.id?'#'+active.id:active.dataset.action?`[data-action="${active.dataset.action}"]${active.dataset.id?'[data-id="'+active.dataset.id+'"]':''}`:null;
  mode('План съёмки','booking',html,!keep);
  if(keep&&selector)$inside.querySelector(selector)?.focus({preventScroll:true});
}
function credits(){
  mode('Об изображениях','credits-panel',`<div class="copy">
    <p>OBSCURA — концепция фотостудии для портфолио EVSHEM. Имена, залы, цены и расписание приведены для демонстрации. Снимки залов иллюстрируют типы пространств.</p>
    <p>Портреты, модные и предметные кадры созданы для проекта с помощью генеративного ИИ. Пример цветокоррекции имитирует разницу между двумя вариантами обработки.</p>
    <p>Фотографии интерьеров · <a href="https://unsplash.com/license" target="_blank" rel="noopener">Unsplash License</a></p>
    <ul>
      <li>Loft — <a href="https://unsplash.com/photos/white-and-black-table-and-chairs-Z7_FbooAOYQ" target="_blank" rel="noopener">Gaining Visuals</a></li>
      <li>Forma — <a href="https://unsplash.com/photos/camera-studio-set-up-aS4Duj2j7r4" target="_blank" rel="noopener">Alexander Dummer</a></li>
      <li>Noir — <a href="https://unsplash.com/photos/a-lamp-is-set-up-for-a-studio-photoshoot-LYcuJG5LyU8" target="_blank" rel="noopener">Arif DALKIRAN</a></li>
    </ul><a href="media/OFL.txt" target="_blank" rel="noopener">Cormorant Garamond и Onest · SIL OFL</a></div>`);
}

const submenus={
  menu:()=>menu(!$('#mast').classList.contains('open')),
  'hero-prev':()=>setCover(coverIndex-1),
  'hero-next':()=>setCover(coverIndex+1),cover:setCover,
  room:chooseRoom,light:chooseLight,filter:gallery,
  saved,like,credits,
  view:i=>{
    fromSaved=$panel.open&&$panel.classList.contains('favorites');
    viewList=fromSaved?selected():filtered();
    view(i);
  },
  'view-next':()=>moveView(1),'view-prev':()=>moveView(-1),
  'view-book':()=>start({frame:viewIndex,type:shots[viewIndex].type,light:shots[viewIndex].light}),
  'room-book':()=>updateSelection('room',currentRoom),
  'light-book':()=>updateSelection('light',currentLight),
  'board-book':()=>start({type:shots[selected()[0]].type,light:shots[selected()[0]].light}),
  'package':i=>start({type:i,room:0}),
  book:()=>hasDraft?builder():start({type:coverIndex,light:shots[coverIndex].light}),
  restart:()=>start(),
  'edit-brief':()=>{$panel.close();location.hash='brief';$('#brief').scrollIntoView()},
  finish:()=>{hasDraft=false;$panel.close()},
  close:()=>$panel.close(),
  format:i=>{
    if(i===plan.type)return;
    plan.type=i;
    plan.hours=Math.max(plan.hours,packages[i].min);
    if(i===2)plan.addons=plan.addons.filter(k=>k!==2);
    if(plan.frame!==undefined && shots[plan.frame].type!==i)plan.frame=undefined;
    plan.time=null;
    builder(true);
  },
  scheme:i=>{plan.light=i;builder(true)},
  artist:i=>{plan.person=i;plan.time=null;builder(true)},
  'prev-month':()=>changeMonth(month-dayMs),
  'next-month':()=>changeMonth(month+32*dayMs),
  date:i=>{plan.date=i;plan.time=null;builder(true)},
  time:i=>{plan.time=i;builder(true)},
  next:()=>{
    if(step===1&&!times(plan.date).includes(plan.time)){builder(true);return}
    step=Math.min(2,step+1);builder();
  },
  back:()=>{step=Math.max(0,step-1);builder()},
  print:()=>window.print()
};
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-action]');
  if($('#mast').classList.contains('open')&&el?.dataset.action!=='menu')menu(false);
  if(el&&!el.disabled){
    const {action,id}=el.dataset;
    submenus[action]?.(id==='all'?id:Number(id));
  }
});
$panel.addEventListener('click',e=>{
  if(e.target===$panel){
    const rect=$panel.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)$panel.close();
  }
});
$panel.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='hall'||el.id==='hours'){
    plan[el.id==='hall'?'room':'hours']=Number(el.value);
    plan.time=null;
    builder(true);
  }else if(el.hasAttribute('data-addon')){
    plan.addons=$$('[data-addon]:checked').map(input=>Number(input.dataset.addon));
    $('.summary').outerHTML=summary();
    $('.compact-price').textContent=price();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#mast').classList.contains('open')){menu(false);$('.menu').focus()}
  if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const d=e.key==='ArrowLeft'?-1:1;
  if($panel.open){if($panel.classList.contains('photo'))moveView(d)}
  else if($('.cover').getBoundingClientRect().bottom>window.innerHeight/2&&!e.target.matches('input,select,textarea,#draft'))setCover(coverIndex+d);
});
swipe($('.cover'),d=>setCover(coverIndex+d));
swipe($inside,d=>{if($panel.classList.contains('photo'))moveView(d)});
matchMedia('(max-width:980px)').addEventListener('change',()=>menu(false));

