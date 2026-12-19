// StudyMate shared script - each page runs only its own function (see the bottom).
// Owner: Mahmoud Hesham Youssef Tawfik Elmenshawy, 19001387

// ---------- storage: keeps data in the browser so it survives a page reload ----------
const mem = {};
function load(key, fallback) {
  if (key in mem) return mem[key];
  try {
    const v = localStorage.getItem(key);
    if (v !== null) return JSON.parse(v);
  } catch (e) {}
  return fallback;
}
function save(key, value) {
  mem[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// ---------- small helpers ----------
const $ = (sel) => document.querySelector(sel);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const startOf = (s) => new Date(s.date + 'T' + s.time);          // when a session starts
const seatsLeft = (s) => s.max - s.joined.length;                // seats left = total - people joined
const average = (s) => s.ratings.length
  ? (s.ratings.reduce((sum, r) => sum + r.stars, 0) / s.ratings.length).toFixed(1)
  : null;
function say(el, text, ok) { el.textContent = text; el.className = 'msg ' + (ok ? 'ok' : 'err'); }
function inDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

// ---------- sample data (created once, the first time the site opens) ----------
function getSessions() {
  let s = load('sm_sessions', null);
  if (!s) {
    s = [
      { id: 1, course: 'BINF 301', date: inDays(1), time: '16:00', max: 6, joined: ['Sara', 'Omar', 'Nour'], ratings: [{ name: 'Sara', stars: 5 }, { name: 'Omar', stars: 4 }] },
      { id: 2, course: 'Math', date: inDays(2), time: '14:00', max: 4, joined: ['Ali', 'Mona', 'Hany', 'Dina'], ratings: [{ name: 'Ali', stars: 4 }] },
      { id: 3, course: 'Economics', date: inDays(3), time: '13:00', max: 8, joined: [], ratings: [] },
      { id: 4, course: 'Java OOP', date: inDays(4), time: '11:00', max: 6, joined: ['Youssef'], ratings: [] },
      { id: 5, course: 'BINF 301', date: inDays(5), time: '18:00', max: 5, joined: ['Laila', 'Karim'], ratings: [{ name: 'Laila', stars: 3 }] }
    ];
    save('sm_sessions', s);
  }
  return s;
}
const courseNames = () => [...new Set(getSessions().map((s) => s.course))];

// ---------- fun extra: the pixel art hanging upside down on a thread ----------
// The picture is Mahmoud's own pixel art, saved inside the code as text (a data URL),
// so the site still needs only app.js and style.css.
const SPIDER_PIC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAcCAYAAACDBoQZAAABVklEQVR4XpWVy23DMBBERcFd+GalAacAV2GfVUpqsc/uJRUkt7gNGkNgiOGKu1QGEMTvo/ZHTdNAKaWMJXxHmqNJAP7Op7IE7xHQhSmIGgG7sB5oD7CBARKBLNCaXWGYWK73Ygp1/P4tD6Rt+hDrFVhgBEGX5atuxmI8ENuEc50Ck4Kon+da2znnxI5+BQ/RPQebGgAZUzOA1pfH57oBllP1RAXRVxiDeb05CgcWn6Gh5tB3CiCQvlII9zbR5MnYAHOtX9DHOIFuEsPU1+dSHrQ/bo+mzzmM27U1QBqAPQmrghuaaNtoMhg0mXnFRGVQ6OvmYyzM5pStiB6ka6aCbBpE5lGbW2OP37wobm6N6ItUPaB7Odpbgo7XgIRi/uBNjcYUGP4D5nmu0YRZ6EdyZxVEjYAuzAtEFKAubBRRbz52wj/VwFC0e0Nvixzq1qYtdltKXn2+AQ6P+B3gpJu3AAAAAElFTkSuQmCC';
function hangSpider(box) {
  // the thread and the pixel art, swinging together
  const dangler = document.createElement('span');
  dangler.className = 'dangler';
  dangler.innerHTML = '<span class="thread"></span>';
  const pic = document.createElement('img');
  pic.src = SPIDER_PIC;
  pic.alt = '';
  dangler.appendChild(pic);
  const hanger = document.createElement('span');
  hanger.className = 'hanger';
  hanger.appendChild(dangler);
  box.appendChild(hanger);
  const webs = document.createElement('span');                  // holds the corner cobwebs, clipped to the box
  webs.className = 'webs';
  box.appendChild(webs);
}

// =====================================================================
// HOME: shows a quote from a live public API (dummyjson.com, no key needed)
// =====================================================================
function home() {
  const box = $('#quote'), btn = $('#new-quote');
  // a special quote that shows up now and then (about 1 time in 500)
  const SPECIAL = '\u201CWith great power comes great responsibility.\u201D \u2014 Ben Parker';
  // fetch one random quote from the DummyJSON API and show it in the quote box
  function loadQuote() {
    box.classList.remove('web');    // back to the normal look
    // 1 time in 500, show the special quote with the red cobweb style instead
    if (Math.random() < 0.002) {
      box.textContent = SPECIAL;
      box.classList.add('web');
      hangSpider(box);              // a little pixel spider hangs below the box
      return;
    }
    box.textContent = 'Loading a quote...';
    fetch('https://dummyjson.com/quotes/random')
      .then((r) => { if (!r.ok) throw new Error('bad response'); return r.json(); })
      .then((d) => { box.textContent = '\u201C' + d.quote + '\u201D \u2014 ' + d.author; })
      .catch(() => { box.textContent = 'Could not load a quote right now. Keep studying!'; });
  }
  loadQuote();                    // once when the page opens
  btn.onclick = loadQuote;        // and again every time the button is clicked
}

// =====================================================================
// FEATURE 1a: find sessions by course
// =====================================================================
function sessions() {
  const all = getSessions(), list = $('#list'), msg = $('#msg');
  const card = (s) => `<div class="card session"><div><h3>${esc(s.course)}</h3>
    <p>${s.date} at ${s.time} &middot; ${seatsLeft(s)} seats left</p></div>
    <a class="btn" href="session.html?id=${s.id}">View</a></div>`;
  const show = (items) => { list.innerHTML = items.map(card).join(''); };
  show(all);

  $('#search-btn').onclick = () => {
    const q = $('#q').value.trim().toLowerCase();
    if (!q) { say(msg, 'Please enter a course', false); return; }          // wrong input: empty
    const found = all.filter((s) => s.course.toLowerCase().includes(q));
    show(found);
    if (found.length === 0) say(msg, 'No sessions found', false);          // nothing matches
    else say(msg, found.length + ' session(s) found', true);
  };
  $('#reset-btn').onclick = () => { $('#q').value = ''; msg.textContent = ''; show(all); };
}

// =====================================================================
// FEATURE 1b: session details + join
// =====================================================================
function session() {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const box = $('#details'), msg = $('#msg'), btn = $('#join-btn');

  function draw() {
    const s = getSessions().find((x) => x.id === id);
    if (!s) {
      box.innerHTML = '<p>Session not found.</p>';
      $('#join-form').hidden = true;
      return null;
    }
    const a = average(s);
    box.innerHTML = `<h2>${esc(s.course)}</h2><p>${s.date} at ${s.time}</p>
      <p><strong>Seats left: ${seatsLeft(s)}</strong> &middot; Rating: ${a ? a + ' / 5' : 'No ratings yet'}</p>`;
    btn.disabled = seatsLeft(s) <= 0;                                       // full session: button disabled
    if (seatsLeft(s) <= 0) say(msg, 'Session full', false);
    return s;
  }
  draw();

  btn.onclick = () => {
    const name = $('#name').value.trim();
    if (!name) { say(msg, 'Please enter your name', false); return; }      // wrong input: empty name
    const all = getSessions();
    const s = all.find((x) => x.id === id);
    if (seatsLeft(s) <= 0) { say(msg, 'Session full', false); return; }
    if (s.joined.some((n) => n.toLowerCase() === name.toLowerCase())) {     // joining twice
      say(msg, 'You already joined', false); return;
    }
    s.joined.push(name);
    save('sm_sessions', all);
    save('sm_user', name);                                                  // remember who "I" am
    draw();
    say(msg, 'You joined the session', true);
  };
}

// =====================================================================
// FEATURE 2: create / cancel a session
// =====================================================================
function create() {
  const msg = $('#msg'), mine = $('#mine');
  function drawMine() {
    const list = getSessions().filter((s) => s.mine);
    mine.innerHTML = list.length
      ? list.map((s) => `<div class="card session"><div><h3>${esc(s.course)}</h3><p>${s.date} at ${s.time} &middot; ${s.max} seats</p></div>
          <button class="btn danger" data-id="${s.id}">Cancel session</button></div>`).join('')
      : '<p>You have not created any sessions yet.</p>';
  }
  drawMine();

  $('#create-btn').onclick = () => {
    const course = $('#course').value.trim(), date = $('#date').value, time = $('#time').value;
    const seatsText = $('#seats').value.trim(), seats = Number(seatsText);
    if (!course || !date || !time || !seatsText) { say(msg, 'Please fill in all fields', false); return; }
    if (!Number.isInteger(seats) || seats < 2 || seats > 10) { say(msg, 'Seats must be between 2 and 10', false); return; }
    const all = getSessions();
    all.push({ id: Date.now(), course, date, time, max: seats, joined: [], ratings: [], mine: true });
    save('sm_sessions', all);
    say(msg, 'Session created', true);
    $('#course').value = $('#date').value = $('#time').value = $('#seats').value = '';
    drawMine();
  };

  mine.onclick = (e) => {                                                   // one listener for all Cancel buttons
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    const all = getSessions(), s = all.find((x) => x.id === Number(b.dataset.id));
    if (startOf(s) <= new Date()) { say(msg, 'Started sessions cannot be cancelled', false); return; }
    if (!confirm('Cancel this session?')) return;                           // "No" keeps the session
    save('sm_sessions', all.filter((x) => x.id !== s.id));
    say(msg, 'Session cancelled', true);
    drawMine();
  };
}

// =====================================================================
// FEATURE 3: my sessions (joined sessions, filter, leave)
// =====================================================================
function mine() {
  const user = load('sm_user', ''), list = $('#list'), msg = $('#msg'), filter = $('#filter');
  filter.innerHTML = '<option value="">All courses</option>' + courseNames().map((c) => `<option>${esc(c)}</option>`).join('');

  function draw() {
    const joined = getSessions().filter((s) => user && s.joined.includes(user));
    if (joined.length === 0) { list.innerHTML = ''; say(msg, "You haven't joined any sessions yet", false); return; }
    const shown = joined.filter((s) => !filter.value || s.course === filter.value)
      .sort((a, b) => startOf(a) - startOf(b));                             // soonest first
    if (shown.length === 0) { list.innerHTML = ''; say(msg, 'No sessions for this course', false); return; }
    msg.textContent = '';
    list.innerHTML = shown.map((s) => {
      const ended = startOf(s) <= new Date();
      return `<div class="card session"><div><h3>${esc(s.course)}</h3><p>${s.date} at ${s.time}</p></div>
        <button class="btn danger" data-id="${s.id}" ${ended ? 'disabled' : ''}>${ended ? 'This session has ended' : 'Leave'}</button></div>`;
    }).join('');
  }
  draw();
  filter.onchange = draw;

  list.onclick = (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b || b.disabled) return;
    if (!confirm('Leave this session?')) return;                            // "No" keeps the session
    const all = getSessions(), s = all.find((x) => x.id === Number(b.dataset.id));
    s.joined = s.joined.filter((n) => n !== user);                          // seats left goes up by 1 automatically
    save('sm_sessions', all);
    draw();
  };
}

// =====================================================================
// FEATURE 4: course resources
// =====================================================================
function resources() {
  const sel = $('#course'), list = $('#list'), msg = $('#msg');
  if (!load('sm_resources', null)) {
    save('sm_resources', [
      { course: 'Math', title: 'Linear algebra notes', link: 'https://example.com/linear-algebra.pdf' },
      { course: 'Economics', title: 'Supply and demand summary', link: 'https://example.com/supply-demand' },
      { course: 'BINF 301', title: 'HTML and CSS guide (MDN)', link: 'https://developer.mozilla.org/en-US/docs/Learn' }
    ]);
  }
  sel.innerHTML = '<option value="">Select a course</option>' + courseNames().map((c) => `<option>${esc(c)}</option>`).join('');

  function draw() {
    const items = load('sm_resources', []).filter((r) => r.course === sel.value);
    if (items.length === 0) { list.innerHTML = ''; say(msg, 'No resources yet', false); return; }
    msg.textContent = '';
    list.innerHTML = items.map((r) => `<div class="card session"><div><h3>${esc(r.title)}</h3>
      <p>${r.link.toLowerCase().endsWith('.pdf') ? 'PDF' : 'Link'}</p></div>
      <a class="btn" href="${esc(r.link)}" target="_blank" rel="noopener">Open</a></div>`).join('');
  }

  $('#show-btn').onclick = () => {
    if (!sel.value) { say(msg, 'Please choose a course', false); return; }
    draw();
  };
  $('#add-btn').onclick = () => {
    const title = $('#title').value.trim(), link = $('#link').value.trim();
    if (!title || !link) { say(msg, 'Please enter a title and a link', false); return; }
    if (!link.toLowerCase().startsWith('http')) { say(msg, 'Please enter a valid link', false); return; }
    if (!sel.value) { say(msg, 'Please choose a course', false); return; }
    const all = load('sm_resources', []);
    all.push({ course: sel.value, title, link });
    save('sm_resources', all);
    $('#title').value = $('#link').value = '';
    draw();
    say(msg, 'Resource added', true);
  };
}

// =====================================================================
// FEATURE 5: ratings (rate a session, see the average, filter by minimum)
// =====================================================================
function rate() {
  const sel = $('#session-select'), msg = $('#msg'), avgBox = $('#avg'), stars = $('#stars');
  let chosen = 0;
  sel.innerHTML = getSessions().map((s) => `<option value="${s.id}">${esc(s.course)} - ${s.date} ${s.time}</option>`).join('');
  $('#name').value = load('sm_user', '');
  stars.innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}" aria-label="${n} stars">&#9733;</button>`).join('');

  const current = () => getSessions().find((s) => s.id === Number(sel.value));
  function drawAvg() { const a = average(current()); avgBox.textContent = 'Average: ' + (a ? a + ' / 5' : 'No ratings yet'); }
  function drawStars() { stars.querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) <= chosen)); }
  drawAvg();
  sel.onchange = () => { drawAvg(); msg.textContent = ''; };
  stars.onclick = (e) => { const b = e.target.closest('button'); if (b) { chosen = Number(b.dataset.n); drawStars(); } };

  $('#submit-btn').onclick = () => {
    const name = $('#name').value.trim();
    if (!chosen) { say(msg, 'Please choose a rating', false); return; }
    if (!name) { say(msg, 'Please enter your name', false); return; }
    const all = getSessions(), s = all.find((x) => x.id === Number(sel.value));
    if (s.ratings.some((r) => r.name.toLowerCase() === name.toLowerCase())) { say(msg, 'You already rated this session', false); return; }
    s.ratings.push({ name, stars: chosen });
    save('sm_sessions', all);
    save('sm_user', name);
    drawAvg();                                                              // average updates right away
    say(msg, 'Thanks for your rating', true);
  };

  const fmsg = $('#fmsg'), flist = $('#flist');
  $('#filter-btn').onclick = () => {
    const text = $('#min').value.trim(), min = Number(text);
    if (!text || !Number.isInteger(min) || min < 1 || min > 5) { say(fmsg, 'Enter a number from 1 to 5', false); return; }  // list stays as it was
    const found = getSessions().filter((s) => s.ratings.length && Number(average(s)) >= min);
    flist.innerHTML = found.map((s) => `<div class="card session"><div><h3>${esc(s.course)}</h3><p>${s.date} at ${s.time} &middot; ${average(s)} / 5</p></div>
      <a class="btn" href="session.html?id=${s.id}">View</a></div>`).join('');
    if (found.length === 0) say(fmsg, 'No sessions with that rating', false); else say(fmsg, found.length + ' session(s) found', true);
  };
}

