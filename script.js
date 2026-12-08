/* =============================================================
   script.js — Marci Talbot personal website

   How it works:
   1. boot() loads the four JSON files.
   2. showPage() shows one page and fills it with HTML.
   3. Clicking nav / filter buttons changes `state`, then re-renders.
   ============================================================= */


/* ---------- Settings ---------- */

// Experience tags, in the order they are displayed, with their colours
const TAGS = [
  { name: 'education',    color: '#e99b95' },
  { name: 'research',     color: '#F1A081' },
  { name: 'teaching',     color: '#F6C788' },
  { name: 'volunteering', color: '#B0D8A8' },
  { name: 'industry',     color: '#A1D0C2' },
  { name: 'enterprise',   color: '#C1DCEA' },
  { name: 'coursework',   color: '#9EC2DF' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];


/* ---------- Data and state ---------- */

// Filled in by boot() once the JSON files have loaded
let about, entities, experience, footprint;

// Everything the user can change. Saved so a page refresh keeps it.
const state = {
  page: 'about',                  // about | experience | footprint | entities
  view: 'bytype',                 // bytype | chrono
  tags: ['education', 'research', 'teaching', 'volunteering', 'industry'],
  showDetails: false,
  scroll: 0,
};

function saveState() {
  sessionStorage.setItem('marci-state', JSON.stringify(state));
}

function loadState() {
  const saved = sessionStorage.getItem('marci-state');
  if (saved) {
    Object.assign(state, JSON.parse(saved));
  }
}


/* ---------- Small helpers ---------- */

function capitalise(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

// Make text safe to put inside HTML
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getTagColor(tagName) {
  const tag = TAGS.find(t => t.name === tagName);
  return tag ? tag.color : '#cccccc';
}

// "2024-09" -> "Sep 2024"
function formatMonth(yyyyMm) {
  const [year, month] = yyyyMm.split('-');
  return MONTHS[month - 1] + ' ' + year;
}

// Time between two "YYYY-MM" dates, e.g. "2yr 3mo". End can be "ongoing".
function getDuration(start, end) {
  const [startYear, startMonth] = start.split('-').map(Number);

  let endYear, endMonth;
  if (end === 'ongoing') {
    const today = new Date();
    endYear = today.getFullYear();
    endMonth = today.getMonth() + 1;
  } else {
    [endYear, endMonth] = end.split('-').map(Number);
  }

  const totalMonths = Math.max(1, (endYear - startYear) * 12 + (endMonth - startMonth));
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years === 0) return months + 'mo';
  if (months === 0) return years + 'yr';
  return years + 'yr ' + months + 'mo';
}

// Newest first, with ongoing entries above finished ones
function sortNewestFirst(entries) {
  const ongoing = entries.filter(e => e.end === 'ongoing');
  const finished = entries.filter(e => e.end !== 'ongoing');
  const byStartDesc = (a, b) => b.start.localeCompare(a.start);
  return [...ongoing.sort(byStartDesc), ...finished.sort(byStartDesc)];
}


/* ---------- Entity links ---------- */

// Text can contain [[key]], which becomes a link to that entity.
// e.g. "I study at [[kcl]]" -> a link to King's College London.

let tooltipCount = 0;

// Find an entity (e.g. "kcl") in entities.json. The file is grouped by
// category (institutions, people, ...), so look in each group.
function findEntity(key) {
  for (const group of Object.values(entities)) {
    if (typeof group === 'object' && group[key]) {
      return group[key];
    }
  }
  return null;
}

function renderText(text) {
  const safeText = escapeHtml(text);

  return safeText.replace(/\[\[([^\]]+)\]\]/g, (match, key) => {
    const entity = findEntity(key);
    if (!entity) return match; // unknown key: leave the text as it is

    const linkText = escapeHtml(entity.short || entity.name);

    // No description: a plain link
    if (!entity.about) {
      return `<a href="${entity.url}" target="_blank" rel="noopener">${linkText}</a>`;
    }

    // With a description: a link plus a tooltip that shows on hover
    tooltipCount++;
    const tooltipId = 'tooltip-' + tooltipCount;
    const about = escapeHtml(entity.about);
    return `
      <span class="tooltip-host">
        <a href="${entity.url}" target="_blank" rel="noopener" aria-describedby="${tooltipId}">${linkText}</a>
        <span class="tooltip" id="${tooltipId}" role="tooltip">${about}</span>
      </span>`;
  });
}


/* ---------- Page: About me ---------- */

function renderAbout() {
  let html = '';
  for (const paragraph of about.paragraphs) {
    html += `<p>${renderText(paragraph)}</p>`;
  }
  document.getElementById('about-body').innerHTML = html;
}


