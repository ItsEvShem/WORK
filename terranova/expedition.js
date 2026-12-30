'use strict';
(()=>{
 const get=(q,where=document)=>where.querySelector(q),list=(q,where=document)=>[...where.querySelectorAll(q)];
 const quiet=matchMedia('(prefers-reduced-motion:reduce)');
 const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting)return;
   reveal.unobserve(target);
   if(!quiet.matches)target.style.animation=`unveil .84s var(--ease) ${target.matches('.story')?(list('.story').indexOf(target)%3)*.09:0}s both`;
 }),{threshold:.09});
 list('.story,.satellite,.case-copy,.text section,.inset,.facts,.inside .cover,.outro .wrap').forEach(x=>reveal.observe(x));
 const trek=get('.journey');if(!trek)return;
 const land=get('.landscape'),scenes=list('.scene'),names=['Росток','Круговорот воды','Промышленность','Снежный барс','Лес у реки','Марс'];
 const wide=matchMedia('(min-width:901px)');
 const skies=['mist','sea','air','cat','river','gale'].map((id,i)=>{
  const el=document.createElement('div');el.className='terrain';
  el.style.backgroundImage=`url("assets/photos/${id}.webp")`;land.append(el);return el;
 });
 const diary=get('#diary'),notes=list('.tip'),key='terranova:field:1',seen=new Set();
 try{const ids=JSON.parse(localStorage.getItem(key));if(Array.isArray(ids))notes.forEach(n=>ids.includes(n.id)&&seen.add(n.id))}catch{}
 function update(){
  notes.forEach(n=>n.previousElementSibling.classList.toggle('observed',seen.has(n.id)));
  list('.journal-open strong').forEach(out=>out.textContent=seen.size+'/18');
 }
 function readBook(){
  const body=get('.diary-body');
  body.innerHTML=`<p>${seen.size===18?'Вы собрали все наблюдения экспедиции.':'Откройте точки со знаком «+» на иллюстрациях. Здесь можно перечитать свои находки.'}</p><progress aria-label="Собрано фактов" max="18" value="${seen.size}"></progress><p>${seen.size} из 18</p>`;
  scenes.forEach((s,i)=>{
   const sel=notes.filter(n=>n.id.startsWith('tip'+i+'-')&&seen.has(n.id));
   const box=document.createElement('details');box.open=s.classList.contains('in-view');
   box.innerHTML=`<summary>${names[i]} · ${sel.length}/3</summary>`+sel.map(n=>`<h3>${get('strong',n).textContent}</h3><p>${n.lastChild.textContent}</p>`).join('')+`<a href="#${s.id}">${sel.length===3?'Вернуться к разделу':'Найти точки'} ↗</a>`;
   get('a',box).onclick=()=>diary.close();
   body.append(box);
  });
  diary.showModal();diary.scrollTop=0;
 }
 notes.forEach(n=>n.previousElementSibling.addEventListener('click',()=>{
  seen.add(n.id);update();try{localStorage.setItem(key,JSON.stringify([...seen]))}catch{}
 }));
 for(const c of list('.controls',trek)){
  const b=document.createElement('button');b.className='journal-open';b.setAttribute('aria-haspopup','dialog');
  b.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4M10 8h6m-6 4h4"/></svg>Дневник <strong></strong>';b.onclick=readBook;c.append(b)
 }
 get('button',diary).onclick=()=>diary.close();
 diary.addEventListener('click',e=>{if(e.target===diary)diary.close()});update();
 const canvas=document.createElement('canvas');land.append(canvas);
 const ctx=canvas.getContext('2d'),colors=['206,250,141','158,229,255','255,167,88','232,250,255','251,247,152','255,162,103'];
 let width,height,frame=0,last=0,visible=false,idx=-1,queued=false;
 const particles=Array.from({length:95},()=>({u:Math.random(),v:Math.random(),depth:Math.random(),seed:Math.random()*6.28}));
 function fit(){
  width=land.clientWidth;height=land.clientHeight;
  const d=Math.min(devicePixelRatio,1.5);canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0);
 }
 function poll(){
  queued=false;
  const mid=(innerHeight+get('header').offsetHeight)/2;
  let nearest=Infinity,selected=0;
  scenes.forEach((scene,i)=>{const r=scene.getBoundingClientRect(),a=Math.abs(r.top+r.height/2-mid);if(a<nearest){nearest=a;selected=i}});
  if(idx===selected)return;
  idx=selected;
  skies.forEach((sky,i)=>{sky.classList.toggle('present',i===idx);scenes[i].classList.toggle('in-view',i===idx)});
  for(const [prop,value] of ['--lime','--chart'].map(k=>[k,getComputedStyle(scenes[idx]).getPropertyValue(k)]))get('.stage').style.setProperty(prop,value);
 }
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(poll)}};
 function animate(t){
  frame=requestAnimationFrame(animate);if(t-last<34)return;
  const dt=Math.min(.08,(t-last)/1000);last=t;ctx.clearRect(0,0,width,height);
  const snow=idx===3, rain=idx===1,dust=idx===5;
  for(const p of particles){
   const z=p.depth,s=p.seed,phase=s+t*.00075;
   p.u=(p.u+(dust?95+z*70:6+12*Math.cos(phase))*dt/width+1)%1;
   p.v=(p.v+(rain?215+z*260:snow?22+z*48:dust?-5+16*Math.sin(phase):-(8+18*z))*dt/height+1)%1;
   const x=p.u*width,y=p.v*height;
   ctx.fillStyle=`rgba(${colors[idx]},${(.15+.28*z+.14*Math.sin(phase*1.8))*(x<width*.43?.42:1)})`;
   ctx.beginPath();ctx.ellipse(x,y,.45+1.35*z,rain?3+z*6:dust?1.1+3*z:.6+1.65*z,dust?Math.PI/2:rain?.23:phase,0,2*Math.PI);ctx.fill();
  }
 }
 function motion(){
  cancelAnimationFrame(frame);ctx.clearRect(0,0,width,height);
  if(visible&&!document.hidden&&!quiet.matches&&!diary.open&&!get('#lightbox')?.open)frame=requestAnimationFrame(animate);
 }
 const watcher=new IntersectionObserver(([e])=>{visible=e.isIntersecting;motion()});watcher.observe(trek);
 new ResizeObserver(()=>{fit();schedule()}).observe(land);
 addEventListener('scroll',schedule,{passive:true});addEventListener('pageshow',schedule);document.addEventListener('visibilitychange',motion);quiet.addEventListener('change',motion);
 list('dialog').forEach(el=>new MutationObserver(motion).observe(el,{attributes:true,attributeFilter:['open']}));
 fit();poll();
 const frameEl=get('.stage .frame');
 trek.addEventListener('pointermove',e=>{
   if(!wide.matches||quiet.matches||e.pointerType==='touch'||e.target.closest('.pin'))return;
   frameEl.style.translate=`${(e.clientX/innerWidth-.5)*12}px ${(e.clientY/innerHeight-.5)*9}px`
 });
 trek.onpointerleave=()=>frameEl.style.translate='';
 const range=get('.compare input'),play=document.createElement('button');
 get('.case-copy').append(play);play.className='coast-play';
 let travel=0;
 function stop(){cancelAnimationFrame(travel);travel=0;play.textContent=quiet.matches?'Сменить год ↔':'▶  Показать изменения'}
 function move(n){range.value=n;range.dispatchEvent(new Event('input'))}
 stop();range.addEventListener('pointerdown',stop);range.addEventListener('keydown',stop);quiet.addEventListener('change',stop);
 play.onclick=()=>{
  if(travel)return stop();
  if(quiet.matches){move(range.value>50?0:100);return}
  play.textContent='Ⅱ  Остановить';
  const start=performance.now(),initial=+range.value;
  const step=t=>{
   const n=Math.min((t-start)/5200,1);
   move(n<.23?initial+(100-initial)*Math.sin(n/.23*Math.PI/2):n<.83?50+50*Math.cos((n-.23)/.6*Math.PI):0);
   if(n<1)travel=requestAnimationFrame(step);else stop();
  };travel=requestAnimationFrame(step)
 };
})();