// =====================================================================
// FEATURE 6: study reminders
// =====================================================================
function reminders() {
  const sel = $('#session-select'), msg = $('#msg'), list = $('#list');
  sel.innerHTML = getSessions().map((s) => `<option value="${s.id}">${esc(s.course)} - ${s.date} ${s.time}</option>`).join('');

  function draw() {
    const all = load('sm_reminders', []), sessionsNow = getSessions();
    if (all.length === 0) { list.innerHTML = '<p>No reminders set</p>'; return; }
    list.innerHTML = all.map((r) => {
      const s = sessionsNow.find((x) => x.id === r.sessionId);
      const due = new Date(r.when) <= new Date();
      return `<div class="card session"><div><h3>${s ? esc(s.course) : 'Session removed'} ${due ? '<span class="tag">Due now</span>' : ''}</h3>
        <p>Remind me at ${esc(r.when.replace('T', ' '))}</p></div>
        <button class="btn danger" data-id="${r.id}">Delete</button></div>`;
    }).join('');
  }
  draw();

  $('#set-btn').onclick = () => {
    const when = $('#when').value;
    if (!when) { say(msg, 'Please choose a time', false); return; }
    const s = getSessions().find((x) => x.id === Number(sel.value));
    if (new Date(when) >= startOf(s)) { say(msg, 'Reminder must be before the session', false); return; }
    const all = load('sm_reminders', []);
    all.push({ id: Date.now(), sessionId: s.id, when });
    save('sm_reminders', all);
    draw();
    say(msg, 'Reminder set', true);
  };

  list.onclick = (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    if (!confirm('Delete this reminder?')) return;                          // "No" keeps it
    save('sm_reminders', load('sm_reminders', []).filter((r) => r.id !== Number(b.dataset.id)));
    draw();
  };
}

// ---------- run the function that belongs to this page ----------
const pages = { home, sessions, session, create, mine, resources, rate, reminders };
const run = pages[document.body.dataset.page];
if (run) run();
