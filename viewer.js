'use strict';
const one=sel=>document.querySelector(sel);
const all=sel=>[...document.querySelectorAll(sel)];
const model=one('#preview3d');
const woods=all('[data-wood]'),sliders=all('#quick input[type=range]');
const fastPanel=one('#quick'), deskTab=one('[data-desk-tab]');
const compact=matchMedia('(max-width:740px)');
const deskLayout=()=>{
  deskTab.hash=compact.matches?'model':'desk';
  if(compact.matches)fastPanel.open=true
};
if(deskTab&&fastPanel){
  deskLayout();
  if(compact.addEventListener)compact.addEventListener('change',deskLayout);
  else compact.addListener(deskLayout);
  deskTab.addEventListener('click',()=>{if(compact.matches)fastPanel.open=true});
}
const bindDesk=()=>{
 try{
  const doc=model.contentDocument;
  if(!doc?.querySelector('#studio')||doc.documentElement.dataset.connected)return;
  doc.documentElement.dataset.connected='true';
  const select=detail=>doc.dispatchEvent(new CustomEvent('deskset',{detail}));
  doc.addEventListener('selectionchange3d',e=>{
   const q=e.detail;
   one('#spec').textContent=q.name+' · '+q.width+' × '+q.depth+' × '+q.height+' см';
   one('#quickPrice').textContent=q.total.toLocaleString('ru-RU')+' ₽';
   for(const a of all('[data-config]'))a.href=q.url;
   for(const b of woods)b.setAttribute('aria-pressed',String(b.dataset.wood===q.wood));
   for(const r of sliders){
    r.value=q[r.dataset.size];
    r.previousElementSibling.textContent=r.value+' см';
    r.setAttribute('aria-valuetext',r.value+' см')
   }
   one('#tray').checked=q.cable;
  });
  for(const b of woods){
   b.onclick=()=>select({wood:b.dataset.wood});
   const tile=doc.querySelector('#wood-'+b.dataset.wood+' + .tile');
   if(tile)b.style.setProperty('--grain',tile.style.backgroundImage)
  }
  for(const r of sliders)r.oninput=()=>select({[r.dataset.size]:+r.value});
  one('#tray').onchange=e=>select({cable:e.target.checked});
  const pdf=doc.getElementById('pdf');
  one('#quickPdf').onclick=ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||!pdf||pdf.disabled)return;
    ev.preventDefault();pdf.click()
  };
  select({});
  if(!doc.body.classList.contains('exhibit'))return;
  const flat=doc.getElementById('flat');
  const mode=()=>{if(!flat.hidden)one('.lede').textContent='Выберите дерево и измените три размера стола. Чертёж покажет пропорции, а расчёт — цену комплектации.'};
  new MutationObserver(mode).observe(flat,{attributes:true});mode()
 }catch{
  one('#quick').hidden=true;one('.woods').hidden=true;
 }
};
model.addEventListener('load',bindDesk);bindDesk();
for(const link of all('a[data-expand]')){
 const f=one('#small-'+link.dataset.expand);
 if(!f)continue;
 const hook=()=>{
   try{
    const b=f.contentDocument?.body;if(!b)return;
    const sync=()=>{const v=b.dataset.choice||'';link.hash=/^(?:mirror|seq|digits|one|ten|corner|ton|x[0-9]{2})$/.test(v)?v:''};
    new MutationObserver(sync).observe(b,{attributes:true,attributeFilter:['data-choice']});sync()
   }catch{}
 };
 f.addEventListener('load',hook);if(f.contentDocument?.readyState==='complete')hook();
}
const slides=['Завтрак в «Слое»','Скидка за набор','Сколько наборов нужно продать','Условия проверки'];
let page=0;
function turn(delta){
 page=(page+delta+slides.length)%slides.length;
 one('#slide').src='breakfast/'+(page+1)+'.jpg';one('#slide').alt=slides[page];
 one('#slideNo').textContent='0'+(page+1)+' / 04';
}
one('#slidePrev').onclick=()=>turn(-1);one('#slideNext').onclick=()=>turn(1);
one('.deck').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}});
const player=one('#player'),film=one('#player video'),error=one('.err');
function showDownload(){if(film.hasAttribute('src')&&player.open)error.hidden=false}
let fps=24;
for(const a of all('a.movie'))a.addEventListener('click',e=>{
 if(!player.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
 e.preventDefault();error.hidden=true;
 player.classList.toggle('wide',a.dataset.size==='wide');
 one('#filmTitle').textContent=a.dataset.name;
 one('.err a').setAttribute('href',a.getAttribute('href'));
 fps=/\/(one|winter-star)\.mp4$/.test(a.pathname)?30:24;
 film.src=a.href;film.loop=false;one('#speed').value='1';
 one('#loopFilm').setAttribute('aria-pressed','false');
 for(const f of all('iframe')){try{f.contentDocument.querySelectorAll('video').forEach(v=>v.pause());const b=f.contentDocument.querySelector('#play');if(b?.textContent==='Пауза')b.click()}catch{}}
 player.showModal();film.play().catch(err=>{if(err.name==='NotSupportedError')showDownload()})
});
film.addEventListener('error',showDownload);
player.onclose=()=>{
 film.pause();film.removeAttribute('src');film.load();one('.err a').removeAttribute('href');error.hidden=true;
};
player.addEventListener('click',event=>{if(event.target===player)player.close()});
one('#stop').onclick=()=>player.close();
one('#speed').onchange=e=>film.playbackRate=+e.target.value;
one('#loopFilm').onclick=e=>{film.loop=!film.loop;e.currentTarget.setAttribute('aria-pressed',String(film.loop))};
function step(i){
 if(!isFinite(film.duration))return;
 film.pause();
 const at=Math.min(Math.round(film.duration*fps)-1,Math.floor(film.currentTime*fps+.0001));
 film.currentTime=(Math.max(0,Math.min(film.duration*fps-1,at+i))+.15)/fps;
}
one('#backShot').onclick=()=>step(-1);one('#nextShot').onclick=()=>step(1);
const time=()=>one('#filmAt').textContent=film.currentTime.toFixed(2).replace('.',',')+' с';
film.ontimeupdate=film.onseeked=time;
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
const options=[
 ['Какой продукт показываем и что должен выбрать посетитель?','Например, покупатель выбирает размеры полки и сразу видит цену.'],
 ['Сколько исходного материала и какой хронометраж нужен?','Есть 25 минут съёмки мастерской, хочу три ролика по 20 секунд.'],
 ['Кто герой и что происходит в кадре?','Персонаж распаковывает подарок за 10 секунд, без реплик.'],
 ['Какая деталь нужна и каковы её размеры?','Нужна именная бирка 60 × 20 мм с отверстием 5 мм.'],
 ['Что покупатель выбирает и как считается цена?','Считаем стоимость тиража с учётом количества и материала.'],
 ['Что должно произойти после нажатия кнопки?','Проверить, почему после двойного клика приходят две заявки.'],
 ['Кто аудитория и сколько слайдов или страниц?','Шесть слайдов для владельцев кофеен. Есть текст и фотографии.']
];
const kind=one('#projectKind'),text=one('#briefText'),due=one('#due');
function refresh(){
 const [question,hint]=options[kind.selectedIndex];one('#prompt').textContent=question;text.placeholder=hint;
 one('#notice').textContent='';one('#textCopy').hidden=true;
}
for(const field of [kind,text,due])field.oninput=refresh;
one('#copy').onclick=async()=>{
 const input=one('#textCopy'),notice=one('#notice');
 if(!text.value.trim()){notice.textContent='Опишите задачу в двух словах.';text.focus();return}
 input.value=['Здравствуйте! Интересует «'+kind.value+'».',text.value.trim(),due.value.trim()?'Желаемый срок — '+due.value.trim()+'.':'','Подскажите, пожалуйста, стоимость и сроки.'].filter(Boolean).join('\n');
 try{await navigator.clipboard.writeText(input.value);notice.textContent='Текст скопирован. Вставьте его в наш диалог.'}
 catch{input.hidden=false;input.focus();input.select();notice.textContent='Скопируйте выделенный текст.'}
};
const filters=all('.chooser button'),pieces=all('.pieces article');
one('.chooser').hidden=false;
function filter(button){
 const group=button.dataset.group;
 filters.forEach(x=>x.setAttribute('aria-pressed',String(x===button)));
 pieces.forEach(card=>{card.hidden=group!=='all'&&!card.dataset.cases.split(' ').includes(group)})
}
filters.forEach(b=>b.onclick=()=>filter(b));
function jump(){
 const el=pieces.find(p=>p.id===location.hash.slice(1));
 if(el?.hidden){filter(filters[0]);el.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',jump);jump();
one('a[href="#breakfast"]').addEventListener('click',()=>{if(one('#breakfast').hidden)filter(filters[0])});