/* ---------- Page: My experience ---------- */

// HTML for one experience entry
function renderEntry(entry, showTagChips) {
  // Organisations, e.g. "King's College London, DRIVE-Health"
  let orgsHtml = '';
  if (entry.orgs) {
    const names = entry.orgs.map(key => {
      const entity = findEntity(key);
      return entity ? (entity.short || entity.name) : key;
    });
    orgsHtml = `<div class="entry-orgs">${escapeHtml(names.join(', '))}</div>`;
  }

  // Small coloured tag labels (only shown in the chronological view)
  let chipsHtml = '';
  if (showTagChips) {
    for (const tag of entry.tags) {
      chipsHtml += `<span class="tag-chip" style="background: ${getTagColor(tag)}">${tag}</span>`;
    }
    chipsHtml = `<div class="entry-chips">${chipsHtml}</div>`;
  }

  let descriptorHtml = '';
  if (entry.descriptor) {
    descriptorHtml = `<div class="entry-descriptor">${renderText(entry.descriptor)}</div>`;
  }

  // Longer text, hidden unless "Show details" is on. A new line starts a new paragraph.
  let detailsHtml = '';
  if (entry.details) {
    let paragraphs = '';
    for (const line of entry.details.split('\n')) {
      paragraphs += `<p>${renderText(line.trim())}</p>`;
    }
    const visibleClass = state.showDetails ? ' visible' : '';
    const barColor = getTagColor(entry.tags[0]);
    detailsHtml = `<div class="entry-details${visibleClass}" style="border-left-color: ${barColor}">${paragraphs}</div>`;
  }

  const endText = entry.end === 'ongoing' ? 'ongoing' : formatMonth(entry.end);

  return `
    <div class="entry-item">
      <div class="entry-date">
        <span class="entry-date-start">${formatMonth(entry.start)}</span>
        <span class="entry-date-end">${endText}</span>
        <span class="entry-date-duration">${getDuration(entry.start, entry.end)}</span>
      </div>
      <div class="entry-content">
        <div class="entry-title">${escapeHtml(entry.title)}</div>
        ${orgsHtml}
        ${chipsHtml}
        ${descriptorHtml}
        ${detailsHtml}
      </div>
    </div>`;
}

function renderExperience() {
  // Only keep entries that have at least one tag switched on
  const visibleEntries = experience.entries.filter(entry =>
    entry.tags.some(tag => state.tags.includes(tag))
  );

  let html = '';

  if (visibleEntries.length === 0) {
    html = '<p class="empty-state">No entries match the current filters.</p>';

  } else if (state.view === 'chrono') {
    // One list, newest first
    for (const entry of sortNewestFirst(visibleEntries)) {
      html += renderEntry(entry, true);
    }

  } else {
    // One list per tag, grouped by each entry's first tag
    for (const tag of TAGS) {
      const entriesForTag = visibleEntries.filter(entry => entry.tags[0] === tag.name);
      if (entriesForTag.length === 0) continue;

      html += `
        <div class="section-heading-wrap">
          <span class="section-accent-bar" style="background: ${tag.color}" aria-hidden="true"></span>
          <h2 class="section-heading">${capitalise(tag.name)}</h2>
        </div>`;
      for (const entry of sortNewestFirst(entriesForTag)) {
        html += renderEntry(entry, false);
      }
    }
  }

  document.getElementById('experience-list').innerHTML = html;
}

// Make the buttons (view, tags, details toggle) match `state`
function updateExperienceButtons() {
  for (const button of document.querySelectorAll('.view-btn')) {
    button.setAttribute('aria-pressed', button.dataset.view === state.view);
  }

  for (const button of document.querySelectorAll('#filter-tags .tag-chip')) {
    const isOn = state.tags.includes(button.dataset.tag);
    button.setAttribute('aria-pressed', isOn);
    button.style.background = isOn ? getTagColor(button.dataset.tag) : '';
  }

  document.getElementById('detail-toggle').setAttribute('aria-pressed', state.showDetails);
}

// Run after any change to the experience controls
function refreshExperience() {
  updateExperienceButtons();
  renderExperience();
  saveState();
}


/* ---------- Page: Digital footprint ---------- */

function renderFootprint() {
  const items = [...footprint].sort((a, b) => b.date.localeCompare(a.date));

  let html = '';
  for (const item of items) {
    let descriptorHtml = '';
    if (item.descriptor) {
      descriptorHtml = `<div class="footprint-descriptor">${renderText(item.descriptor)}</div>`;
    }

    let linksHtml = '';
    if (item.links) {
      for (const link of item.links) {
        linksHtml += `<li><a href="${link.url}" target="_blank" rel="noopener">${escapeHtml(link.label)}</a></li>`;
      }
      linksHtml = `<ul class="footprint-links">${linksHtml}</ul>`;
    }

    html += `
      <div class="footprint-item">
        <div class="footprint-date">${formatMonth(item.date)}</div>
        <div class="footprint-title">${escapeHtml(item.title)}</div>
        ${descriptorHtml}
        ${linksHtml}
      </div>`;
  }

  document.getElementById('footprint-list').innerHTML = html;
}


