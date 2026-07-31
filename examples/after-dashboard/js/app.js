/* orbital — Overview
 * ---------------------------------------------------------------------------
 * Every data region on this page has five states: loading, empty, partial,
 * error and ideal. Each one is reachable in this build:
 *
 *   dashboard.html                  ideal (demo fixture)
 *   dashboard.html?state=loading    loading, held open so it can be looked at
 *   dashboard.html?state=empty      empty / first run
 *   dashboard.html?state=partial    partial, some rows still arriving
 *   dashboard.html?state=error      error — performs a REAL fetch to the
 *                                   missing /api/captures endpoint, so the
 *                                   failure shown is genuine, not simulated
 *
 * DEMO FIXTURE. The rows and metrics below are placeholder data for a static
 * prototype. They are not real orbital measurements and the freshness marker
 * says so on screen. Replace `loadCaptures` with the real /api/captures call.
 * ------------------------------------------------------------------------- */

const rows        = document.getElementById('rows');
const tableRegion = document.getElementById('table-region');
const bannerSlot  = document.getElementById('banner-slot');
const countEl     = document.getElementById('count');
const kpisEl      = document.getElementById('kpis');
const freshnessEl = document.getElementById('freshness');
const refreshBtn  = document.getElementById('refresh');

const params    = new URLSearchParams(location.search);
const demoState = params.get('state') || 'ideal';

/* ---------- formatting: one treatment per data type ---------- */
const nf = new Intl.NumberFormat('en-GB');
const rtf = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });

const fmtArea = v => (v === null || v === undefined ? '—' : nf.format(v));

function fmtAgo(minutes) {
  if (minutes === null || minutes === undefined) return '—';
  if (minutes < 60) return rtf.format(-minutes, 'minute');
  if (minutes < 1440) return rtf.format(-Math.round(minutes / 60), 'hour');
  return rtf.format(-Math.round(minutes / 1440), 'day');
}

const STATUS = {
  delivered:   { cls: 'status--ok',      label: 'Delivered' },
  downlinking: { cls: 'status--running', label: 'Downlinking' },
  queued:      { cls: 'status--queued',  label: 'Queued' },
  failed:      { cls: 'status--bad',     label: 'Failed' }
};

const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- demo fixture ---------- */
const TARGETS = [
  'Rotterdam Port', 'Suez North Approach', 'Valparaíso', 'Gdańsk Shipyard',
  'Singapore Strait', 'Port of Santos', 'Jebel Ali Terminal 3', 'Busan New Port',
  'Antwerp Left Bank', 'Piraeus Container Terminal', 'Long Beach Pier J',
  'Hamburg Waltershof', 'Colombo South Harbour', 'Tanger Med II',
  'Vancouver Deltaport Berth 4 Expansion Survey Area — northern quadrant',
  'Felixstowe Trinity', 'Mundra Terminal', 'Algeciras Isla Verde'
];
const SATS = ['OR-1', 'OR-2', 'OR-3', 'OR-4'];

function buildFixture(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const id = 4471 - i;
    // deterministic spread so the mix looks like a real day, not four tidy rows
    const roll = (i * 7) % 20;
    const status = roll === 3 || roll === 13 ? 'failed'
                 : roll < 3 ? 'queued'
                 : roll < 6 ? 'downlinking'
                 : 'delivered';
    out.push({
      id: 'CAP-' + id,
      target: TARGETS[i % TARGETS.length],
      satellite: SATS[i % SATS.length],
      // queued captures genuinely have no area yet — the missing-field case
      areaKm2: status === 'queued' ? null : 60 + ((i * 977) % 13000),
      minutesAgo: 3 + i * 11,
      status
    });
  }
  return out;
}

const FIXTURE = buildFixture(48);

/* KPI baselines. NEEDS: real period-over-period figures from the metrics API.
   `previous` is fixture data and exists only so the comparison slot is real. */
const METRICS_FIXTURE = { activeTasks: 128, activeTasksPrev: 116 };

/* ---------- view states ---------- */
function setBusy(busy) { tableRegion.setAttribute('aria-busy', String(busy)); }

function skeletonRows(n) {
  const widths = ['70%', '85%', '55%', '60%', '65%', '75%'];
  let html = '';
  for (let i = 0; i < n; i++) {
    html += '<tr>' + widths.map((w, c) =>
      `<td${c === 3 ? ' class="num"' : ''}><span class="skeleton" style="width:${w}"></span></td>`
    ).join('') + '<td class="act"></td></tr>';
  }
  return html;
}

