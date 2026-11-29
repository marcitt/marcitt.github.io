/* Renderer: fetches the data files and builds each page. No build step. */

const TAGS = ["education", "research", "teaching", "volunteering", "industry", "enterprise", "coursework"];
const DEFAULT_ON = ["education", "research", "teaching", "volunteering", "industry"];
const PAGES = ["about", "experience", "footprint", "entities"];

/* ---------- Session persistence ---------- */
const SS_KEY = "marci-state";

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveSession(patch) {
  try {
    const current = loadSession();
    sessionStorage.setItem(SS_KEY, JSON.stringify({ ...current, ...patch }));
  } catch { /* storage unavailable */ }
}

const _session = loadSession();
const state = {
  view: _session.view || "chrono",
  tags: new Set(_session.tags || DEFAULT_ON),
};
let entities = {};      // flat lookup: key -> entity (keys are unique across categories)
let entityGroups = {};  // original categories, for the Entities page
let experience = [];
let footprint = [];

const $ = (sel) => document.querySelector(sel);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Helpers ---------- */
function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// Turns [[key]] into a hyperlink: short name if present, else name.
function linkify(text) {
  return esc(text).replace(/\[\[([^\]]+)\]\]/g, (match, key) => {
    const e = entities[key];
    if (!e) return match;
    return `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.short || e.name)}</a>`;
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDate(ym) {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

function durationMonths(start, end) {
  const [sy, sm] = start.split("-").map(Number);
  let ey, em;
  if (end === "ongoing") {
    const now = new Date();
    ey = now.getFullYear();
    em = now.getMonth() + 1;
  } else {
    [ey, em] = end.split("-").map(Number);
  }
  return Math.max(1, (ey - sy) * 12 + (em - sm));
}

function fmtDuration(m) {
  if (m < 12) return `${m}mo`;
  const y = Math.floor(m / 12), r = m % 12;
  return r ? `${y}yr ${r}mo` : `${y}yr`;
}

// Ongoing first, then completed; each by start date descending.
function sortEntries(list) {
  return [...list].sort((a, b) => {
    const ao = a.end === "ongoing", bo = b.end === "ongoing";
    if (ao !== bo) return ao ? -1 : 1;
    return b.start.localeCompare(a.start);
  });
}

/* ---------- Routing ---------- */
function showPage(restoreScroll) {
  const page = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "about";
  PAGES.forEach((p) => { $(`#page-${p}`).hidden = p !== page; });
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.dataset.page === page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  saveSession({ page });
  if (restoreScroll) {
    const session = loadSession();
    if (session.scroll != null) {
      requestAnimationFrame(() => { window.scrollTo(0, session.scroll); });
    }
  }
}

/* ---------- About ---------- */
function renderAbout() {
  const paras = [
    "I am currently a PhD student in the [[kcl-informatics]] at [[kcl]], funded by [[drive-health]].",
    "I am supervised by [[tim-neate]], and co-supervised by [[seray-ibrahim]].",
    "I previously graduated from [[imperial]] with a first class honours in [[design-engineering]] from the [[dyson-school]].",
  ];
  $("#about-body").innerHTML = `<div class="about-info">${paras.map((p) => `<p>${linkify(p)}</p>`).join("")}</div>`;
}

/* ---------- Experience ---------- */
function orgNames(entry) {
  return (entry.orgs || []).map((k) => (entities[k] ? entities[k].short || entities[k].name : k)).join(", ");
}

function entryHTML(entry, showChips) {
  const first = entry.tags[0];
  const end = entry.end === "ongoing" ? "ongoing" : fmtDate(entry.end);
  const dur = fmtDuration(durationMonths(entry.start, entry.end));
  const chips = showChips
    ? `<div class="chips">${entry.tags.map((t) => `<span class="chip tag-${t}">${t}</span>`).join("")}</div>`
    : "";
  return `
    <li class="entry tag-${first}">
      <div class="dates">
        <span>${fmtDate(entry.start)}</span>
        <span>${end}</span>
        <span class="dur">${dur}</span>
      </div>
      <div>
        <h3>${esc(entry.title)}</h3>
        <div class="org">${esc(orgNames(entry))}</div>
        ${chips}
        ${entry.descriptor ? `<p>${linkify(entry.descriptor)}</p>` : ""}
        ${entry.details ? `<p class="details">${linkify(entry.details)}</p>` : ""}
      </div>
    </li>`;
}

function renderExperience() {
  const visible = experience.filter((e) => e.tags.some((t) => state.tags.has(t)));
  const out = $("#experience-list");

  if (!visible.length) {
    out.innerHTML = `<p class="empty">No entries match the current filters.</p>`;
    return;
  }

  if (state.view === "chrono") {
    out.innerHTML = `<ul class="items">${sortEntries(visible).map((e) => entryHTML(e, true)).join("")}</ul>`;
    return;
  }

  // By type: each entry goes in its first tag's group only.
  out.innerHTML = TAGS.map((tag) => {
    const group = sortEntries(visible.filter((e) => e.tags[0] === tag));
    if (!group.length) return "";
    return `<section class="group tag-${tag}">
      <h2>${cap(tag)}</h2>
      <ul class="items">${group.map((e) => entryHTML(e, false)).join("")}</ul>
    </section>`;
  }).join("");
}

function renderTagButtons() {
  $("#tag-buttons").innerHTML = TAGS.map(
    (t) => `<button type="button" class="chip tag-${t}" data-tag="${t}" aria-pressed="${state.tags.has(t)}">${t}</button>`
  ).join("");
}

function setupExperienceControls() {
  renderTagButtons();

  $("#tag-buttons").addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-tag]");
    if (!btn) return;
    const t = btn.dataset.tag;
    state.tags.has(t) ? state.tags.delete(t) : state.tags.add(t);
    btn.setAttribute("aria-pressed", state.tags.has(t));
    saveSession({ tags: [...state.tags] });
    renderExperience();
  });

  $("#all-on").addEventListener("click", () => { state.tags = new Set(TAGS); saveSession({ tags: [...state.tags] }); renderTagButtons(); renderExperience(); });
  $("#all-off").addEventListener("click", () => { state.tags = new Set(); saveSession({ tags: [] }); renderTagButtons(); renderExperience(); });

  document.querySelectorAll("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      document.querySelectorAll("[data-view]").forEach((b) =>
        b.setAttribute("aria-pressed", b === btn));
      saveSession({ view: state.view });
      renderExperience();
    })
  );

  // Detail toggle only flips a class: no re-render.
  const toggle = $("#detail-toggle");
  // Restore detail toggle from session
  const sessionDetail = loadSession().detailOn === true;
  toggle.setAttribute("aria-checked", sessionDetail);
  $("#page-experience").classList.toggle("show-details", sessionDetail);
  toggle.addEventListener("click", () => {
    const on = toggle.getAttribute("aria-checked") !== "true";
    toggle.setAttribute("aria-checked", on);
    $("#page-experience").classList.toggle("show-details", on);
    saveSession({ detailOn: on });
  });
}

