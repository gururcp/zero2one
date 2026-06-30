// js/views/library.js — searchable grid + detail page
import { exercises, listExercises, getExercise, CATEGORIES } from '../exercises.js';
import { exerciseSvg } from '../exerciseSvg.js';

let filterState = { q: '', cat: 'all' };

export function renderLibrary(root, params) {
  if (params?.ex) return drawDetail(root, params.ex);
  drawGrid(root);
}

/* ============================================================
   Grid
   ============================================================ */
function drawGrid(root) {
  root.innerHTML = `
    <section class="card hero">
      <p class="eyebrow">exercise library</p>
      <h1>Every movement, explained</h1>
      <p>Tap any movement for cues, common mistakes, bar &amp; ring variants and a demo clip.</p>
    </section>

    <section class="card">
      <input id="searchInput" class="input" type="search" placeholder="Search e.g. hang, row, negative…" value="${filterState.q}" />
      <div class="cat-row" id="catRow" style="margin-top:.6rem">
        ${CATEGORIES.map(c => `
          <button class="cat-chip ${filterState.cat === c.id ? 'selected' : ''}" data-cat="${c.id}">${c.label}</button>
        `).join('')}
      </div>
    </section>

    <div class="lib-grid" id="libGrid">
      ${gridHtml()}
    </div>
  `;

  const grid = root.querySelector('#libGrid');
  root.querySelector('#searchInput').addEventListener('input', (e) => {
    filterState.q = e.target.value;
    grid.innerHTML = gridHtml();
  });
  root.querySelectorAll('#catRow .cat-chip').forEach(c => {
    c.addEventListener('click', () => {
      filterState.cat = c.dataset.cat;
      root.querySelectorAll('#catRow .cat-chip').forEach(x => x.classList.remove('selected'));
      c.classList.add('selected');
      grid.innerHTML = gridHtml();
    });
  });
}

function gridHtml() {
  const list = listExercises().filter(matchesFilter);
  if (!list.length) return `<div class="placeholder">No movements match.</div>`;
  return list.map(ex => `
    <a class="lib-card" href="#/library?ex=${ex.id}">
      <div class="lib-thumb">${thumb(ex)}</div>
      <div class="lib-body">
        <p class="lib-title">${ex.name}</p>
        <p class="lib-sum">${ex.summary}</p>
        <div class="lib-meta">
          <span class="pill">${CATEGORIES.find(c => c.id === ex.category)?.label || ex.category}</span>
          <span class="pill">${ex.type === 'time' ? 'Timed' : 'Reps'}</span>
        </div>
      </div>
    </a>
  `).join('');
}

function matchesFilter(ex) {
  const q = filterState.q.trim().toLowerCase();
  const okCat = filterState.cat === 'all' || ex.category === filterState.cat;
  const okQ = !q
    || ex.name.toLowerCase().includes(q)
    || ex.summary.toLowerCase().includes(q)
    || ex.id.toLowerCase().includes(q);
  return okCat && okQ;
}

/* ============================================================
   Detail page
   ============================================================ */
function drawDetail(root, exId) {
  const ex = getExercise(exId);
  if (!ex) {
    root.innerHTML = `
      <section class="card"><h1>Not found</h1><p>That movement doesn't exist.</p>
        <a class="btn" href="#/library">Back to library</a>
      </section>`;
    return;
  }

  const guide = ex.durationGuide || ex.repGuide || '';

  root.innerHTML = `
    <a class="chip" href="#/library" style="margin-bottom:.6rem">← Library</a>

    <section class="card">
      <div class="ex-media">
        ${gifMedia(ex)}
        <span class="gif-tag">demo &middot; ${ex.id}.gif</span>
      </div>
    </section>

    <section class="card">
      <p class="eyebrow">${CATEGORIES.find(c => c.id === ex.category)?.label || ex.category}</p>
      <h1>${ex.name}</h1>
      <p>${ex.summary}</p>
      ${guide ? `<p class="muted"><strong>How much.</strong> ${guide}</p>` : ''}
    </section>

    <section class="card">
      <p class="eyebrow">cues</p>
      <h2>Do this</h2>
      <ul class="cue-list">
        ${(ex.cues || [ex.cue]).map(c => `<li><span>${c}</span></li>`).join('')}
      </ul>
    </section>

    <section class="card">
      <p class="eyebrow amber">common mistakes</p>
      <h2>Avoid this</h2>
      <ul class="mistake-list">
        ${(ex.mistakes || []).map(c => `<li><span>${c}</span></li>`).join('')}
      </ul>
    </section>

    <section class="card">
      <p class="eyebrow violet">variants</p>
      <h2>Bar vs. rings</h2>
      <div class="variant-grid">
        <div class="variant"><h4>Pull-up bar</h4><p>${ex.variants?.bar || '—'}</p></div>
        <div class="variant"><h4>Gymnastic rings</h4><p>${ex.variants?.rings || '—'}</p></div>
      </div>
    </section>

    ${ex.whyItWorks ? `
      <section class="card">
        <p class="eyebrow cyan">why it works</p>
        <p>${ex.whyItWorks}</p>
      </section>` : ''}

    <a class="btn secondary" href="#/library">Back to library</a>
  `;
}

/* ============================================================
   Media: always render the animated SVG; overlay GIF if it loads
   ============================================================ */
function gifMedia(ex) {
  return `${exerciseSvg(ex.id)}${gifOverlay(ex)}`;
}
function thumb(ex) {
  return `${exerciseSvg(ex.id)}${gifOverlay(ex)}`;
}
function gifOverlay(ex) {
  if (!ex.gif) return '';
  // Image is hidden until it successfully loads; if it 404s it removes itself.
  return `<img class="media-gif" src="${ex.gif}" alt="${ex.name}"
               onload="this.classList.add('loaded')"
               onerror="this.remove()">`;
}

function placeholderSvg(ex) {
  return exerciseSvg(ex.id);
}
