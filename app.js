/* Discipleship School: a small offline-first PWA. All data stays on this device (localStorage). */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('#view');

/* ---------- State ---------- */

const KEY = 'discipleship-school.v1';
const blank = () => ({ settings: { name: '', hourGoal: 60 }, days: {}, reviews: {}, studies: [], verses: [], timer: null,
  sphere: { area: '', field: '', vision: '', goals: [] } });
let S = load();

function load() {
  try {
    const s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {});
    s.settings = Object.assign(blank().settings, s.settings);
    s.sphere = Object.assign(blank().sphere, s.sphere);
    return s;
  } catch { return blank(); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
function weekKey(d = new Date()) { return dayKey(addDays(d, -((d.getDay() + 6) % 7))); }

function newDay() {
  return { rhythms: {}, prayerMin: 0, word: { passage: '', note: '' }, work: { intent: '', done: false },
    spirit: { prompting: '', obeyed: false }, salt: '', step: { text: '', christ: '', done: false } };
}
function today() { return S.days[dayKey()] ||= newDay(); }

// The seven daily marks of a kept day.
function dayChecks(d) {
  const goal = S.settings.hourGoal;
  return [
    { id: 'rhythms', ok: RHYTHMS.every(r => d.rhythms?.[r.id]) },
    { id: 'hour', ok: (d.prayerMin || 0) >= goal },
    { id: 'word', ok: !!d.word?.passage?.trim() },
    { id: 'work', ok: !!d.work?.done },
    { id: 'spirit', ok: !!d.spirit?.obeyed },
    { id: 'fragrance', ok: !!d.salt?.trim() },
    { id: 'advance', ok: !!d.step?.done }
  ];
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Routing ---------- */

let tick = null;
const routes = { today: renderToday, pray: renderPray, word: renderWord, pattern: renderPattern, growth: renderGrowth };

function route() {
  clearInterval(tick); tick = null;
  const [name, ...rest] = (location.hash.slice(1) || 'today').split('/');
  const r = routes[name] ? name : 'today';
  $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === r));
  routes[r](rest);
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);

/* Binds inputs carrying data-path="a.b" to fields of obj, saving on every change. */
function bind(root, obj, onChange) {
  $$('[data-path]', root).forEach(el => {
    const path = el.dataset.path.split('.');
    const val = path.reduce((o, k) => o?.[k], obj);
    if (el.type === 'checkbox') el.checked = !!val; else el.value = val ?? '';
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
      let o = obj; for (const k of path.slice(0, -1)) o = o[k] ||= {};
      o[path.at(-1)] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) || 0 : el.value;
      save(); onChange?.();
    });
  });
}

const verseHTML = v => `<blockquote class="verse">${esc(v.text)}<cite>${esc(v.ref)} (KJV)</cite></blockquote>`;
const markById = id => MARKS.find(m => m.id === id);
const markLink = id => `<a class="mark-tag" href="#pattern/${id}">${esc(markById(id).title)}</a>`;

/* ---------- Today ---------- */

