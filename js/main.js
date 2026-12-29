const $ = id => document.getElementById(id);

// Открыто или закрыто: время Ташкента, часы с двери мастерской
(function () {
  const now = new Date(Date.now() + 5 * 36e5);
  const day = now.getUTCDay(), min = now.getUTCHours() * 60 + now.getUTCMinutes();
  const sat = day === 6, end = sat ? 1080 : 1110;
  let text, on = false;
  if (day && min >= 570 && min < end) {
    if (min >= 840 && min < 880) text = 'Обед до 14:40';
    else { text = 'Открыто до ' + (sat ? '18:00' : '18:30'); on = true; }
  } else if (day && min < 570) text = 'Откроемся в 9:30';
  else text = sat ? 'Закрыто до понедельника' : 'Откроемся завтра в 9:30';
  $('open').textContent = text;
  $('dot').classList.toggle('on', on);
  document.querySelectorAll('#hours tr[data-d]').forEach(r =>
    r.classList.toggle('now', r.dataset.d.split(' ').includes(String(day))));
})();

// Поломки. part: деталь на рисунке, msg: слова для сообщения мастеру
const PROBLEMS = [
  { part: 'screen', name: 'Разбит экран', msg: 'разбит экран', tip: 'Поменяем дисплей. Можно поставить оригинал или качественную копию.' },
  { part: 'board', name: 'Не включается', msg: 'не включается', tip: 'Начнём с диагностики, чтобы найти все поломки, а не только заметную.' },
  { part: 'camera', name: 'Не работает камера', msg: 'не работает камера', tip: 'Поменяем защитное стекло или весь модуль камеры.' },
  { part: 'battery', name: 'Быстро садится', msg: 'быстро садится аккумулятор', tip: 'Поменяем аккумулятор. Большой выбор в наличии, редкие привозим под заказ.' },
  { part: 'frame', name: 'Не заряжается', msg: 'не заряжается', tip: 'Часто дело в пыли: почистим разъём. Не поможет, найдём причину на диагностике.' },
  { part: 'board', name: 'Попала вода', msg: 'попала вода', tip: 'Выключите телефон, не ставьте на зарядку и привозите скорее.' },
  { part: '', name: 'Другое устройство или поломка', msg: 'нужен ремонт', tip: 'Опишите поломку в Telegram, мастер ответит.' }
];

// Рисунок: каждая деталь нарисована плашмя и повёрнута в изометрию
const W=170,L=350,A=[.86,.36,-.72,.43],OX=330;
const rr=(x,y,w,h,r,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`;
const iso=(z,s)=>`<g transform="matrix(${A.join()},${OX},${z})">${s}</g>`;
const slab=(x,y,w,h,r,t,side,top)=>{let s='';for(let i=t;i>0;i--)s+=iso(i,rr(x,y,w,h,r,`fill="${side}"`));return s+iso(0,top)};
const chip=(x,y,w,h,c='#111')=>rr(x,y,w,h,2,`fill="${c}"`);
const LAY=[
 ['screen',slab(0,0,W,L,24,7,'#0B0912',rr(0,0,W,L,24,'fill="#0E0B18" class="hl" stroke-width="5"')+rr(7,7,W-14,L-14,18,'fill="#5B4BB0"')+`<path d="M7 210 163 70V25a18 18 0 0 0-18-18H25A18 18 0 0 0 7 25z" fill="#7566CC"/><circle cx="85" cy="20" r="5" fill="#0E0B18"/><g fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"><path d="M118 96 96 60l6-30M118 96l45-22M118 96l28 48 17 14M118 96 82 128 60 190M118 96 70 84 7 98M118 96l8 80-20 60M96 60 70 84l12 44M146 144l-20 32-44-48M102 30l40 18 21-6"/></g>`)],
 ['board',slab(12,14,W-24,120,8,5,'#0B3B2E',rr(12,14,W-24,120,8,'fill="#13654F" class="hl" stroke-width="5"')+chip(70,30,46,46,'#1B1B22')+rr(75,35,36,36,1,'fill="none" stroke="#6E6E7C"')+chip(124,28,22,34,'#24242C')+chip(24,90,34,30,'#1B1B22')+chip(66,92,26,18,'#B9BDC6')+chip(100,86,44,36,'#B9BDC6')+`<g stroke="#D9B44A" stroke-width="2" fill="none"><path d="M70 82v8M78 82v8M86 82v8M94 82v8M102 82v8M118 70h28M118 76h28"/></g><g fill="#D9B44A"><circle cx="20" cy="22" r="4"/><circle cx="150" cy="126" r="4"/></g>`)],
 ['camera',slab(20,22,42,58,10,13,'#0B0912',rr(20,22,42,58,10,'fill="#2B2833" class="hl" stroke-width="5"')+`<g><circle cx="41" cy="38" r="12" fill="#0B0912" stroke="#8D89A0" stroke-width="2"/><circle cx="41" cy="38" r="5" fill="#5B4BB0"/><circle cx="41" cy="65" r="11" fill="#0B0912" stroke="#8D89A0" stroke-width="2"/><circle cx="41" cy="65" r="4.5" fill="#5B4BB0"/></g>`)],
 ['battery',slab(32,120,106,190,6,11,'#26242C',rr(32,120,106,190,6,'fill="#3A3743" class="hl" stroke-width="5"')+rr(32,132,106,52,0,'fill="#F2B632"')+`<path d="M40 176 56 142l16 34z" fill="#17131F"/><g fill="#17131F"><rect x="80" y="144" width="50" height="8"/><rect x="80" y="157" width="42" height="4"/><rect x="80" y="165" width="48" height="4"/><rect x="80" y="173" width="34" height="4"/></g><g fill="#A9A5B8"><rect x="44" y="204" width="60" height="7"/><rect x="44" y="218" width="80" height="4"/><rect x="44" y="227" width="72" height="4"/><rect x="44" y="236" width="78" height="4"/></g>`+rr(70,110,26,12,2,'fill="#D9B44A"'))],
 ['frame',slab(0,0,W,L,24,15,'#777C88',rr(0,0,W,L,24,'fill="#B9BDC6" class="hl" stroke-width="5"')+rr(9,9,W-18,L-18,17,'fill="#4A4658"')+rr(26,112,118,204,6,'fill="#393547"')+rr(62,322,46,18,5,'fill="#D9B44A"')+rr(70,327,30,8,4,'fill="#17131F"')+chip(22,324,30,12,'#24212E')+chip(118,324,30,12,'#24212E'))],
 ['back',slab(0,0,W,L,24,6,'#1A1433',rr(0,0,W,L,24,'fill="#3F3476" class="hl" stroke-width="5"')+rr(14,14,56,78,16,'fill="#2A2252"')+'<circle cx="42" cy="36" r="13" fill="#17131F"/><circle cx="42" cy="69" r="13" fill="#17131F"/>')]];