function showState(kind, opts = {}) {
  const scroll = tableRegion.querySelector('.table-scroll');
  const states = {
    empty: {
      icon: '◍',
      title: 'No captures yet',
      body: 'Captures appear here within a few minutes of a tasking request being accepted. Submit one to see it land.',
      action: '<button class="btn--surface btn--accent" type="button" data-jump="tasking">Create a tasking request</button>'
    },
    noresults: {
      icon: '◍',
      title: 'No captures with that status',
      body: 'Nothing in the last 48 hours matches this filter.',
      action: '<button class="btn--surface" type="button" data-clear-filter>Show all captures</button>'
    },
    error: {
      icon: '△',
      title: 'Could not load captures',
      body: 'The tasking API did not answer. Nothing has been lost — captures keep running while this view is down.',
      action: '<button class="btn--surface" type="button" data-retry>Try again</button>',
      detail: opts.detail
    }
  };
  const s = states[kind];
  scroll.style.display = 'none';
  const old = tableRegion.querySelector('.state');
  if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'state' + (kind === 'error' ? ' state--error' : '');
  el.innerHTML =
    `<div class="state__icon" aria-hidden="true">${s.icon}</div>` +
    `<p class="state__title">${esc(s.title)}</p>` +
    `<p class="state__body">${esc(s.body)}</p>` +
    `<div class="state__actions">${s.action}</div>` +
    (s.detail ? `<code class="state__detail">${esc(s.detail)}</code>` : '');
  tableRegion.appendChild(el);
  setBusy(false);
}

function clearState() {
  const old = tableRegion.querySelector('.state');
  if (old) old.remove();
  tableRegion.querySelector('.table-scroll').style.display = '';
}

function setBanner(html) { bannerSlot.innerHTML = html || ''; }

function setFreshness(state, text) {
  freshnessEl.dataset.state = state;
  freshnessEl.textContent = text;
}

/* ---------- rendering ---------- */
let allRows = [];
let filter = 'all';

function renderKpis(data) {
  const failed = data.filter(r => r.status === 'failed').length;
  const queue  = data.filter(r => r.status === 'queued' || r.status === 'downlinking').length;
  const active = METRICS_FIXTURE.activeTasks;
  const delta  = active - METRICS_FIXTURE.activeTasksPrev;

  const tiles = [
    { lead: true, label: 'Active tasks', value: active,
      delta: `${delta >= 0 ? '+' : '−'}${nf.format(Math.abs(delta))} vs yesterday` },
    { label: 'Captures today', value: data.length, delta: 'in the last 24 hours' },
    { label: 'Downlink queue', value: queue, delta: 'queued or downlinking now' },
    { label: 'Failed', value: failed, delta: failed ? 'needs an operator' : 'nothing to action',
      alert: failed > 0 }
  ];

  kpisEl.innerHTML = tiles.map(t => `
    <div class="kpi${t.lead ? ' kpi--lead' : ''}${t.alert ? ' kpi--alert' : ''}">
      <div class="kpi__label">${esc(t.label)}</div>
      <div class="kpi__value">${nf.format(t.value)}</div>
      <div class="kpi__delta">${esc(t.delta)}</div>
    </div>`).join('');
}

function renderRows(data) {
  const shown = filter === 'all' ? data : data.filter(r => r.status === filter);

  countEl.textContent = filter === 'all'
    ? `${nf.format(data.length)} captures`
    : `${nf.format(shown.length)} of ${nf.format(data.length)}`;

  if (!data.length) { rows.innerHTML = ''; showState('empty'); return; }
  if (!shown.length) { rows.innerHTML = ''; showState('noresults'); return; }

  clearState();
  rows.innerHTML = shown.map(r => {
    const s = STATUS[r.status];
    return `<tr>
      <td class="id">${esc(r.id)}</td>
      <td class="target" title="${esc(r.target)}">${esc(r.target)}</td>
      <td>${esc(r.satellite)}</td>
      <td class="num">${fmtArea(r.areaKm2)}</td>
      <td class="when">${esc(fmtAgo(r.minutesAgo))}</td>
      <td><span class="status ${s.cls}">${esc(s.label)}</span></td>
      <td class="act"><button class="icon-btn" type="button"
          aria-label="Actions for capture ${esc(r.id)}">···</button></td>
    </tr>`;
  }).join('');
  setBusy(false);
}

function renderLoading() {
  setBusy(true);
  setBanner('');
  clearState();
  setFreshness('loading', 'Loading captures…');
  kpisEl.querySelectorAll('.kpi').forEach((k, i) => {
    k.className = 'kpi' + (i === 0 ? ' kpi--lead' : '');
    k.innerHTML =
      '<div class="kpi__label"><span class="skeleton skeleton--kpi-label"></span></div>' +
      '<div class="kpi__value"><span class="skeleton skeleton--kpi"></span></div>' +
      '<div class="kpi__delta"><span class="skeleton skeleton--kpi-delta"></span></div>';
  });
  countEl.textContent = '';
  rows.innerHTML = skeletonRows(8);
}

