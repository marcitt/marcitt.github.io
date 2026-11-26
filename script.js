/* ─── Tab switching ──────────────────────────────────────────── */
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;

    // Update buttons
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    // Update panels
    tabPanels.forEach(panel => {
      if (panel.id === 'tab-' + target) {
        panel.removeAttribute('hidden');
        panel.classList.add('active');
      } else {
        panel.setAttribute('hidden', '');
        panel.classList.remove('active');
      }
    });

    // Persist selection in URL hash (no page reload)
    history.replaceState(null, '', '#' + target);
  });
});

// Restore tab from URL hash on load
function restoreTab() {
  const hash = location.hash.replace('#', '');
  const validTabs = ['about', 'affiliations', 'footprint', 'projects', 'timeline'];
  if (hash && validTabs.includes(hash)) {
    const btn = document.querySelector(`.tab-btn[data-tab="${hash}"]`);
    if (btn) btn.click();
  }
}
restoreTab();

/* ─── Timeline duration bars ─────────────────────────────────── */
function parseMonthYear(str) {
  // Expects "Mon YYYY" e.g. "Jun 2026"
  const months = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5,
                   Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 };
  const [mon, yr] = str.trim().split(' ');
  return new Date(parseInt(yr), months[mon] ?? 0, 1);
}

function formatDuration(months) {
  if (months < 1) return '< 1 mo';
  if (months === 1) return '1 month';
  if (months < 12) return `${months} months`;
  const yrs = Math.floor(months / 12);
  const rem = months % 12;
  if (rem === 0) return yrs === 1 ? '1 year' : `${yrs} years`;
  return `${yrs}y ${rem}m`;
}

function initDurationBars() {
  document.querySelectorAll('.tl-item').forEach(item => {
    const dates  = item.querySelector('.tl-dates');
    if (!dates) return;

    const startEl = dates.querySelector('.tl-start');
    const endEl   = dates.querySelector('.tl-end');
    if (!startEl || !endEl) {
      // No range — insert empty placeholder to keep grid aligned
      if (!item.querySelector('.tl-duration')) {
        const placeholder = document.createElement('div');
        placeholder.className = 'tl-duration';
        item.insertBefore(placeholder, dates);
      }
      return;
    }

    const start = parseMonthYear(startEl.textContent);
    const end   = parseMonthYear(endEl.textContent);
    if (isNaN(start) || isNaN(end)) return;

    const months = Math.round(
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth()   - start.getMonth())
    );

    const label = document.createElement('div');
    label.className = 'tl-duration';
    label.textContent = formatDuration(months);
    item.insertBefore(label, dates);
  });
}

initDurationBars();

/* ─── Timeline view switching ────────────────────────────────── */
const viewBtns = document.querySelectorAll('.view-btn');
const timelineViews = document.querySelectorAll('.timeline-view');

viewBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.view;

    viewBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');

    timelineViews.forEach(view => {
      if (view.id === 'view-' + target) {
        view.removeAttribute('hidden');
      } else {
        view.setAttribute('hidden', '');
      }
    });
  });
});