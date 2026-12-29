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
  { part: 'battery', name: 'Быстро садится', msg: 'быстро садится аккумулятор', tip: 'Поменяем аккумулятор. Большой выбор в наличии, редкие привозим под заказ.' },
  { part: 'board', name: 'Не включается', msg: 'не включается', tip: 'Начнём с диагностики, чтобы найти все поломки, а не только заметную.' },
  { part: 'frame', name: 'Не заряжается', msg: 'не заряжается', tip: 'Часто дело в пыли: почистим разъём. Не поможет, найдём причину на диагностике.' },
  { part: 'camera', name: 'Не работает камера', msg: 'не работает камера', tip: 'Поменяем защитное стекло или весь модуль камеры.' },
  { part: '', name: 'Попала вода', msg: 'попала вода', tip: 'Выключите устройство, не ставьте на зарядку и привозите скорее.' },
  { part: '', name: 'Ноутбук или компьютер', msg: 'нужен ремонт ноутбука или компьютера', tip: 'Почистим, поменяем детали, починим плату или видеокарту.' },
  { part: '', name: 'Другое', msg: 'нужен ремонт', tip: 'Опишите поломку в Telegram, мастер ответит.' }
];

// Телефон в разборе. Слои снизу вверх: [деталь, сдвиг x, y закрыт, y открыт]
const LAYERS = [
  ['back', 0, 470, 838], ['frame', 0, 440, 700], ['battery', -41, 440, 530],
  ['board', 204, 270, 330], ['camera', 149, 210, 215], ['screen', 0, 410, 0]
];
// Подписи: [деталь, текст, центр x, y, ширина, точка на детали x, y]
const TAGS = [
  ['screen', 'Экран', 1210, 330, 220, 915, 330],
  ['camera', 'Камера', 1210, 520, 250, 780, 572],
  ['board', 'Плата', 1220, 700, 210, 960, 692],
  ['battery', 'Аккумулятор', 45, 830, 380, 310, 930],
  ['frame', 'Разъём', 60, 1380, 240, 262, 1282]
];
const tel = $('tel');
tel.innerHTML = LAYERS.map(([k]) => `<image class="lay" data-k="${k}" href="images/3d/${k}.webp" width="1100" height="720"/>`).join('') +
  TAGS.map(([k, t, x, y, w, px, py]) => `<g class="tag" data-k="${k}" tabindex="0" role="button" aria-label="${t}"><path d="M${x} ${y}L${px} ${py}"/><circle cx="${px}" cy="${py}" r="8"/><rect x="${x - w / 2}" y="${y - 42}" width="${w}" height="84" rx="22"/><text x="${x}" y="${y + 15}">${t}</text></g>`).join('');
const place = i => LAYERS.forEach(l => { tel.querySelector(`.lay[data-k=${l[0]}]`).style.transform = `translate(${l[1]}px,${l[i]}px)`; });
place(2);
addEventListener('load', () => setTimeout(() => { place(3); tel.classList.add('ready'); }, 200));

// Марки телефонов бегущей строкой. true: на значке уже написано название
const BRANDS = [['apple', 'Apple'], ['samsung', 'Samsung', true], ['xiaomi', 'Xiaomi'], ['huawei', 'Huawei'], ['nokia', 'Nokia', true], ['google', 'Google Pixel'], ['sony', 'Sony', true], ['asus', 'Asus', true], ['lg', 'LG', true], ['htc', 'HTC', true], ['meizu', 'Meizu', true]];
const row = BRANDS.map(([f, n, word]) => `<span class="${word ? 'w' : ''}"><img src="images/brands/${f}.svg" alt="${word ? n : ''}">${word ? '' : n}</span>`).join('');
$('track').innerHTML = row + `<div aria-hidden="true" style="display:contents">${row}</div>`;

// Заявка: сайт собирает текст, клиент отправляет его сам из своего Telegram
let chosen = null;
$('opts').innerHTML = PROBLEMS.map((p, i) => `<div><input type="radio" name="problem" id="p${i}" value="${i}"><label for="p${i}">${p.name}</label></div>`).join('');
function message() {
  const m = $('model').value.trim();
  const what = chosen ? chosen.msg : 'нужен ремонт';
  const start = m ? m + ': ' + what : what[0].toUpperCase() + what.slice(1);
  return `Здравствуйте! ${start}. Сколько будет стоить и когда можно подъехать?`;
}
function update() {
  const url = 'https://t.me/vipserviceuz?text=' + encodeURIComponent(message());
  $('bubble').textContent = message();
  $('tip').textContent = chosen ? chosen.tip : 'Откроется Telegram с этим текстом, останется нажать «Отправить».';
  $('dockTg').href = url;
  tel.classList.toggle('pick', !!(chosen && chosen.part));
  tel.querySelectorAll('[data-k]').forEach(g => g.classList.toggle('sel', !!chosen && g.dataset.k === chosen.part));
  return url;
}
$('opts').onchange = e => { chosen = PROBLEMS[e.target.value]; update(); };
$('model').oninput = update;
$('form').onsubmit = e => { e.preventDefault(); window.open(update(), '_blank', 'noopener'); };
function pick(e) {
  const g = e.target.closest('.tag');
  if (!g) return;
  const i = PROBLEMS.findIndex(p => p.part === g.dataset.k);
  $('p' + i).checked = true;
  chosen = PROBLEMS[i];
  update();
  setTimeout(() => $('price').scrollIntoView(), 650);
}
tel.onclick = pick;
tel.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
update();

// Отзывы: стрелки
const rail = $('rail');
const arrows = () => { $('prev').disabled = rail.scrollLeft < 8; $('next').disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
$('prev').onclick = () => rail.scrollBy({ left: -414, behavior: 'smooth' });
$('next').onclick = () => rail.scrollBy({ left: 414, behavior: 'smooth' });
rail.onscroll = arrows; onresize = arrows; arrows();
