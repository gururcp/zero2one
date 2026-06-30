// js/app.js — hash router + shell wiring
import { profile } from './storage.js';
import { streakDays } from './gamify.js';
import { initPwa } from './pwa.js';
import { renderWelcome }    from './views/welcome.js';
import { renderOnboarding } from './views/onboarding.js';
import { renderHome }       from './views/home.js';
import { renderPlan }       from './views/plan.js';
import { renderSession }    from './views/session.js';
import { renderLibrary }    from './views/library.js';
import { renderProgress }   from './views/progress.js';
import { renderSettings }   from './views/settings.js';
import { renderAbout }      from './views/about.js';

const view   = document.getElementById('view');
const drawer = document.getElementById('drawer');
const scrim  = document.getElementById('scrim');
const menuBtn = document.getElementById('menuBtn');
const headerStreak    = document.getElementById('headerStreak');
const headerStreakNum = document.getElementById('headerStreakNum');

const routes = {
  welcome:    renderWelcome,
  onboarding: renderOnboarding,
  home:       renderHome,
  plan:       renderPlan,
  session:    renderSession,
  library:    renderLibrary,
  progress:   renderProgress,
  settings:   renderSettings,
  about:      renderAbout,
};

function parseHash() {
  // formats: #/home  or  #/session?day=3
  const h = location.hash.replace(/^#\/?/, '') || '';
  const [path, query = ''] = h.split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  return { name: path || '', params };
}

function setActiveNav(routeName) {
  document.querySelectorAll('[data-route]').forEach(a => {
    a.classList.toggle('is-active', a.dataset.route === routeName);
  });
}

function navigate() {
  let { name, params } = parseHash();

  // First-run gate: send users without a profile to welcome → onboarding
  if (!profile.exists() && name !== 'welcome' && name !== 'onboarding' && name !== 'about') {
    location.hash = '#/welcome';
    return;
  }
  if (!name) {
    location.hash = profile.exists() ? '#/home' : '#/welcome';
    return;
  }

  const renderer = routes[name];
  view.innerHTML = '';
  if (!renderer) {
    view.innerHTML = `<div class="card"><h2>Not found</h2><p>That page doesn't exist.</p><a class="btn" href="#/home">Go home</a></div>`;
  } else {
    renderer(view, params);
  }
  appendBrandFooter(view);
  setActiveNav(name);
  updateHeaderStreak();
  view.focus();
  closeDrawer();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function updateHeaderStreak() {
  const s = streakDays();
  if (s > 0) {
    headerStreakNum.textContent = s;
    headerStreak.hidden = false;
  } else {
    headerStreak.hidden = true;
  }
}

function appendBrandFooter(root) {
  const f = document.createElement('footer');
  f.className = 'brand-footer';
  f.innerHTML = `crafted by <a href="https://choudhari.one" target="_blank" rel="noopener noreferrer">Choudhari.One</a>`;
  root.appendChild(f);
}

function openDrawer() {
  drawer.hidden = false;
  scrim.hidden  = false;
  drawer.setAttribute('aria-hidden', 'false');
  menuBtn.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => drawer.setAttribute('aria-hidden', 'false'));
}
function closeDrawer() {
  drawer.setAttribute('aria-hidden', 'true');
  menuBtn.setAttribute('aria-expanded', 'false');
  drawer.hidden = true;
  scrim.hidden  = true;
}
menuBtn.addEventListener('click', () => {
  drawer.hidden ? openDrawer() : closeDrawer();
});
scrim.addEventListener('click', closeDrawer);

window.addEventListener('hashchange', navigate);
window.addEventListener('DOMContentLoaded', navigate);

// Service worker + install-prompt capture
initPwa();
