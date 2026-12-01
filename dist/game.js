'use strict';

const examples = {
  jump: [
    { label: '23-ыг ол', values: [2, 5, 8, 11, 14, 17, 20, 23, 26], target: 23 },
    { label: 'Давхардсан 7', values: [1, 2, 4, 7, 7, 7, 9, 11, 13, 15], target: 7 },
    { label: 'Жагсаалтад байхгүй 16', values: [2, 5, 8, 11, 14, 17, 20, 23, 26], target: 16 },
    { label: 'Сүүлийн блок дахь 40', values: [1, 4, 6, 9, 11, 14, 17, 22, 25, 31, 40], target: 40 },
  ],
  sort: [
    { label: 'Жимс тоолъё', values: [3, 1, 3, 2, 1, 4] },
    { label: 'Ижил тоонууд', values: [2, 1, 2, 1, 2] },
    { label: 'Дундаа хоосон утгатай', values: [4, 1, 4, 1, 3] },
    { label: 'Сөрөг тоонууд', values: [0, -2, 1, -2, 0] },
  ],
};

const lessons = {
  jump: {
    category: 'JUMP SEARCH', title: 'Тоон замаар үсэр',
    summary: 'Өсөхөөр эрэмбэлсэн жагсаалтыг жижиг блокуудад хуваагаад, хэрэгтэй блокоо олно.',
    steps: ['Блок бүрийн сүүлийн утгыг зорилтот тоотой харьцуул.', 'Сүүлийн утга бага бол дараагийн блок руу үсэр.', 'Сүүлийн утга их эсвэл тэнцүү бол тэр блокийг эхнээс нь нэг нэгээр шалга.'],
    time: 'O(√n)', space: 'O(1)', detail: 'n нь жагсаалтын урт. Блокийн хэмжээг ⌊√n⌋ гэж авсан.',
  },
  sort: {
    category: 'COUNTING SORT', title: 'Жимснүүдийг эрэмбэл',
    summary: 'Тоо бүр хэд давтагдсаныг мэдвэл жимс бүрийн гарах байрыг олж болно.',
    steps: ['Утга бүр хэд байгааг тоол.', 'Зүүнээс баруун тийш хуримтлуулж, тухайн утгаас ихгүй хэдэн жимс байгааг ол.', 'Оролтын араас урагш яв. Тухайн тоолуурыг 1-ээр бууруулаад гарсан индекс дээр жимсээ тавь.'],
    time: 'O(n + k)', space: 'O(n + k)', detail: 'n нь жимсний тоо. k = max − min + 1 нь тоолуурын тоо. A, B, C үсэг нь жимсний анхны дарааллыг тэмдэглэнэ.',
  },
};

function jumpFrames({ values, target }) {
  const frames = [];
  const size = Math.max(1, Math.floor(Math.sqrt(values.length)));
  let checks = 0;
  let current = -1;
  let start = 0;
  let end = -1;
  let result = -1;
  let scanning = false;
  const check = (stage, answer, options, prompt, hint) => {
    frames.push({ stage, answer, options, prompt, hint, checks, current, start, end, scanning });
    current = answer;
    checks += 1;
  };

  for (start = 0; start < values.length; start += size) {
    end = Math.min(start + size, values.length) - 1;
    const blockNumber = start / size + 1;
    const prompt = current === -1 ? `Зорилго ${target}. Аль индекс эхний блокийн төгсгөл вэ?`
      : `${values[current]} < ${target}. ${blockNumber}-р блокийн аль индекс дээр буух вэ?`;
    check('Үсрэх', end, Array.from({ length: values.length }, (_, i) => i), prompt, 'Одоогийн блокийн хамгийн сүүлийн нүдийг сонго.');
    if (values[end] < target) continue;

    scanning = true;
    for (let index = start; index <= end; index += 1) {
      const scanPrompt = index === start
        ? `${values[end]} ≥ ${target}. Энэ блокийн аль индексээс нэг нэгээр шалгах вэ?`
        : `${values[current]} < ${target}. Одоо аль индексийг шалгах вэ?`;
      check('Нэг нэгээр шалгах', index, Array.from({ length: values.length }, (_, i) => i), scanPrompt,
        index === start ? 'Блокийн эхний нүднээс эхэлнэ.' : 'Яг дараагийн нүдийг сонго.');
      if (values[index] === target) result = index;
      if (values[index] >= target) break;
    }
    break;
  }

  frames.push({ stage: result < 0 ? 'Олдсонгүй' : 'Оллоо!', checks, current, start, end, scanning, result,
    prompt: result < 0 ? `${target} жагсаалтад алга. Нийт ${checks} харьцуулалт хийлээ.`
      : `${target} тоог ${result} индекст оллоо! Нийт ${checks} харьцуулалт хийлээ.` });
  return { frames, size };
}

