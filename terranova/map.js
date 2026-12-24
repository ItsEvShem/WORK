(() => {
  const canvas = document.querySelector('.ocean')
  const sheet = canvas.querySelector('.sheet')
  const points = [...sheet.querySelectorAll('.spot')]
  const filters = [...document.querySelectorAll('[data-filter]')]
  const cards = [...document.querySelectorAll('[data-card]')]
  const counter = document.querySelector('.place-nav span')
  const plus = canvas.querySelector('[data-zoom=in]')
  const minus = canvas.querySelector('[data-zoom=out]')
  const reset = canvas.querySelector('[data-zoom=fit]')
  const visible = () => points.filter(p => !p.hidden)
  const clamp = (n,min,max) => Math.max(min, Math.min(n,max))
  const format = n => String(n).padStart(2,'0')
  let active = points[0], level = 0, x = 0, y = 0
  let size, height
  let drag = null
  const ratio = 1640/3480

  function position() {
    const dx = Math.max(0,(size-canvas.clientWidth)/2)
    const dy = Math.max(0,(height-canvas.clientHeight)/2)
    x = clamp(x,-dx,dx)
    y = clamp(y,-dy,dy)
    sheet.style.transform = 'translate(' + ((canvas.clientWidth-size)/2+x) + 'px,' + ((canvas.clientHeight-height)/2+y) + 'px)'
    sheet.querySelectorAll('.spot').forEach(point => {
      const label = point.querySelector('.placename')
      const center = (canvas.clientWidth-size)/2+x+size*parseFloat(point.style.left)/100
      const edge = label.offsetWidth/2+5
      label.style.marginLeft = clamp(center,edge,canvas.clientWidth-edge)-center + 'px'
      const top = (canvas.clientHeight-height)/2+y+height*parseFloat(point.style.top)/100
      point.classList.toggle('near-top',top<53)
    })
  }
  function center(point) {
    x = (0.5-parseFloat(point.style.left)/100)*size
    y = (0.5-parseFloat(point.style.top)/100)*height
    position()
  }
  function draw() {
    size = canvas.clientWidth * (canvas.clientWidth<575 ? 1.12 : 1.045)*Math.pow(1.6,level)
    height = size*ratio
    sheet.style.width=size+'px'
    canvas.classList.toggle('zoomed',level>0)
    plus.disabled = level===4
    minus.disabled = level===0
    if(level) center(active)
    else { x=0; y=canvas.clientWidth<575?-8:0; position() }
  }
  function select(point,save=true) {
    active=point
    points.forEach(p=>p.setAttribute('aria-pressed',String(p===point)))
    cards.forEach(card=>card.hidden=card.dataset.card!==point.dataset.place)
    const list=visible()
    counter.innerHTML='<b>'+format(list.indexOf(point)+1)+'</b> / '+format(list.length)
    if(save && location.hash !== '#'+point.dataset.place) {
      try {history.replaceState(null,'','#'+point.dataset.place)} catch { /* Private file viewers can disallow history changes. */ }
    }
    if(level)center(point)
  }
  function filter(topic,point) {
    filters.forEach(f=>f.setAttribute('aria-pressed',String(f.dataset.filter===topic)))
    points.forEach(p=>p.hidden=topic!=='all'&&!p.classList.contains(topic))
    level=0
    select(point || (active.hidden?visible()[0]:active),!point)
    draw()
  }
  function readHash() {
    const selected=points.find(p=>p.dataset.place===location.hash.slice(1))||points[0]
    filter('all',selected)
  }
  points.forEach(p=>{
    p.addEventListener('click',()=>select(p))
    p.addEventListener('focus',()=>{if(level && p.matches(':focus-visible')) center(p)})
  })
  filters.forEach(f=>f.addEventListener('click',()=>filter(f.dataset.filter)))
  document.querySelectorAll('[data-turn]').forEach(button=>button.addEventListener('click',()=>{
    const list=visible()
    select(list[(list.indexOf(active)+Number(button.dataset.turn)+list.length)%list.length])
  }))
  plus.addEventListener('click',()=>{level=Math.min(4,level+1);draw()})
  minus.addEventListener('click',()=>{level=Math.max(0,level-1);draw()})
  reset.addEventListener('click',()=>{level=0;draw()})
  canvas.addEventListener('pointerdown',event=>{
    if(!level || event.button!==0 || event.target.closest('button,a'))return
    drag={dx:event.clientX-x,dy:event.clientY-y,id:event.pointerId}
    canvas.setPointerCapture(event.pointerId)
    canvas.classList.add('dragging')
  })
  canvas.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return
    x=event.clientX-drag.dx
    y=event.clientY-drag.dy
    position()
  })
  canvas.addEventListener('lostpointercapture',()=>{ drag=null;canvas.classList.remove('dragging') })
  canvas.addEventListener('keydown',event=>{
    const delta={ArrowUp:[0,60],ArrowDown:[0,-60],ArrowRight:[-60,0],ArrowLeft:[60,0]}[event.key]
    if(!level || !delta)return
    event.preventDefault()
    x+=delta[0];y+=delta[1];position()
  })
  window.addEventListener('hashchange',readHash)
  new ResizeObserver(draw).observe(canvas)
  readHash()
})()
