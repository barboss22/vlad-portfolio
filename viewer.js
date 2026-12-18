'use strict';
const one = selector => document.querySelector(selector);
const photos = document.querySelectorAll('.render img');
const views = document.querySelectorAll('button[data-view]');
views.forEach(button => button.addEventListener('click', () => {
  const view = Number(button.dataset.view);
  photos.forEach((image, index) => {image.hidden = index !== view;});
  views.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
}));
const player = one('#player');
const film = one('video');
const error = one('.err');
function showDownload() {
  if (film.hasAttribute('src') && player.open) error.hidden = false;
}
document.querySelectorAll('a.movie').forEach(button => {
  button.addEventListener('click', e => {
    if (!player.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    error.hidden = true;
    player.classList.toggle('wide', button.dataset.size === 'wide');
    one('#filmTitle').textContent = button.dataset.name;
    one('.err a').setAttribute('href', button.getAttribute('href'));
    film.src = button.href;
    player.showModal();
    film.play().catch(err => {
      if (err.name === 'NotSupportedError') showDownload();
    });
  });
});
film.addEventListener('error', showDownload);
player.addEventListener('close', () => {
  film.pause();
  film.removeAttribute('src');
  film.load();
  one('.err a').removeAttribute('href');
  error.hidden = true;
});
player.addEventListener('click', event => {if (event.target === player) player.close();});
one('#stop').addEventListener('click', () => player.close());
one('#copy').addEventListener('click', async () => {
  const input = one('textarea');
  const notice = one('#notice');
  try {
    await navigator.clipboard.writeText(input.value);
    notice.textContent = 'Готово. Вставьте вопросы в ответное сообщение.';
  } catch {
    input.hidden = false;
    input.focus();
    input.select();
    notice.textContent = 'Выделил вопросы. Скопируйте текст в сообщение.';
  }
});
const filters = document.querySelectorAll('.chooser button');
const pieces = document.querySelectorAll('.pieces article');
one('.chooser').hidden = false;
filters.forEach(button => button.addEventListener('click', () => {
  const group = button.dataset.group;
  filters.forEach(x => x.setAttribute('aria-pressed',String(x === button)));
  pieces.forEach(card => {card.hidden = group !== 'all' && !card.dataset.cases.split(' ').includes(group);});
}));