function sortFrames({ values }) {
  const frames = [];
  const low = Math.min(...values);
  const keys = Array.from({ length: Math.max(...values) - low + 1 }, (_, i) => low + i);
  const items = values.map((value, i) => ({ value, label: String.fromCharCode(65 + i) }));
  const counts = keys.map(() => 0);
  const output = items.map(() => null);
  const places = items.map((_, i) => i);
  const record = (frame) => frames.push({ ...frame, counts: [...counts], output: [...output] });

  items.forEach((item, i) => {
    record({ stage: 'Тоолох', index: i, options: keys, answer: item.value,
      prompt: `${item.value}${item.label} жимсийг аль тоолуурт нэмэх вэ?`, hint: 'Жимсний тоотой ижил утгатай тоолуурыг сонго.' });
    counts[item.value - low] += 1;
  });

  for (let bucket = 1; bucket < keys.length; bucket += 1) {
    const key = keys[bucket];
    const answer = counts[bucket - 1] + counts[bucket];
    record({ stage: 'Хуримтлуулах', bucket, options: [...new Set([counts[bucket - 1], counts[bucket], answer, Math.min(values.length, answer + 1)])].sort((a, b) => a - b), answer,
      prompt: `${key} болон түүнээс бага утгатай нийт хэдэн жимс байна?`,
      hint: 'Тодруулсан тоолуур дээр зүүн талын хөрш тоолуурын утгыг нэм.' });
    counts[bucket] = answer;
  }

  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = items[index];
    const bucket = item.value - low;
    const answer = counts[bucket] - 1;
    record({ stage: 'Байрлуулах', index, bucket, options: places, answer,
      prompt: `${item.value}${item.label} жимсийг гаралтын аль индекст тавих вэ?`,
      hint: 'Тодруулсан тоолуурын утгаас 1-ийг хас.' });
    counts[bucket] -= 1;
    output[answer] = item;
  }

  record({ stage: 'Эрэмбэллээ!', prompt: 'Жимснүүд өсөхөөр эрэмбэлэгдлээ! Ижил тоотой жимснүүд анхны дарааллаараа үлдсэн. Үүнийг тогтвортой эрэмбэлэлт гэдэг.' });
  return { frames, keys, items };
}

const sprite = [
  '                ', '        kk      ', '       koGk     ', '      kkoo kk   ',
  '     kttkkkkbk  ', '  kkktTTTTTTTbk ', ' ktbTTTTTkTTTTbk', 'ktbTTTTTTTTrrbbk',
  'kTTTTTTTTTTbbkbk', 'kTTTTTTTTTTbbbbk', 'ktTTTTTTTTTTbbk ', ' ktTTTTTTTTTkk  ',
  ' ktttttttTtbk   ', '  kbbkkkbbkk    ', '   kk   kk      ', '                ',
];
const colors = { k: '#2e221b', T: '#d79962', t: '#b3764b', b: '#905b42', r: '#e9aa86', o: '#ee8f32', G: '#527548' };
function drawCapy(canvas) {
  const ctx = canvas.getContext('2d');
  sprite.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel === ' ') return;
    ctx.fillStyle = colors[pixel];
    ctx.fillRect(x, y, 1, 1);
  }));
}

function jumpBoard(frame, example, model) {
  const cells = example.values.map((value, i) => {
    const classes = ['cell'];
    if (i < frame.start) classes.push('skipped');
    if (frame.scanning && i >= frame.start && i <= frame.end) classes.push('in-block');
    if (i === frame.current) classes.push('current');
    if (i === frame.result) classes.push('found');
    if ((i + 1) % model.size === 0 || i === example.values.length - 1) classes.push('edge');
    const marker = i === frame.current ? '<canvas data-capy width="16" height="16" aria-label="Капибарагийн байрлал"></canvas>' : '';
    return `<div class="${classes.join(' ')}"><div class="sprite-slot">${marker}</div><div class="cell-value">${value}</div><small>${i}</small></div>`;
  });
  return `<div class="row-title"><span>Эрэмбэлсэн тоонууд</span><span>Харьцуулалт ${frame.checks}</span></div><div class="jump-strip" style="--cells:${cells.length}">${cells.join('')}</div>`;
}

