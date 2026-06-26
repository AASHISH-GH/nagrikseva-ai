// ===================================================
// NagrikSeva AI — Home View
// ===================================================

import { getIssues, getStatistics } from '../store/store.js';
import { CATEGORIES, SEVERITY_LEVELS, STATUSES } from '../utils/constants.js';
import { timeAgo, animateCount, truncate } from '../utils/helpers.js';

export function renderHome(container, navigate) {
  const stats  = getStatistics();
  const issues = getIssues().slice(0, 6);

  container.innerHTML = `
    <div class="home-view">
      <!-- HERO -->
      <section class="hero">
        <div class="container">
          <div class="hero-eyebrow animate-fadeIn">
            🇮🇳 VIBE2SHIP Hackathon · Community Hero
          </div>
          <h1 class="hero-title animate-fadeInUp delay-1">
            See a Problem?<br/>
            <span class="gradient-text">AI Handles the Rest.</span>
          </h1>
          <p class="hero-subtitle animate-fadeInUp delay-2">
            NagrikSeva AI empowers citizens to report, validate, and track civic issues — 
            powered by Gemini Vision with autonomous AI agents.
          </p>
          <div class="hero-cta animate-fadeInUp delay-3">
            <button class="btn btn-primary btn-lg" onclick="window._navigate('report')" id="hero-report-btn">
              📸 Report an Issue
            </button>
            <button class="btn btn-secondary btn-lg" onclick="window._navigate('map')" id="hero-map-btn">
              🗺️ View Issue Map
            </button>
          </div>
          <div class="hero-stats animate-fadeInUp delay-4">
            <div class="hero-stat">
              <span class="hero-stat-value" id="stat-total">0</span>
              <span class="hero-stat-label">Issues Reported</span>
            </div>
            <div class="hero-stat" style="border-left:1px solid var(--border-subtle);padding-left:32px;">
              <span class="hero-stat-value" id="stat-resolved">0</span>
              <span class="hero-stat-label">Resolved</span>
            </div>
            <div class="hero-stat" style="border-left:1px solid var(--border-subtle);padding-left:32px;">
              <span class="hero-stat-value" id="stat-citizens">0</span>
              <span class="hero-stat-label">Active Citizens</span>
            </div>
            <div class="hero-stat" style="border-left:1px solid var(--border-subtle);padding-left:32px;">
              <span class="hero-stat-value" id="stat-rate">0</span>
              <span class="hero-stat-label">Resolution %</span>
            </div>
          </div>
        </div>
      </section>

      <!-- CATEGORIES -->
      <section style="padding:0 0 var(--space-2xl);">
        <div class="container">
          <h2 class="section-title animate-fadeIn">📂 Browse by Category</h2>
          <div class="cat-grid">
            ${Object.entries(CATEGORIES).map(([key, cat]) => `
              <button class="cat-btn" onclick="window._navigateMap('${key}')" id="cat-${key}" style="--cat-color:${cat.color}">
                <span class="cat-icon">${cat.icon}</span>
                <span class="cat-label">${cat.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- RECENT ISSUES -->
      <section style="padding:0 0 var(--space-2xl);">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-lg);">
            <h2 class="section-title" style="margin-bottom:0;">🔴 Recent Issues</h2>
            <button class="btn btn-ghost btn-sm" onclick="window._navigate('map')">View All →</button>
          </div>
          <div class="issues-grid" id="recent-issues-grid">
            ${issues.length === 0 ? `
              <div class="empty-state">
                <div class="empty-state-icon">📭</div>
                <div class="empty-state-title">No issues yet</div>
                <div class="empty-state-text">Be the first to report a civic issue in your area.</div>
              </div>
            ` : issues.map((issue, i) => renderIssueCard(issue, i)).join('')}
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section class="how-it-works" style="background:var(--bg-glass-light);border-top:1px solid var(--border-subtle);border-bottom:1px solid var(--border-subtle);">
        <div class="container">
          <h2 class="section-title text-center animate-fadeIn">⚡ How It Works</h2>
          <div class="how-steps">
            <div class="how-step animate-fadeInUp delay-1">
              <div class="step-number">1</div>
              <div class="step-icon animate-float">📸</div>
              <h3 class="step-title">Snap a Photo</h3>
              <p class="step-desc">Use your phone camera or upload a photo of any civic issue — pothole, water leak, garbage, broken light.</p>
            </div>
            <div class="how-step animate-fadeInUp delay-2">
              <div class="step-number">2</div>
              <div class="step-icon animate-float" style="animation-delay:0.5s">🤖</div>
              <h3 class="step-title">AI Analyzes It</h3>
              <p class="step-desc">Gemini Vision analyzes the image, categorizes the issue, assesses severity, and drafts a formal report — automatically.</p>
            </div>
            <div class="how-step animate-fadeInUp delay-3">
              <div class="step-number">3</div>
              <div class="step-icon animate-float" style="animation-delay:1s">🏙️</div>
              <h3 class="step-title">Community Tracks It</h3>
              <p class="step-desc">Citizens verify the issue, earn points, and track its resolution status — creating accountability for city departments.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- AI POWERED BADGE -->
      <section style="padding:var(--space-2xl) 0;">
        <div class="container text-center">
          <div style="display:inline-flex;flex-direction:column;align-items:center;gap:var(--space-md);padding:var(--space-2xl);background:var(--gradient-card);border:1px solid var(--border-color);border-radius:var(--radius-xl);max-width:520px;margin:0 auto;">
            <div style="font-size:3rem;">🤖</div>
            <h3 style="font-family:var(--font-heading);font-weight:800;margin:0;">Powered by Gemini AI</h3>
            <p style="font-size:0.9rem;color:var(--text-secondary);margin:0;">10 autonomous AI tools · Multi-modal Vision · Function Calling · Agentic reasoning</p>
            <div style="display:flex;gap:var(--space-sm);flex-wrap:wrap;justify-content:center;">
              ${['Gemini 2.5 Flash','Vision API','Function Calling','Structured Output'].map(t => `
                <span style="padding:4px 12px;background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.25);border-radius:999px;font-size:0.75rem;color:var(--accent-primary);font-weight:600;">${t}</span>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  // Animate counters
  setTimeout(() => {
    animateCount(document.getElementById('stat-total'),    0, stats.total,          1200);
    animateCount(document.getElementById('stat-resolved'), 0, stats.resolved,       1200);
    animateCount(document.getElementById('stat-citizens'), 0, stats.activeCitizens, 1200);
    animateCount(document.getElementById('stat-rate'),     0, stats.resolutionRate, 1200, '%');
  }, 300);

  // Wire up category navigation to map with filter
  window._navigateMap = (cat) => {
    window._mapInitCategory = cat;
    navigate('map');
  };
}

function renderIssueCard(issue, idx) {
  const cat = CATEGORIES[issue.category] || CATEGORIES.other;
  const sev = SEVERITY_LEVELS[issue.severity] || SEVERITY_LEVELS.low;
  const status = STATUSES[issue.status] || STATUSES.reported;

  return `
    <div class="issue-card ${issue.severity === 'critical' ? 'critical-card' : ''} animate-fadeInUp" 
         style="animation-delay:${idx * 0.08}s;"
         onclick="window._navigate('detail', '${issue.id}')" 
         id="issue-card-${issue.id}">
      <div class="issue-card-image" style="background:var(--bg-secondary);">
        ${issue.imageData
          ? `<img src="${issue.imageData}" alt="${issue.title}" style="width:100%;height:180px;object-fit:cover;" />`
          : `<div style="height:180px;display:flex;align-items:center;justify-content:center;font-size:4rem;background:linear-gradient(135deg,var(--bg-secondary),var(--bg-tertiary));">${issue.imageEmoji || cat.icon}</div>`
        }
      </div>
      <div class="issue-card-body">
        <div class="issue-card-meta">
          <span class="badge badge-${issue.category}">${cat.icon} ${cat.label}</span>
          <span class="badge badge-${issue.severity}">${sev.icon} ${sev.label}</span>
        </div>
        <div class="issue-card-title">${issue.title}</div>
        <div class="issue-card-desc">${truncate(issue.description, 100)}</div>
      </div>
      <div class="issue-card-footer">
        <div style="display:flex;gap:var(--space-md);">
          <span class="issue-card-footer-stat">📍 ${issue.location?.address ? issue.location.address.split(',')[0] : 'Bengaluru'}</span>
          <span class="issue-card-footer-stat">⏱️ ${timeAgo(issue.reportedAt)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="badge badge-${issue.status.replace('_','')}">
            ${status.icon} ${status.label}
          </span>
          ${issue.verifications?.length > 0 ? `<span class="issue-card-footer-stat">✅ ${issue.verifications.length}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}
