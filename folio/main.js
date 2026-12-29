'use strict';

const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
const filters = document.querySelector('.filters');
const projects = document.querySelectorAll('.gallery article');
const copy = document.querySelector('.copy');
const manual = document.querySelector('.manual');

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

menu.hidden = false;
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  showMenu(open);
  if (open) nav.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width:740px)').addEventListener('change', () => showMenu(false));

filters.hidden = false;
filters.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  for (const control of filters.children) control.setAttribute('aria-pressed', String(control === button));
  const type = button.dataset.filter;
  let count = 0;
  for (const project of projects) {
    project.hidden = type !== 'all' && type !== project.dataset.kind;
    if (!project.hidden) count++;
  }
  document.querySelector('#result').textContent = 'Показано проектов — ' + count;
});

copy.hidden = false;
let resetLabel;
copy.addEventListener('click', async () => {
  const url = document.querySelector('#game').href;
  const label = copy.querySelector('span');
  clearTimeout(resetLabel);
  try {
    await navigator.clipboard.writeText(url);
    manual.hidden = true;
    label.textContent = 'Ссылка скопирована';
    resetLabel = setTimeout(() => { label.textContent = 'Скопировать ссылку на игру'; }, 2500);
  } catch {
    manual.value = url;
    manual.hidden = false;
    manual.focus();
    manual.select();
    label.textContent = 'Скопируйте выделенную ссылку';
  }
});