function sortBoard(frame, model) {
  const input = model.items.map((item, index) => {
    const active = frame.index === index;
    const used = (frame.stage === 'Тоолох' && index < frame.index) || (frame.stage === 'Байрлуулах' && index > frame.index);
    return `<div class="fruit ${active ? 'current' : used ? 'used' : ''}"><span class="fruit-label"><span class="tile-icon" aria-hidden="true">◆</span>${item.value}${item.label}</span></div>`;
  });
  const counts = model.keys.map((key, bucket) => `<div class="bucket ${bucket === frame.bucket ? 'current' : ''}"><small>Утга ${key}</small><span>${frame.counts[bucket]}</span></div>`);
  const output = frame.output.map((item, i) => `<div class="fruit ${item ? 'filled' : 'empty'}"><span>${item ? `${item.value}${item.label}` : '·'}</span><small>${i}</small></div>`);
  const countLabel = frame.stage === 'Тоолох' ? 'Тоолуур' : frame.stage === 'Хуримтлуулах' ? 'Хуримтлагдсан тоо' : 'Байрлуулах тоолуур';
  return `<div class="row-title">Оролт</div><div class="fruit-row" style="--cells:${input.length}">${input.join('')}</div>
    <div class="row-title">${countLabel}</div><div class="bucket-row" style="--cells:${counts.length}">${counts.join('')}</div>
    <div class="row-title">Гаралт <span>Индекс 0-ээс эхэлнэ</span></div><div class="fruit-row" style="--cells:${output.length}">${output.join('')}</div>`;
}

const $ = (id) => document.getElementById(id);
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const prompt = $('prompt');
const choices = $('choices');
const feedback = $('feedback');
const selector = $('example');
const auto = $('auto');
let mode = 'jump';
let example;
let model;
let step = 0;
let timer = null;

function setFeedback(message = '', correct = false) {
  feedback.textContent = message;
  feedback.classList.toggle('good', correct);
}

function stopAuto() {
  clearInterval(timer);
  timer = null;
  auto.textContent = '▸ Авто';
  auto.setAttribute('aria-pressed', 'false');
}

function move(delta, message = '') {
  step = Math.max(0, Math.min(model.frames.length - 1, step + delta));
  if (step === model.frames.length - 1) stopAuto();
  render();
  setFeedback(message, Boolean(message));
}

function render() {
  const frame = model.frames[step];
  const done = step === model.frames.length - 1;
  $('stage').textContent = frame.stage;
  $('board').innerHTML = mode === 'jump' ? jumpBoard(frame, example, model) : sortBoard(frame, model);
  $('board').querySelectorAll('canvas[data-capy]').forEach(drawCapy);
  prompt.textContent = frame.prompt;
  choices.replaceChildren();
  for (const value of frame.options ?? []) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer';
    button.textContent = value;
    if (mode === 'jump' || frame.stage === 'Байрлуулах') button.setAttribute('aria-label', `${value} индекс`);
    button.addEventListener('click', () => {
      stopAuto();
      if (value === frame.answer) {
        move(1, 'Зөв!');
        prompt.focus({ preventScroll: true });
      } else {
        setFeedback(`Дахиад оролдоорой. ${frame.hint}`);
      }
    });
    choices.append(button);
  }
  $('back').disabled = step === 0;
  $('next').disabled = done;
  auto.disabled = done;
  $('progress').textContent = done ? 'Дууслаа ✓' : `Алхам ${step + 1} / ${model.frames.length - 1}`;
}

function loadExample() {
  stopAuto();
  example = examples[mode][Number(selector.value)];
  model = mode === 'jump' ? jumpFrames(example) : sortFrames(example);
  $('setup-meta').textContent = mode === 'jump' ? `Зорилго ${example.target} · Блок ${model.size}` : `n = ${model.items.length} · k = ${model.keys.length}`;
  step = 0;
  render();
  setFeedback();
}

function selectMode(nextMode) {
  mode = nextMode;
  const lesson = lessons[mode];
  for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  $('game-category').textContent = lesson.category;
  $('game-title').textContent = lesson.title;
  $('summary').textContent = lesson.summary;
  $('steps').innerHTML = lesson.steps.map((line) => `<li>${line}</li>`).join('');
  $('complexity').innerHTML = `<code>Хугацаа ${lesson.time}</code><code>Санах ой ${lesson.space}</code><p>${lesson.detail}</p>`;
  selector.replaceChildren(...examples[mode].map((entry, i) => new Option(entry.label, i)));
  loadExample();
}

prompt.tabIndex = -1;
modeButtons.forEach((button) => button.addEventListener('click', () => selectMode(button.dataset.mode)));
selector.addEventListener('change', loadExample);
$('reset').addEventListener('click', loadExample);
for (const [id, delta] of [['back', -1], ['next', 1]]) {
  $(id).addEventListener('click', () => {
    stopAuto();
    move(delta);
  });
}
auto.addEventListener('click', () => {
  if (timer !== null) {
    stopAuto();
    return;
  }
  auto.textContent = 'Ⅱ Зогсоох';
  auto.setAttribute('aria-pressed', 'true');
  timer = setInterval(() => move(1), 1200);
  move(1);
});
document.querySelectorAll('canvas[data-capy]').forEach(drawCapy);
selectMode('jump');
