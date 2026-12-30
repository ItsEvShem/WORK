const draft=$('#draft'),preview=$('#draft-image'),choose=$('#choose-file'),pickFile=$('#reference'),removeRef=$('#clear-file'),scale=$('#scale'),message=$('#file-state');
const ref={url:'',included:false,ratio:'4:5',x:.5,y:.5};
let loading=0,dragRef=null;
const defaultNote=message.textContent;
function composition(){
  const [w,h]=ref.ratio.split(':').map(Number);
  const rect=$('.proof-space').getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const width=Math.min(rect.width,rect.height*w/h),height=width*h/w;
  draft.style.width=width+'px';draft.style.height=height+'px';
  const zoom=Number(scale.value);
  preview.style.objectPosition=`${100*ref.x}% ${100*ref.y}%`;
  preview.style.width=preview.style.height=zoom+'%';
  preview.style.left=(100-zoom)*ref.x+'%';preview.style.top=(100-zoom)*ref.y+'%';
  $('#proof-label').textContent=(ref.url?'Эскиз':'Пример')+' · '+ref.ratio;
  $('.ref-range output').textContent=zoom+'%';
  $$('#brief [data-ratio]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ratio===ref.ratio)));
}
function refChange(){
  if(ref.included)$('#use-reference').firstChild.textContent='Вернуться к плану ';
  composition();
}
function setReference(url){
  if(ref.url)URL.revokeObjectURL(ref.url);
  Object.assign(ref,{url,included:false,ratio:'4:5',x:.5,y:.5});
  scale.value=100;dragRef=null;
  $('#remark').value='';
  preview.src=url||'media/pause.webp';
  preview.alt=url?'Ваш референс':'Пример композиции';
  choose.textContent=url?'Заменить фото':'Загрузить фото';
  $('#use-reference').firstChild.textContent='Включить в план ';
  $('#ref-controls').hidden=removeRef.hidden=!url;
  draft.tabIndex=url?0:-1;
  draft.classList.toggle('editable',!!url);
  $('#move-hint').textContent=url?'Двигайте фото мышью, пальцем или стрелками':'Эскиз композиции';
  message.textContent=url?'Фото открыто на устройстве. Выберите формат кадра.':defaultNote;
  composition();
}
async function loadReference(file){
  if(!file)return;
  const id=++loading;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024||file.size===0){
    message.textContent='Выберите непустой JPG, PNG или WebP до 12 МБ.';return;
  }
  const url=URL.createObjectURL(file);
  message.textContent='Открываем фото…';
  try{
    const img=new Image();img.src=url;
    await img.decode();
    if(id!==loading){URL.revokeObjectURL(url);return}
    if(!img.naturalWidth||img.naturalHeight*img.naturalWidth>48000000){
      URL.revokeObjectURL(url);message.textContent='Снимок слишком большой. Выберите фото до 48 Мп.';return;
    }
    setReference(url);
  }catch{
    URL.revokeObjectURL(url);
    if(id===loading)message.textContent='Не удалось открыть фото. Попробуйте другой файл.';
  }
}
choose.onclick=()=>pickFile.click();
pickFile.onchange=()=>{loadReference(pickFile.files[0]);pickFile.value=''};
removeRef.onclick=()=>{loading++;setReference('');choose.focus({preventScroll:true})};
const zone=$('#drop-zone');
zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')};
zone.ondragleave=()=>zone.classList.remove('over');
zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');loadReference(e.dataTransfer.files[0])};
$$('#brief [data-ratio]').forEach(b=>b.onclick=()=>{ref.ratio=b.dataset.ratio;refChange()});
scale.oninput=refChange;
const clampRef=n=>Math.max(0,Math.min(1,n));
draft.setAttribute('aria-describedby','move-hint');
draft.onpointerdown=e=>{
  if(!ref.url||!e.isPrimary||e.button!==0)return;
  const w=draft.clientWidth,h=draft.clientHeight;
  const factor=Math.max(w/preview.naturalWidth,h/preview.naturalHeight)*Number(scale.value)/100;
  dragRef={id:e.pointerId,x:e.clientX,y:e.clientY,left:ref.x,top:ref.y,w:factor*preview.naturalWidth-w,h:factor*preview.naturalHeight-h};
  draft.setPointerCapture(e.pointerId);
};
draft.onpointermove=e=>{
  const d=dragRef;if(!d||d.id!==e.pointerId)return;
  if(d.w>1)ref.x=clampRef(d.left-(e.clientX-d.x)/d.w);
  if(d.h>1)ref.y=clampRef(d.top-(e.clientY-d.y)/d.h);
  refChange();
};
draft.onlostpointercapture=()=>dragRef=null;
draft.onkeydown=e=>{
  if(!ref.url||!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  ref.x=clampRef(ref.x+(e.key==='ArrowRight'?-.04:e.key==='ArrowLeft'?.04:0));
  ref.y=clampRef(ref.y+(e.key==='ArrowDown'?-.04:e.key==='ArrowUp'?.04:0));
  refChange();
};
new ResizeObserver(composition).observe($('.proof-space'));
$('#use-reference').onclick=()=>{
  if(!ref.url)return;
  ref.included=true;refChange();
  if(!hasDraft)start({light:currentLight});
  else{step=0;builder()}
};
function briefSummary(){
  if(!ref.included||!ref.url)return `<button class="plain-link brief-edit" data-action="edit-brief">${ref.url?'Настроить свой кадр':'Добавить свой референс'}</button>`;
  const el=document.createElement('p');el.textContent=$('#remark').value.trim();
  return `<div class="brief-result"><b>Эскиз · ${ref.ratio}</b>
    <div class="small-proof" style="aspect-ratio:${ref.ratio.replace(':','/')}"><img src="${ref.url}" style="${preview.style.cssText}" alt="Предложенное кадрирование"></div>
    ${el.textContent?el.outerHTML:''}<button class="plain-link" data-action="edit-brief">Изменить эскиз</button></div>`;
}