/* ---------- Digital footprint ---------- */
function renderFootprint() {
  const sorted = [...footprint].sort((a, b) => b.date.localeCompare(a.date));
  $("#footprint-list").innerHTML = sorted.map((item) => `
    <li class="entry">
      <div class="dates"><span>${fmtDate(item.date)}</span></div>
      <div>
        <h3>${esc(item.title)}</h3>
        ${item.descriptor ? `<p>${linkify(item.descriptor)}</p>` : ""}
        ${item.links && item.links.length ? `<ul class="links">${item.links.map((l) =>
          `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>` : ""}
      </div>
    </li>`).join("");
}

/* ---------- Entities ---------- */
function renderEntities() {
  $("#entities-list").innerHTML = Object.entries(entityGroups).map(([category, items]) => `
    <h2>${cap(category)}</h2>
    <ul>${Object.values(items).map((e) => `
      <li>
        <a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.name)}</a>${
        e.short ? ` <span class="entity-short">${esc(e.short)}</span>` : ""}${
        e.about ? ` <span class="about">${esc(e.about)}</span>` : ""}
      </li>`).join("")}
    </ul>`).join("");
}

/* ---------- Boot ---------- */
async function load(file) {
  const res = await fetch(file);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return res.json();
}

async function init() {
  try {
    const [ent, exp, foot] = await Promise.all([load("entities.json"), load("experience.json"), load("digitalfootprint.json")]);
    Object.entries(ent).forEach(([category, items]) => {
      if (category.startsWith("_")) return; // skip _comment
      entityGroups[category] = items;
      Object.assign(entities, items);
    });
    experience = exp.entries;
    footprint = foot;
  } catch (err) {
    document.querySelector("main").innerHTML = `<p class="empty">Could not load data files (${esc(err.message)}). If you opened this from disk, serve it with a local web server instead.</p>`;
    return;
  }
  renderAbout();
  setupExperienceControls();

  // Restore view segmented button state
  document.querySelectorAll("[data-view]").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.view === state.view));

  renderExperience();
  renderFootprint();
  renderEntities();

  // If no hash in URL but session has a saved page, navigate to it
  const session = loadSession();
  if (!location.hash && session.page && session.page !== "about") {
    location.hash = session.page;
  }
  showPage(true);

  // Save scroll position continuously
  window.addEventListener("scroll", () => {
    saveSession({ scroll: window.scrollY });
  }, { passive: true });
}

window.addEventListener("hashchange", () => showPage(false));
init();