function renderToday() {
  const d = today();
  const now = new Date();
  const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
  const focus = MARKS[doy % MARKS.length];
  const hour = now.getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = S.settings.name ? `, ${esc(S.settings.name)}` : '';

  view.innerHTML = `
    <section class="card hero">
      <div class="row between">
        <div class="grow">
          <div class="kicker">${now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1>${greet}${name}</h1>
          <p class="muted small">Today’s focus: <a href="#pattern/${focus.id}" style="color:#f1e4c2">${esc(focus.title)}</a></p>
        </div>
        <div class="ring" id="ring"><span id="ringTxt">0/7</span></div>
      </div>
      ${verseHTML(focus.verse)}
    </section>

    <section class="card">
      <div class="row between"><h2>Rhythms of prayer</h2>${markLink('rhythms')}</div>
      <p class="muted small">“Evening, and morning, and at noon, will I pray.” Tap each one as you keep it.</p>
      <div class="pills">${RHYTHMS.map(r => `
        <button class="pill ${d.rhythms[r.id] ? 'on' : ''}" data-rhythm="${r.id}" title="${esc(r.ref)}">
          <b>${r.label}</b><span class="small">${d.rhythms[r.id] ? 'Kept ✓' : r.ref}</span></button>`).join('')}
      </div>
    </section>

    <section class="card">
      <div class="row between"><h2>The hour</h2>${markLink('hour')}</div>
      <div class="row between small"><span><b id="pmin">${d.prayerMin}</b> of ${S.settings.hourGoal} minutes</span><span class="muted">Could ye not watch one hour?</span></div>
      <div class="bar" style="margin:8px 0 12px"><i id="pbar"></i></div>
      <div class="row">
        <a class="btn gold" href="#pray">${S.timer ? 'Return to prayer' : 'Begin the hour'}</a>
        <button class="btn small ghost" data-add="15">+15 min</button>
        <button class="btn small ghost" data-add="-15">−15</button>
      </div>
    </section>

    <section class="card">
      <div class="row between"><h2>The Word</h2>${markLink('word')}</div>
      <label class="field">Passage read today<input type="text" data-path="word.passage" placeholder="e.g. John 15"></label>
      <label class="field">What is God saying? What will I obey?<textarea data-path="word.note"></textarea></label>
      <p class="small" style="margin-top:8px"><a href="#word">Do a deeper study →</a></p>
    </section>

    <section class="card">
      <div class="row between"><h2>Work heartily</h2>${markLink('work')}</div>
      <label class="field">The task I will do “as unto the Lord” today<input type="text" data-path="work.intent"></label>
      <label class="check"><input type="checkbox" data-path="work.done"> I worked diligently and finished well</label>
    </section>

    <section class="card">
      <div class="row between"><h2>Led by the Spirit</h2>${markLink('spirit')}</div>
      <label class="field">A prompting or leading I noticed<textarea data-path="spirit.prompting" placeholder="What did you sense? Does it agree with Scripture?"></textarea></label>
      <label class="check"><input type="checkbox" data-path="spirit.obeyed"> I obeyed promptly</label>
    </section>

    <section class="card">
      <div class="row between"><h2>Fragrance & salt</h2>${markLink('fragrance')}</div>
      <label class="field">Where did I carry Christ, bless someone, or speak with grace today?<textarea data-path="salt"></textarea></label>
    </section>

    <section class="card">
      <div class="row between"><h2>Advance in my field</h2>${markLink('advance')}</div>
      ${sphereName() ? `<p class="small muted">${esc(sphereName())}${openGoals().length ? ' · Goals: ' + openGoals().map(g => esc(g.text)).join(' · ') : ''}</p>`
        : `<p class="small"><a href="#growth">Name your sphere and set goals →</a></p>`}
      <label class="field">Today’s step to take ground<input type="text" data-path="step.text"></label>
      <label class="field">How will I keep Christ central in it?<input type="text" data-path="step.christ"></label>
      <label class="check"><input type="checkbox" data-path="step.done"> Done, for His glory</label>
    </section>`;

  const refresh = () => {
    const n = dayChecks(d).filter(c => c.ok).length;
    $('#ring').style.setProperty('--p', Math.round(n / 7 * 100));
    $('#ringTxt').textContent = `${n}/7`;
    $('#pmin').textContent = d.prayerMin;
    $('#pbar').style.width = Math.min(100, d.prayerMin / S.settings.hourGoal * 100) + '%';
  };
  bind(view, d, refresh);
  $$('[data-rhythm]').forEach(b => b.onclick = () => {
    const id = b.dataset.rhythm; d.rhythms[id] = !d.rhythms[id]; save();
    b.classList.toggle('on', d.rhythms[id]);
    $('span', b).textContent = d.rhythms[id] ? 'Kept ✓' : RHYTHMS.find(r => r.id === id).ref;
    refresh();
  });
  $$('[data-add]').forEach(b => b.onclick = () => {
    d.prayerMin = Math.max(0, d.prayerMin + Number(b.dataset.add)); save(); refresh();
  });
  refresh();
}

