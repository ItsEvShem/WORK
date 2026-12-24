const menu = document.querySelector('#menu')
const nav = document.querySelector('nav')
const journey = document.querySelector('.journey')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const wide = matchMedia('(min-width: 901px)')
let openPin = null

function hideInfo() {
  if (!openPin) return
  openPin.setAttribute('aria-expanded', 'false')
  openPin.nextElementSibling.hidden = true
  openPin = null
}
function closeMenu() {
  menu.setAttribute('aria-expanded','false')
}
document.addEventListener('click', event => {
  const target = event.target
  if (menu.contains(target)) {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'))
  } else closeMenu()
  if (target.closest('.tip')) return
  const pin = target.closest('.pin button')
  const active = pin && pin !== openPin
  hideInfo()
  if (active) {
    openPin = pin
    pin.setAttribute('aria-expanded','true')
    pin.nextElementSibling.hidden = false
  }
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (menu.getAttribute('aria-expanded') === 'true') menu.focus()
  closeMenu()
  openPin?.focus({preventScroll:true})
  hideInfo()
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('.pin')) hideInfo()
  if (!event.target.closest('header')) closeMenu()
})
wide.addEventListener('change',closeMenu)

if (journey) {
  const stage = journey.querySelector('.stage .frame')
  const scenes = Array.from(journey.querySelectorAll('.scene'))
  const frames = scenes.map(s => s.querySelector('.frame'))
  const objects = frames.map(f => f.querySelector('.specimen'))
  const header = document.querySelector('header')
  const links = Array.from(nav.querySelectorAll('a'))
  const descriptions = scenes.map(s => s.querySelector('.copy'))
  let index = -1
  let queued = false
  function paint() {
    queued = false
    const height = innerHeight - header.offsetHeight
    const middle = header.offsetHeight + height * .5
    let closest = Infinity, current = 0
    const offsets = scenes.map((scene,i) => {
      const rect = scene.getBoundingClientRect()
      const delta = rect.top + rect.height / 2 - middle
      if (Math.abs(delta) < closest) {
        closest = Math.abs(delta)
        current = i
      }
      return delta / Math.max(rect.height,1)
    })
    if (journey.getBoundingClientRect().bottom < middle) current = -2
    if (current !== index) {
      if (wide.matches) hideInfo()
      index = current
      objects.forEach((object,i) => {
        object.classList.toggle('current',i === index)
        object.classList.toggle('past',i < index)
        object.inert = wide.matches && i !== index
      })
      links.forEach((link,i) => {
        if (i+1 === index) link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
    }
    descriptions.forEach((copy,i) => {
      const shift = !reduceMotion.matches && wide.matches ? Math.max(0,offsets[i]-.12) : 0
      copy.style.transform = shift ? 'translateY('+ Math.min(45,65*shift)+'px)' : ''
      copy.style.opacity = shift ? Math.max(.15,1-shift*1.4) : ''
    })
  }
  function schedule() {
    if (!queued) requestAnimationFrame(paint)
    queued = true
  }
  function adapt() {
    hideInfo()
    index = -1
    journey.classList.toggle('live',wide.matches)
    objects.forEach((object,i) => (wide.matches?stage:frames[i]).appendChild(object))
    paint()
  }
  wide.addEventListener('change',adapt)
  reduceMotion.addEventListener('change',schedule)
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('pageshow',schedule)
  document.fonts.ready.then(schedule)
  adapt()
}