/* ---------- Page: Entities ---------- */

function renderEntities() {
  let html = '';

  // entities.json is grouped by category: institutions, people, ...
  for (const [categoryName, group] of Object.entries(entities)) {
    if (typeof group !== 'object') continue; // skip "_comment"

    html += `<h2 class="section-heading entities-section-heading">${capitalise(categoryName)}</h2>`;

    for (const entity of Object.values(group)) {
      let shortHtml = '';
      if (entity.short) {
        shortHtml = `<span class="entity-short">${escapeHtml(entity.short)}</span>`;
      }

      let aboutHtml = '';
      if (entity.about) {
        aboutHtml = `<div class="entity-about">${escapeHtml(entity.about)}</div>`;
      }

      html += `
        <div class="entity-item">
          <div class="entity-name-line">
            <a href="${entity.url}" target="_blank" rel="noopener">${escapeHtml(entity.name)}</a>
            ${shortHtml}
          </div>
          ${aboutHtml}
        </div>`;
    }
  }

  document.getElementById('entities-list').innerHTML = html;
}


/* ---------- Switching pages ---------- */

function showPage(page) {
  // Highlight the matching nav button
  for (const button of document.querySelectorAll('.nav-item')) {
    button.setAttribute('aria-current', button.dataset.page === page ? 'page' : 'false');
  }

  // Show only the matching page section
  for (const section of document.querySelectorAll('.page')) {
    section.hidden = section.id !== 'page-' + page;
  }

  // Fill in the page's content
  if (page === 'about') renderAbout();
  if (page === 'experience') refreshExperience();
  if (page === 'footprint') renderFootprint();
  if (page === 'entities') renderEntities();
}


/* ---------- Button clicks ---------- */

function setUpButtons() {
  // Nav: switch page
  for (const button of document.querySelectorAll('.nav-item')) {
    button.addEventListener('click', () => {
      state.page = button.dataset.page;
      state.scroll = 0;
      saveState();
      showPage(state.page);
      window.scrollTo(0, 0);
    });
  }

  // View switcher: "By type" / "Chronological"
  for (const button of document.querySelectorAll('.view-btn')) {
    button.addEventListener('click', () => {
      state.view = button.dataset.view;
      refreshExperience();
    });
  }

  // Tag filters: create one button per tag
  const filterBox = document.getElementById('filter-tags');
  for (const tag of TAGS) {
    const button = document.createElement('button');
    button.className = 'tag-chip';
    button.dataset.tag = tag.name;
    button.textContent = tag.name;
    button.addEventListener('click', () => {
      if (state.tags.includes(tag.name)) {
        state.tags = state.tags.filter(name => name !== tag.name); // switch off
      } else {
        state.tags.push(tag.name); // switch on
      }
      refreshExperience();
    });
    filterBox.appendChild(button);
  }

  // "All on" / "All off"
  document.getElementById('btn-all-on').addEventListener('click', () => {
    state.tags = TAGS.map(tag => tag.name);
    refreshExperience();
  });
  document.getElementById('btn-all-off').addEventListener('click', () => {
    state.tags = [];
    refreshExperience();
  });

  // "Show details": just show/hide, no need to re-render the list
  document.getElementById('detail-toggle').addEventListener('click', () => {
    state.showDetails = !state.showDetails;
    updateExperienceButtons();
    for (const details of document.querySelectorAll('.entry-details')) {
      details.classList.toggle('visible', state.showDetails);
    }
    saveState();
  });

  // Remember the scroll position
  window.addEventListener('scroll', () => {
    state.scroll = window.scrollY;
    saveState();
  });
}


/* ---------- Start ---------- */

async function loadJson(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error('Could not load ' + file);
  return response.json();
}

async function boot() {
  loadState();
  setUpButtons();

  try {
    about = await loadJson('about.json');
    entities = await loadJson('entities.json');
    experience = await loadJson('experience.json');
    footprint = await loadJson('digitalfootprint.json');
  } catch (error) {
    // Show the error message instead of any page
    for (const section of document.querySelectorAll('.page')) {
      section.hidden = section.id !== 'page-error';
    }
    throw error;
  }

  showPage(state.page);
  window.scrollTo(0, state.scroll);
}

boot();