/* ---------- Pray (guided hour) ---------- */

function segmentsFor(total) {
  const scale = total / 60; let at = 0;
  return HOUR_SEGMENTS.map(s => { const len = s.min * scale * 60; const seg = { ...s, start: at, len }; at += len; return seg; });
}
const fmt = sec => { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ':' + pad(m) : m) + ':' + pad(s); };
function elapsed(t) { return ((t.pausedAt || Date.now()) - t.start - t.pausedMs) / 1000 + t.skip; }
function prayedSec(t) { return elapsed(t) - t.skip; }

let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.onrelease = () => wakeLock = null; }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* not supported or denied */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.timer && !S.timer.pausedAt) keepAwake(true); });

function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, .35].forEach((t, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = i ? 659 : 523; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(.2, ctx.currentTime + t + .05);
      g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + t + 1.2);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 1.3);
    });
  } catch { }
  navigator.vibrate?.([120, 80, 120]);
}

function renderPray() {
  if (S.timer) return renderTimer();
  const goal = S.settings.hourGoal;
  view.innerHTML = `
    <section class="card hero">
      <div class="kicker">The hour</div>
      <h1>Watch with Him</h1>
      ${verseHTML(markById('hour').verse)}
      <p class="muted small">Your screen stays awake and a soft chime marks each movement. When you finish, the time you prayed is added to today.</p>
    </section>
    <section class="card">
      <h2>Length</h2>
      <div class="pills" id="lens">${[30, 45, 60, 90, 120].map(m => `<button class="pill ${m === goal ? 'on' : ''}" data-len="${m}"><b>${m}</b><span class="small">min</span></button>`).join('')}</div>
      <ul class="segs" id="segs" style="margin-top:12px"></ul>
      <button class="btn gold block" id="begin" style="margin-top:14px">Begin</button>
    </section>
    <section class="card">
      <h2>Fixed hours of prayer</h2>
      <p class="muted small">Short returns to God through the day. Tick them off on the Today tab.</p>
      ${RHYTHMS.map(r => `<h3 style="margin-top:12px">${r.label}</h3>${verseHTML(r)}`).join('')}
      <h3 style="margin-top:12px">At midday, pray slowly</h3>
      <p class="small">Our Father which art in heaven, Hallowed be thy name. Thy kingdom come. Thy will be done in earth, as it is in heaven. Give us this day our daily bread. And forgive us our debts, as we forgive our debtors. And lead us not into temptation, but deliver us from evil: For thine is the kingdom, and the power, and the glory, for ever. Amen. <span class="muted">(Matthew 6:9–13)</span></p>
      <h3 style="margin-top:12px">Evening examen</h3>
      <ul class="small"><li>Where did I see God at work today?</li><li>Where did I resist Him or fail? Confess it.</li><li>What am I thankful for?</li><li>I give You tonight and tomorrow.</li></ul>
    </section>`;
  let len = goal;
  const drawSegs = () => $('#segs').innerHTML = segmentsFor(len).map(s => `<li><span>${esc(s.title)}</span><span class="muted">${Math.round(s.len / 60)} min</span></li>`).join('');
  $$('[data-len]').forEach(b => b.onclick = () => { len = Number(b.dataset.len); $$('[data-len]').forEach(x => x.classList.toggle('on', x === b)); drawSegs(); });
  drawSegs();
  $('#begin').onclick = () => {
    S.timer = { start: Date.now(), total: len, pausedAt: null, pausedMs: 0, skip: 0, seg: 0 }; save();
    keepAwake(true); chime(); renderTimer();
  };
}