const ORDER = ['back', 'frame', 'battery', 'board', 'camera', 'screen'];
const CLOSED = { screen: 150, camera: 162, board: 166, battery: 166, frame: 172, back: 182 };
const OPEN = { screen: 0, camera: 142, board: 152, battery: 196, frame: 278, back: 356 };
// Подписи: [деталь, текст, сторона, x и y текста, x и y точки на детали]
const TAGS = [
  ['screen', 'Экран', 'r', 604, 92, 425, 86],
  ['camera', 'Камера', 'r', 604, 164, 345, 158],
  ['board', 'Плата', 'r', 604, 236, 425, 218],
  ['battery', 'Аккумулятор', 'l', 90, 348, 160, 342],
  ['frame', 'Разъём', 'l', 70, 456, 150, 450]
];
const tel = $('tel');
tel.innerHTML = ORDER.map(k => `<g class="lay" data-k="${k}">${LAY.find(l => l[0] === k)[1]}</g>`).join('') +
  TAGS.map(([k, t, side, x, y, px, py]) => `<g class="tag" data-k="${k}" tabindex="0" role="button" aria-label="${t}"><rect class="hit" x="${side === 'r' ? x - 8 : -72}" y="${y - 30}" width="${side === 'r' ? 150 : x + 80}" height="44" rx="6"/><path d="M${side === 'r' ? x - 8 : x + 8} ${y - 6}L${px} ${py}"/><circle cx="${px}" cy="${py}" r="4"/><text x="${x}" y="${y}" text-anchor="${side === 'r' ? 'start' : 'end'}">${t}</text></g>`).join('');

const place = z => tel.querySelectorAll('.lay').forEach(g => { g.style.transform = `translateY(${z[g.dataset.k]}px)`; });
place(CLOSED);
requestAnimationFrame(() => setTimeout(() => { place(OPEN); tel.classList.add('ready'); }, 250));

// Заявка: сайт собирает текст, клиент отправляет его сам из своего Telegram
const problem = $('problem'), model = $('model');
problem.innerHTML = '<option value="">Выберите поломку</option>' + PROBLEMS.map((p, i) => `<option value="${i}">${p.name}</option>`).join('');

function link() {
  const p = PROBLEMS[problem.value], m = model.value.trim();
  const text = 'Здравствуйте! ' + (m ? m + ': ' : (p && p.part ? 'Телефон: ' : 'Мне ')) + (p ? p.msg : 'нужен ремонт') + '. Сколько будет стоить и когда можно подъехать?';
  return 'https://t.me/vipserviceuz?text=' + encodeURIComponent(text);
}
function update() {
  const p = PROBLEMS[problem.value];
  $('answer').textContent = p ? p.tip : 'Откроется Telegram с готовым сообщением, останется нажать «Отправить».';
  tel.classList.toggle('pick', !!(p && p.part));
  tel.querySelectorAll('[data-k]').forEach(g => g.classList.toggle('sel', !!p && g.dataset.k === p.part));
  $('dockTg').href = link();
}
problem.onchange = model.oninput = update;
$('form').onsubmit = e => { e.preventDefault(); window.open(link(), '_blank', 'noopener'); };
function pick(e) {
  const g = e.target.closest('[data-k]');
  const i = g ? PROBLEMS.findIndex(p => p.part === g.dataset.k) : -1;
  if (i >= 0) { problem.value = i; update(); if ($('form').getBoundingClientRect().bottom > innerHeight) $('form').scrollIntoView({ block: 'center' }); }
}
tel.onclick = pick;
tel.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
update();
