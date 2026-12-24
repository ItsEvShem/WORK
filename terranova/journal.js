const lightbox=document.getElementById('lightbox')
if(lightbox){
  const slides=[...document.querySelectorAll('.story')]
  let current=0
  function showStory(index) {
    current=(index+slides.length)%slides.length
    const template=document.getElementById('story-'+current)
    lightbox.querySelector('.modal-body').replaceChildren(template.content.cloneNode(true))
    lightbox.querySelector('output').textContent=(current+1)+' / '+slides.length
    lightbox.scrollTop=0
  }
  slides.forEach((button,index)=>button.addEventListener('click',()=>{
    showStory(index)
    lightbox.showModal()
  }))
  lightbox.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>showStory(current+Number(button.dataset.step))))
  lightbox.querySelector('.dismiss').addEventListener('click',()=>lightbox.close())
  lightbox.addEventListener('click',event=>{
    if(event.target===lightbox) lightbox.close()
  })
  lightbox.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft') showStory(current-1)
    if(event.key==='ArrowRight') showStory(current+1)
  })
  const compare=document.querySelector('.compare')
  const range=compare.querySelector('input')
  function move() {
    const fraction=Number(range.value)
    compare.style.setProperty('--portion',fraction+'%')
    range.setAttribute('aria-valuetext','2000 год слева — '+fraction+'%, 2014 год справа — '+(100-fraction)+'%')
    compare.querySelector('.year').hidden=fraction<21
    compare.querySelector('.later').hidden=fraction>79
  }
  range.addEventListener('input',move)
  window.addEventListener('pageshow',move)
  move()
}
const progress=document.querySelector('.progress')
if(progress){
  const headings=[...document.querySelectorAll('.text section')]
  const list=[...document.querySelectorAll('.contents a')]
  const navbar=document.querySelector('header')
  function updateArticle(){
    let current=0
    const top=navbar.offsetHeight+60
    headings.forEach((heading,i)=>{if(heading.getBoundingClientRect().top<=top)current=i})
    const part=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
    progress.style.transform='scaleX('+Math.min(1,part)+')'
    list.forEach((item,i)=>{
      if(i===current)item.setAttribute('aria-current','location')
      else item.removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll',updateArticle,{passive:true})
  window.addEventListener('resize',updateArticle)
  window.addEventListener('pageshow',updateArticle)
  updateArticle()
}