function renderTimer() {
  const t = S.timer, segs = segmentsFor(t.total);
  view.innerHTML = `
    <section class="card timer">
      <div class="kicker" id="segNum"></div>
      <h1 id="segTitle"></h1>
      <div class="clock" id="clock"></div>
      <div class="muted small" id="overall"></div>
      <div class="bar" style="margin:10px 0"><i id="obar"></i></div>
      <div id="segVerse" style="text-align:left"></div>
      <ul id="segPrompts" style="text-align:left"></ul>
      <div class="row" style="justify-content:center">
        <button class="btn" id="pause"></button>
        <button class="btn ghost" id="next">Next ›</button>
        <button class="btn gold" id="end">Finish</button>
      </div>
    </section>
    <section class="card"><ul class="segs" id="segList"></ul></section>`;

  let shown = -1;
  const draw = () => {
    const e = elapsed(t);
    if (e >= t.total * 60) return finish(true);
    const i = segs.findIndex(s => e < s.start + s.len);
    const s = segs[i];
    if (i !== shown) {
      if (shown !== -1) chime();
      shown = i; t.seg = i; save();
      $('#segNum').textContent = `Movement ${i + 1} of ${segs.length}`;
      $('#segTitle').textContent = s.title;
      $('#segVerse').innerHTML = verseHTML(s);
      $('#segPrompts').innerHTML = s.prompts.map(p => `<li>${esc(p)}</li>`).join('');
      $('#segList').innerHTML = segs.map((x, j) => `<li class="${j < i ? 'done' : j === i ? 'now' : ''}"><span>${esc(x.title)}</span><span>${Math.round(x.len / 60)} min</span></li>`).join('');
    }
    $('#clock').textContent = fmt(s.start + s.len - e);
    $('#overall').textContent = `${fmt(e)} of ${t.total}:00`;
    $('#obar').style.width = (e / (t.total * 60) * 100) + '%';
    $('#pause').textContent = t.pausedAt ? 'Resume' : 'Pause';
  };

  $('#pause').onclick = () => {
    if (t.pausedAt) { t.pausedMs += Date.now() - t.pausedAt; t.pausedAt = null; keepAwake(true); }
    else { t.pausedAt = Date.now(); keepAwake(false); }
    save(); draw();
  };
  $('#next').onclick = () => { const e = elapsed(t), s = segs[t.seg]; t.skip += (s.start + s.len) - e; save(); draw(); };
  $('#end').onclick = () => { if (confirm('Finish now and log the time you prayed?')) finish(false); };

  function finish(complete) {
    clearInterval(tick); tick = null;
    const min = Math.round(Math.min(prayedSec(t), t.total * 60 - t.skip) / 60);
    today().prayerMin += min; S.timer = null; save(); keepAwake(false);
    if (complete) chime();
    view.innerHTML = `
      <section class="card hero" style="text-align:center">
        <div class="kicker">${complete ? 'The hour is complete' : 'Prayer logged'}</div>
        <h1>${min} minute${min === 1 ? '' : 's'} with the Lord</h1>
        <p class="muted">Today: ${today().prayerMin} of ${S.settings.hourGoal} minutes.</p>
        ${verseHTML({ ref: 'Matthew 6:6', text: 'Thy Father which seeth in secret shall reward thee openly.' })}
      </section>
      <section class="card">
        <h2>What did you sense?</h2>
        <label class="field">Write it down and test it by the Word<textarea id="sense">${esc(today().spirit.prompting)}</textarea></label>
        <a class="btn block" href="#today" id="done" style="margin-top:12px">Save & return to Today</a>
      </section>`;
    $('#done').onclick = () => { today().spirit.prompting = $('#sense').value; save(); };
  }

  draw();
  tick = setInterval(draw, 500);
  if (!t.pausedAt) keepAwake(true);
}

/* ---------- Word ---------- */