/* ---------- load ---------- */
async function loadCaptures() {
  renderLoading();

  if (demoState === 'loading') return;            // held open on purpose

  if (demoState === 'error') {
    // a real request to an endpoint this static build does not have
    try {
      const res = await fetch('/api/captures');
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/captures`);
      allRows = await res.json();
    } catch (err) {
      kpisEl.querySelectorAll('.kpi__value').forEach(v => { v.textContent = '—'; });
      kpisEl.querySelectorAll('.kpi__label').forEach((l, i) => {
        l.textContent = ['Active tasks', 'Captures today', 'Downlink queue', 'Failed'][i];
      });
      kpisEl.querySelectorAll('.kpi__delta').forEach(d => { d.textContent = 'unavailable'; });
      setFreshness('error', 'Could not reach the tasking API');
      showState('error', { detail: String(err.message || err) });
      return;
    }
  }

  await new Promise(r => setTimeout(r, 650));      // so the loading state is visible

  if (demoState === 'empty')        allRows = [];
  else if (demoState === 'partial') allRows = FIXTURE.slice(0, 6);
  else                              allRows = FIXTURE;

  renderKpis(allRows);
  renderRows(allRows);

  if (demoState === 'partial') {
    setFreshness('stale', 'Demo data — partial, still syncing');
    setBanner('<div class="banner">Showing 6 captures. The rest of today is still syncing from OR-2.' +
              '<button class="btn--surface" type="button" data-retry>Retry sync</button></div>');
  } else {
    setBanner('');
    setFreshness('ok', 'Demo data — API not connected');
  }
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const filterBtn = e.target.closest('[data-filter]');
  if (filterBtn) {
    filter = filterBtn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b =>
      b.setAttribute('aria-pressed', String(b === filterBtn)));
    renderRows(allRows);
    return;
  }
  if (e.target.closest('[data-clear-filter]')) {
    filter = 'all';
    document.querySelectorAll('[data-filter]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.filter === 'all')));
    renderRows(allRows);
    return;
  }
  if (e.target.closest('[data-retry]')) { loadCaptures(); return; }
  if (e.target.closest('[data-jump="tasking"]')) {
    document.getElementById('target-name').focus();
  }
});

refreshBtn.addEventListener('click', loadCaptures);

/* ---------- tasking form ---------- */
const form        = document.getElementById('tasking');
const submitBtn   = document.getElementById('submit-tasking');
const successEl   = document.getElementById('form-success');
const noteEl      = document.getElementById('form-note');

const BBOX = /^\s*-?\d+(\.\d+)?\s*(,\s*-?\d+(\.\d+)?\s*){3}$/;

function setFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const input = field.querySelector('input');
  const err   = field.querySelector('.field__error');
  field.dataset.invalid = message ? 'true' : 'false';
  err.textContent = message || '';
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  return !message;
}

function validate() {
  const target = document.getElementById('target-name').value.trim();
  const bbox   = document.getElementById('bbox').value.trim();
  // errors are recovery paths: say what to do, never blame
  const okTarget = setFieldError('field-target', target ? '' : 'Enter a target name so ground teams can find the delivery.');
  const okBbox   = setFieldError('field-bbox',
    !bbox ? 'Enter a bounding box as four decimal degrees.'
          : BBOX.test(bbox) ? '' : 'Use four numbers separated by commas, for example 4.05, 51.85, 4.55, 52.00.');
  return okTarget && okBbox;
}

['target-name', 'bbox'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    const field = document.getElementById(id).closest('.field');
    if (field.dataset.invalid === 'true') validate();   // clear as soon as it is fixed
  });
});

let submitting = false;

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (submitting) return;                 // double submit is blocked
  successEl.dataset.visible = 'false';

  if (!validate()) {
    const firstBad = form.querySelector('[data-invalid="true"] input');
    if (firstBad) { firstBad.focus(); firstBad.scrollIntoView({ block: 'center' }); }
    return;
  }

  submitting = true;
  submitBtn.dataset.loading = 'true';     // keeps its width, so nothing shifts
  submitBtn.disabled = true;
  noteEl.textContent = 'Sending to the tasking API…';

  await new Promise(r => setTimeout(r, 900));

  // NEEDS: POST /api/tasking. Nothing is submitted anywhere in this build.
  submitting = false;
  submitBtn.dataset.loading = 'false';
  submitBtn.disabled = false;
  noteEl.textContent = 'Both fields are required.';
  successEl.textContent = '✓ Request queued. It will appear in Recent captures once accepted.';
  successEl.dataset.visible = 'true';
  form.reset();
});

loadCaptures();
