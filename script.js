/* ---------- Config ---------- */
const TAGS = ['education', 'research', 'teaching', 'volunteering', 'industry', 'enterprise', 'coursework'];
const DEFAULT_ON = ['education', 'research', 'teaching', 'volunteering', 'industry'];
const CATEGORIES = [
  ['institutions', 'Institutions'], ['departments', 'Departments'], ['degrees', 'Degrees'],
  ['groups', 'Groups'], ['people', 'People'], ['programmes', 'Programmes'],
  ['roles', 'Roles'], ['organisations', 'Organisations']
];
const ABOUT = [
  'I am currently a PhD student in the [[kcl-informatics]] at [[kcl]], funded by [[drive-health]].',
  'I am supervised by [[tim-neate]], and co-supervised by [[seray-ibrahim]].',
  'I previously graduated from [[imperial]] with a first class honours in [[design-engineering]] from the [[dyson-school]].'
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ---------- State ---------- */
let entities = {}, flat = {}, experience = [], footprint = [];
const state = { view: 'chrono', tags: new Set(DEFAULT_ON), details: false };

/* ---------- Helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// [[key]] -> hyperlink (short name if present, else name)
function linkify(text = '') {
  return esc(text).replace(/\[\[([\w-]+)\]\]/g, (_, key) => {
    const e = flat[key];
    if (!e) return esc(key);
    return `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.short || e.name)}</a>`;
  });
}
const ym = s => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1; };
const nowYm = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
const months = e => Math.max(1, (e.end === 'ongoing' ? nowYm() : ym(e.end)) - ym(e.start));
function fmtDuration(n) {
  if (n < 12) return n + 'mo';
  const y = Math.floor(n / 12), m = n % 12;
  return m ? `${y}yr ${m}mo` : `${y}yr`;
}
const fmtDate = s => { if (s === 'ongoing') return 'Ongoing'; const [y, m] = s.split('-'); return `${MONTHS[m - 1]} ${y}`; };
// ongoing first, then completed; each by start date descending
const sortEntries = list => [...list].sort((a, b) => {
  const oa = a.end === 'ongoing', ob = b.end === 'ongoing';
  if (oa !== ob) return oa ? -1 : 1;
  return b.start.localeCompare(a.start);
});
const tagVar = t => `style="--c: var(--tag-${t})"`;

/* ---------- Pages ---------- */
function renderAbout(el) {
  el.innerHTML = `<h1>About me</h1>${ABOUT.map(p => `<p>${linkify(p)}</p>`).join('')}`;
}

function renderEntities(el) {
  const groups = CATEGORIES.map(([key, label]) => {
    const items = Object.values(entities[key] || {}).map(e => `
      <li><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.name)}</a>${e.short ? ` (${esc(e.short)})` : ''}
      ${e.about ? `<p class="about-note">${esc(e.about)}</p>` : ''}</li>`).join('');
    return `<h2>${label}</h2><ul class="list">${items}</ul>`;
  }).join('');
  el.innerHTML = `<h1>Entities</h1><p class="note">Named entities referenced across this website.</p>${groups}`;
}

function renderFootprint(el) {
  const items = [...footprint].sort((a, b) => b.date.localeCompare(a.date)).map(f => {
    const links = (f.links || []).map(u => {
      let host = u; try { host = new URL(u).hostname.replace(/^www\./, ''); } catch (_) {}
      return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host)} ↗</a>`;
    }).join('');
    return `<li class="fp"><div class="date">${fmtDate(f.date)}</div><div>
      <h3>${esc(f.title)}</h3>
      ${f.descriptor ? `<p>${linkify(f.descriptor)}</p>` : ''}
      ${links ? `<div class="links">${links}</div>` : ''}</div></li>`;
  }).join('');
  el.innerHTML = `<h1>Digital footprint</h1><p class="note">Probably everywhere else you may find me outside this website.</p><ul class="list">${items}</ul>`;
}

function renderExperience(el) {
  el.innerHTML = `
    <h1>My experience</h1>
    <div class="controls">
      <div class="segmented" id="views" role="group" aria-label="View">
        <button data-view="chrono">Chronological</button>
        <button data-view="type">By type</button>
      </div>
      <div class="row" id="chips">
        ${TAGS.map(t => `<button class="chip" data-tag="${t}" ${tagVar(t)}>${t}</button>`).join('')}
        <button class="textbtn" id="all-on">All on</button>
        <button class="textbtn" id="all-off">All off</button>
      </div>
    </div>
    <div class="sticky-bar">
      <button class="switch" id="detail-switch"><span class="box"></span>Show details</button>
    </div>
    <div id="exp-list"></div>`;

  el.querySelector('#views').onclick = e => {
    const v = e.target.dataset.view; if (!v) return;
    state.view = v; syncControls(el); renderExpList(el);
  };
  el.querySelector('#chips').onclick = e => {
    const b = e.target;
    if (b.id === 'all-on') state.tags = new Set(TAGS);
    else if (b.id === 'all-off') state.tags = new Set();
    else if (b.dataset.tag) state.tags.has(b.dataset.tag) ? state.tags.delete(b.dataset.tag) : state.tags.add(b.dataset.tag);
    else return;
    syncControls(el); renderExpList(el);
  };
  // toggles a class only: no re-render
  el.querySelector('#detail-switch').onclick = () => {
    state.details = !state.details; syncControls(el);
    el.querySelector('#exp-list').classList.toggle('show-details', state.details);
  };
  syncControls(el); renderExpList(el);
}

function syncControls(el) {
  el.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === state.view));
  el.querySelectorAll('[data-tag]').forEach(b => b.setAttribute('aria-pressed', state.tags.has(b.dataset.tag)));
  el.querySelector('#detail-switch').setAttribute('aria-pressed', state.details);
}

function entryHTML(e) {
  const orgs = (e.orgs || []).map(k => flat[k] ? flat[k].name : k).join(', ');
  return `<li class="entry" ${tagVar(e.tags[0])}>
    <div class="dates"><span>${fmtDate(e.start)}</span><span>${fmtDate(e.end)}</span><span class="dur">${fmtDuration(months(e))}</span></div>
    <div><h3>${esc(e.title)}</h3>
      ${orgs ? `<div class="orgs">${esc(orgs)}</div>` : ''}
      <div class="tags">${e.tags.map(t => `<span class="tag" ${tagVar(t)}>${t}</span>`).join('')}</div>
      ${e.descriptor ? `<p>${linkify(e.descriptor)}</p>` : ''}
      ${e.details ? `<p class="details">${linkify(e.details)}</p>` : ''}</div></li>`;
}

function renderExpList(el) {
  const box = el.querySelector('#exp-list');
  box.classList.toggle('show-details', state.details);
  const visible = experience.filter(e => e.tags.some(t => state.tags.has(t)));
  if (!visible.length) { box.innerHTML = '<p class="empty">No entries match the current filters.</p>'; return; }

  if (state.view === 'chrono') {
    box.innerHTML = `<ul class="list">${sortEntries(visible).map(entryHTML).join('')}</ul>`;
  } else {
    // each entry goes under its FIRST tag only
    box.innerHTML = TAGS.map(t => {
      const group = sortEntries(visible.filter(e => e.tags[0] === t));
      return group.length ? `<h2 class="group-title" ${tagVar(t)}>${cap(t)}</h2><ul class="list">${group.map(entryHTML).join('')}</ul>` : '';
    }).join('');
  }
}

/* ---------- Router ---------- */
const PAGES = { about: renderAbout, experience: renderExperience, footprint: renderFootprint, entities: renderEntities };
function route() {
  const page = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'about';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.page === page));
  PAGES[page](document.getElementById('main'));
}

/* ---------- Load data ---------- */
async function load() {
  const get = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
  try {
    const [ent, exp, fp] = await Promise.all([get('entities.json'), get('experience.json'), get('digitalfootprint.json')]);
    entities = ent; experience = exp.entries; footprint = fp;
    CATEGORIES.forEach(([k]) => Object.assign(flat, entities[k] || {}));
    route();
  } catch (err) {
    document.getElementById('main').innerHTML = `<p>Could not load data files (${esc(err.message)}). Serve the folder over http, e.g. <code>python3 -m http.server</code>; opening index.html directly will not work.</p>`;
  }
}
window.addEventListener('hashchange', route);
load();