function renderWord() {
  view.innerHTML = `
    <section class="card hero">
      <div class="kicker">Rightly dividing</div>
      <h1>The Word</h1>
      ${verseHTML(markById('word').verse)}
    </section>

    <section class="card">
      <h2>How to handle the Word</h2>
      ${STUDY_PRINCIPLES.map(([h, p]) => `<p><b>${esc(h)}.</b> ${esc(p)}</p>`).join('')}
    </section>

    <section class="card">
      <h2>New study</h2>
      <p class="muted small">Observation → Interpretation → Application</p>
      <form id="studyForm">
        <label class="field">Passage<input type="text" name="passage" required placeholder="e.g. Romans 12:1–2"></label>
        <label class="field">Observe: What does it say? (who, what, where, when, repeated words, commands)<textarea name="obs"></textarea></label>
        <label class="field">Interpret: What did it mean to the first hearers? How does it point to Christ?<textarea name="int"></textarea></label>
        <label class="field">Apply: What will I believe, change or do? Be specific.<textarea name="app"></textarea></label>
        <button class="btn block" style="margin-top:12px">Save study</button>
      </form>
    </section>

    <section class="card">
      <h2>Studies <span class="muted small">(${S.studies.length})</span></h2>
      ${S.studies.length ? S.studies.map(s => `
        <details><summary>${esc(s.passage)} <span class="muted small">· ${esc(s.date)}</span></summary>
          ${s.obs ? `<p><b>Observe.</b> ${esc(s.obs)}</p>` : ''}
          ${s.int ? `<p><b>Interpret.</b> ${esc(s.int)}</p>` : ''}
          ${s.app ? `<p><b>Apply.</b> ${esc(s.app)}</p>` : ''}
          <button class="btn small ghost" data-del-study="${s.id}">Delete</button>
        </details>`).join('') : '<p class="muted small">No studies yet.</p>'}
    </section>

    <section class="card">
      <h2>Memory verses</h2>
      <p class="muted small">“Thy word have I hid in mine heart, that I might not sin against thee.” (Psalm 119:11). Tap a verse to hide or show its text while you practise.</p>
      <form id="verseForm">
        <label class="field">Reference<input type="text" name="ref" required placeholder="e.g. Galatians 2:20"></label>
        <label class="field">Text<textarea name="text" required></textarea></label>
        <button class="btn block" style="margin-top:12px">Add verse</button>
      </form>
      <div style="margin-top:10px">
        ${S.verses.map(v => `
          <div class="verse-card" data-verse="${v.id}" style="padding:10px 0;border-top:1px solid var(--line);cursor:pointer">
            <div class="row between"><b>${esc(v.ref)}</b>
              <span class="row"><label class="check small" style="margin:0" onclick="event.stopPropagation()"><input type="checkbox" data-know="${v.id}" ${v.known ? 'checked' : ''}> Known</label>
              <button class="btn small ghost" data-del-verse="${v.id}">✕</button></span></div>
            <div class="vtext small">${esc(v.text)}</div>
          </div>`).join('')}
      </div>
    </section>`;

  $('#studyForm').onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    S.studies.unshift({ id: Date.now(), date: dayKey(), ...f });
    const d = today(); if (!d.word.passage) d.word.passage = f.passage;
    save(); toast('Study saved'); renderWord();
  };
  $('#verseForm').onsubmit = e => {
    e.preventDefault();
    S.verses.unshift({ id: Date.now(), ...Object.fromEntries(new FormData(e.target)), known: false });
    save(); toast('Verse added'); renderWord();
  };
  $$('[data-del-study]').forEach(b => b.onclick = () => { if (confirm('Delete this study?')) { S.studies = S.studies.filter(s => s.id != b.dataset.delStudy); save(); renderWord(); } });
  $$('[data-del-verse]').forEach(b => b.onclick = e => { e.stopPropagation(); if (confirm('Delete this verse?')) { S.verses = S.verses.filter(v => v.id != b.dataset.delVerse); save(); renderWord(); } });
  $$('[data-know]').forEach(c => c.onchange = () => { S.verses.find(v => v.id == c.dataset.know).known = c.checked; save(); });
  $$('[data-verse]').forEach(el => el.onclick = () => el.classList.toggle('hide'));
}

