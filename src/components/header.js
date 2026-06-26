// ===================================================
// NagrikSeva AI — Navigation Header Component
// ===================================================

import { getCurrentUser } from '../store/store.js';

const NAV_ITEMS = [
  { id: 'home',       label: 'Home',       icon: '🏠' },
  { id: 'report',     label: 'Report',     icon: '📸' },
  { id: 'map',        label: 'Map',        icon: '🗺️' },
  { id: 'dashboard',  label: 'Dashboard',  icon: '📊' },
  { id: 'leaderboard',label: 'Leaderboard',icon: '🏆' },
  { id: 'settings',   label: 'Settings',   icon: '⚙️' },
];

export function renderHeader(currentView, onNavigate) {
  const me = getCurrentUser();
  const el = document.getElementById('app-header');
  if (!el) return;

  el.innerHTML = `
    <div class="header">
      <button class="header-logo" onclick="window._navigate('home')" id="logo-btn">
        <div class="header-logo-icon">🛡️</div>
        <span class="header-logo-text">NagrikSeva AI</span>
      </button>

      <nav class="header-nav" id="main-nav" role="navigation" aria-label="Main navigation">
        ${NAV_ITEMS.map(item => `
          <button 
            class="nav-link ${currentView === item.id ? 'active' : ''}" 
            onclick="window._navigate('${item.id}')"
            id="nav-${item.id}"
            aria-current="${currentView === item.id ? 'page' : 'false'}"
          >
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
          </button>
        `).join('')}
        ${me ? `
          <div style="display:flex;align-items:center;gap:8px;margin-left:8px;padding:6px 10px;background:var(--bg-glass-light);border:1px solid var(--border-subtle);border-radius:var(--radius-md);">
            <span style="font-size:1.2rem;">${me.emoji || '🧑'}</span>
            <div style="line-height:1.2;">
              <div style="font-size:0.75rem;font-weight:700;color:var(--text-primary);">${me.name?.split(' ')[0] || 'User'}</div>
              <div style="font-size:0.7rem;color:var(--accent-primary);font-family:var(--font-mono);">${me.points || 0} pts</div>
            </div>
          </div>
        ` : ''}
      </nav>

      <button class="nav-mobile-toggle" onclick="document.getElementById('main-nav').classList.toggle('open')" aria-label="Toggle navigation">
        ☰
      </button>
    </div>
  `;
}
