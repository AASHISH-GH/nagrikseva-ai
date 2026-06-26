// ===================================================
// NagrikSeva AI — Main Entry Point & SPA Router
// ===================================================

import './styles/main.css';

import { renderHeader } from './components/header.js';
import { renderHome }        from './views/home.js';
import { renderReport }      from './views/report.js';
import { renderIssueMap }    from './views/issueMap.js';
import { renderDashboard }   from './views/dashboard.js';
import { renderIssueDetail } from './views/issueDetail.js';
import { renderLeaderboard } from './views/leaderboard.js';
import { renderSettings }    from './views/settings.js';

// ── State ─────────────────────────────────────────────
let currentView = 'home';
let currentParam = null;

// ── Router ────────────────────────────────────────────
function navigate(view, param = null) {
  currentView  = view;
  currentParam = param;

  // Update URL hash (for sharing / back button)
  const hash = param ? `#${view}/${param}` : `#${view}`;
  window.history.pushState({ view, param }, '', hash);

  renderView();
}

function renderView() {
  const container = document.getElementById('view-container');
  if (!container) return;

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'instant' });

  // Update header
  renderHeader(currentView, navigate);

  // Render view
  switch (currentView) {
    case 'home':
      container.className = '';
      renderHome(container, navigate);
      break;

    case 'report':
      container.className = '';
      renderReport(container, navigate);
      break;

    case 'map':
      container.className = '';
      renderIssueMap(container, navigate);
      break;

    case 'dashboard':
      container.className = '';
      renderDashboard(container, navigate);
      break;

    case 'detail':
      container.className = '';
      renderIssueDetail(container, navigate, currentParam);
      break;

    case 'leaderboard':
      container.className = '';
      renderLeaderboard(container, navigate);
      break;

    case 'settings':
      container.className = '';
      renderSettings(container, navigate);
      break;

    default:
      container.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;min-height:60vh;flex-direction:column;gap:1rem;text-align:center;">
          <div style="font-size:4rem;">🔍</div>
          <h2 style="font-family:'Outfit',sans-serif;">Page Not Found</h2>
          <button class="btn btn-primary" onclick="window._navigate('home')">← Go Home</button>
        </div>`;
  }
}

// ── Global navigate function (used by inline onclick) ─
window._navigate = navigate;

// ── Hash-based routing (back/forward support) ─────────
function handleHash() {
  const hash = window.location.hash.slice(1); // remove #
  if (!hash) { navigate('home'); return; }

  const [view, ...rest] = hash.split('/');
  const param = rest.join('/') || null;

  const validViews = ['home','report','map','dashboard','detail','leaderboard','settings'];
  if (validViews.includes(view)) {
    currentView  = view;
    currentParam = param;
    renderView();
  } else {
    navigate('home');
  }
}

window.addEventListener('popstate', handleHash);

// ── Boot ──────────────────────────────────────────────
function boot() {
  // Handle initial URL hash
  if (window.location.hash) {
    handleHash();
  } else {
    navigate('home');
  }
}

// Start the app
boot();