/* ---------- Pattern ---------- */

function renderPattern([id]) {
  const m = markById(id);
  if (m) {
    const idx = MARKS.indexOf(m);
    const latest = Object.keys(S.reviews).sort().reverse().map(k => S.reviews[k].ratings?.[m.id]).find(Boolean);
    view.innerHTML = `
      <p><a href="#pattern">‹ The pattern</a></p>
      <section class="card hero">
        <div class="kicker">Mark ${idx + 1} of ${MARKS.length} · ${esc(m.tag)}</div>
        <h1>${esc(m.title)}</h1>
        ${verseHTML(m.verse)}
      </section>
      <section class="card"><p>${esc(m.summary)}</p>
        ${latest ? `<p class="small muted">Your latest weekly rating: <b>${latest} / 5</b></p>` : ''}</section>
      <section class="card"><h2>Signs of growth</h2><ul>${m.signs.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
      <section class="card"><h2>Practices</h2><ul>${m.practices.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>
      <section class="card"><h2>Go deeper</h2><p>${m.more.map(esc).join(' · ')}</p></section>
      <div class="row between">
        ${idx > 0 ? `<a class="btn ghost small" href="#pattern/${MARKS[idx - 1].id}">‹ ${esc(MARKS[idx - 1].title)}</a>` : '<span></span>'}
        ${idx < MARKS.length - 1 ? `<a class="btn ghost small" href="#pattern/${MARKS[idx + 1].id}">${esc(MARKS[idx + 1].title)} ›</a>` : ''}
      </div>`;
    return;
  }
  view.innerHTML = `
    <section class="card hero">
      <div class="kicker">The pattern</div>
      <h1>Marks of a disciple</h1>
      <p class="muted">“Hold fast the form of sound words, which thou hast heard of me, in faith and love which is in Christ Jesus.” (2 Timothy 1:13)</p>
    </section>
    <div class="mark-list">${MARKS.map((m, i) => `
      <a class="card" href="#pattern/${m.id}"><div class="row">
        <div class="num">${i + 1}</div>
        <div class="grow"><h3 style="margin:0">${esc(m.title)}</h3><div class="muted small">${esc(m.tag)} · ${esc(m.verse.ref)}</div></div>
        <span class="muted">›</span></div></a>`).join('')}
    </div>`;
}

/* ---------- Growth ---------- */

function stats(n) {
  let mins = 0, hourDays = 0, rhythm = 0, word = 0, steps = 0;
  for (let i = 0; i < n; i++) {
    const d = S.days[dayKey(addDays(new Date(), -i))]; if (!d) continue;
    mins += d.prayerMin || 0;
    if ((d.prayerMin || 0) >= S.settings.hourGoal) hourDays++;
    rhythm += RHYTHMS.filter(r => d.rhythms?.[r.id]).length;
    if (d.word?.passage?.trim()) word++;
    if (d.step?.done) steps++;
  }
  return { avg: Math.round(mins / n), hourDays, rhythmPct: Math.round(rhythm / (n * 3) * 100), word, steps };
}

function streak() {
  let n = 0, d = new Date();
  if (!dayChecks(S.days[dayKey(d)] || newDay())[1].ok) d = addDays(d, -1); // today still in progress
  while (S.days[dayKey(d)] && (S.days[dayKey(d)].prayerMin || 0) >= S.settings.hourGoal) { n++; d = addDays(d, -1); }
  return n;
}

const sphereName = () => S.sphere.field || S.sphere.area;
const openGoals = () => S.sphere.goals.filter(g => !g.done);

function renderGrowth() {
  const wk = weekKey();
  const rev = S.reviews[wk] ||= { ratings: {}, grew: '', repent: '', next: '' };
  const sp = S.sphere;
  const w = stats(7), m = stats(30);
  const days = [...Array(14)].map((_, i) => addDays(new Date(), i - 13));
  const max = Math.max(S.settings.hourGoal, ...days.map(d => S.days[dayKey(d)]?.prayerMin || 0));
  const past = Object.keys(S.reviews).filter(k => k !== wk && Object.keys(S.reviews[k].ratings || {}).length).sort().reverse();

  view.innerHTML = `
    <section class="card hero">
      <div class="kicker">Growth</div>
      <h1>Pressing on</h1>
      <p class="muted">“Forgetting those things which are behind, and reaching forth unto those things which are before, I press toward the mark.” (Philippians 3:13–14)</p>
    </section>

    <section class="card" id="sphere">
      <div class="row between"><h2>My sphere</h2>${markLink('advance')}</div>
      <p class="muted small">“That in all things he might have the preeminence.” Where has God placed you to take ground?</p>
      <label class="field">Sphere<select data-path="area"><option value="">Choose…</option>${SPHERES.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
      <label class="field">My specific field or role<input type="text" data-path="field" placeholder="e.g. nurse, software founder, teacher, mother of four"></label>
      <label class="field">Vision: what does my field look like with Christ preeminent?<textarea data-path="vision"></textarea></label>
      <h3 style="margin-top:14px">Goals for this season</h3>
      ${sp.goals.map(g => `<div class="row" style="padding:6px 0;border-top:1px solid var(--line)">
        <label class="check grow" style="margin:0"><input type="checkbox" data-goal="${g.id}" ${g.done ? 'checked' : ''}> <span style="${g.done ? 'text-decoration:line-through;color:var(--muted)' : ''}">${esc(g.text)}</span></label>
        <button class="btn small ghost" data-del-goal="${g.id}">✕</button></div>`).join('') || '<p class="small muted">No goals yet. Two or three is plenty.</p>'}
      <form id="goalForm" class="row" style="margin-top:8px"><input type="text" name="text" required placeholder="e.g. Earn my certification by June" style="margin:0;flex:1">
        <button class="btn small">Add</button></form>
    </section>

    <section class="card">
      <div class="row between"><h2>Last 7 days</h2><span class="mark-tag">Hour streak: ${streak()}</span></div>
      <div class="stats">
        <div class="stat"><b>${w.avg}</b><span class="small muted">avg prayer min / day</span></div>
        <div class="stat"><b>${w.hourDays}/7</b><span class="small muted">days the hour was kept</span></div>
        <div class="stat"><b>${w.rhythmPct}%</b><span class="small muted">rhythms kept</span></div>
        <div class="stat"><b>${w.word}/7</b><span class="small muted">days in the Word</span></div>
      </div>
      <h3 style="margin-top:16px">Prayer minutes, last 14 days</h3>
      <div class="chart">${days.map(d => { const v = S.days[dayKey(d)]?.prayerMin || 0;
        return `<div title="${dayKey(d)}: ${v} min"><i class="${v >= S.settings.hourGoal ? 'met' : ''}" style="height:${v / max * 100}%"></i><small>${'SMTWTFS'[d.getDay()]}</small></div>`; }).join('')}</div>
      <p class="small muted" style="margin-top:10px">Last 30 days: ${m.avg} min/day average · hour kept ${m.hourDays} days · ${m.steps} practical steps taken.</p>
    </section>

    <section class="card">
      <h2>Weekly review</h2>
      <p class="muted small">Week of ${fromKey(wk).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}. Before God, rate honestly from 1 (barely begun) to 5 (strong and steady). Ideally, go over it with your mentor.</p>
      ${MARKS.map(mk => `
        <div style="margin-top:12px"><div class="row between small"><a href="#pattern/${mk.id}"><b>${esc(mk.title)}</b></a></div>
          <div class="rating" data-mark="${mk.id}">${[1, 2, 3, 4, 5].map(n => `<button class="${rev.ratings[mk.id] === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div></div>`).join('')}
      <label class="field">Where did I grow this week?<textarea data-path="grew"></textarea></label>
      <label class="field">Where did I take ground in my field? Was Christ central?<textarea data-path="field"></textarea></label>
      <label class="field">Where must I repent or adjust?<textarea data-path="repent"></textarea></label>
      <label class="field">My practical step for next week<textarea data-path="next"></textarea></label>
    </section>

    ${past.length ? `<section class="card"><h2>Past reviews</h2>${past.map(k => { const r = S.reviews[k]; const vals = Object.values(r.ratings);
      return `<details><summary>Week of ${esc(k)} <span class="muted small">· avg ${(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)}</span></summary>
        <ul class="small">${MARKS.map(mk => `<li>${esc(mk.title)}: <b>${r.ratings[mk.id] || '–'}</b></li>`).join('')}</ul>
        ${r.grew ? `<p class="small"><b>Grew:</b> ${esc(r.grew)}</p>` : ''}${r.repent ? `<p class="small"><b>Adjust:</b> ${esc(r.repent)}</p>` : ''}${r.field ? `<p class="small"><b>Field:</b> ${esc(r.field)}</p>` : ''}${r.next ? `<p class="small"><b>Next:</b> ${esc(r.next)}</p>` : ''}
      </details>`; }).join('')}</section>` : ''}

    <section class="card">
      <h2>Settings</h2>
      <label class="field">Your name<input type="text" id="setName" value="${esc(S.settings.name)}"></label>
      <label class="field">Daily prayer goal (minutes)<input type="number" id="setGoal" min="5" step="5" value="${S.settings.hourGoal}"></label>
      <p class="small muted" style="margin-top:12px">Everything is stored only on this device. Export a backup now and then.</p>
      <div class="row">
        <button class="btn small" id="exp">Export backup</button>
        <label class="btn small ghost">Import<input type="file" id="imp" accept="application/json" hidden></label>
        <button class="btn small danger" id="wipe">Erase all</button>
      </div>
    </section>`;

  bind($('#sphere'), sp);
  $$('section:not(#sphere)', view).forEach(sec => bind(sec, rev));
  $('#goalForm').onsubmit = e => { e.preventDefault(); sp.goals.push({ id: Date.now(), text: e.target.text.value.trim(), done: false }); save(); renderGrowth(); };
  $$('[data-goal]').forEach(c => c.onchange = () => { sp.goals.find(g => g.id == c.dataset.goal).done = c.checked; save(); renderGrowth(); });
  $$('[data-del-goal]').forEach(b => b.onclick = () => { sp.goals = S.sphere.goals = sp.goals.filter(g => g.id != b.dataset.delGoal); save(); renderGrowth(); });
  $$('.rating').forEach(g => $$('button', g).forEach(b => b.onclick = () => {
    rev.ratings[g.dataset.mark] = Number(b.dataset.n); save();
    $$('button', g).forEach(x => x.classList.toggle('on', x === b));
  }));
  $('#setName').oninput = e => { S.settings.name = e.target.value.trim(); save(); };
  $('#setGoal').onchange = e => { S.settings.hourGoal = Math.max(5, Number(e.target.value) || 60); save(); renderGrowth(); };
  $('#exp').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
    a.download = `discipleship-backup-${dayKey()}.json`; a.click();
  };
  $('#imp').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data.days || !data.settings) throw 0;
      if (!confirm('Replace everything on this device with this backup?')) return;
      S = Object.assign(blank(), data); save(); toast('Backup restored'); route();
    } catch { alert('That file is not a valid backup.'); }
  };
  $('#wipe').onclick = () => {
    if (confirm('Erase all your entries on this device? This cannot be undone.')) { localStorage.removeItem(KEY); S = load(); route(); toast('Erased'); }
  };
}

/* ---------- Install & offline ---------- */

let deferredPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; $('#installBtn').hidden = false; });
$('#installBtn').onclick = async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#installBtn').hidden = true; };
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');

route();
