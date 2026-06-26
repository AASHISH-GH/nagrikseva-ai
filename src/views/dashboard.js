// ===================================================
// NagrikSeva AI — Analytics Dashboard View
// ===================================================

import { getStatistics, getIssues } from '../store/store.js';
import { CATEGORIES, SEVERITY_LEVELS } from '../utils/constants.js';
import { generateDashboardInsights } from '../agent/agent.js';
import { getApiKey } from '../store/store.js';
import { animateCount } from '../utils/helpers.js';

export function renderDashboard(container, navigate) {
  const stats = getStatistics();
  const issues = getIssues();

  container.innerHTML = `
    <div class="dashboard-view">
      <div class="container">
        <div style="padding:var(--space-xl) 0 var(--space-lg);">
          <h1 style="font-family:var(--font-heading);font-weight:800;margin-bottom:4px;">📊 Analytics Dashboard</h1>
          <p style="color:var(--text-secondary);">Real-time civic issue statistics for Bengaluru</p>
        </div>

        <!-- Overview Cards -->
        <div class="grid-4" style="margin-bottom:var(--space-2xl);">
          ${[
            { icon: '📍', value: stats.total,          label: 'Total Reported',     change: '+3 today' },
            { icon: '✅', value: stats.resolved,        label: 'Resolved',           change: `${stats.resolutionRate}% rate` },
            { icon: '🔧', value: stats.inProgress,      label: 'In Progress',        change: `${stats.verified} verified` },
            { icon: '👥', value: stats.activeCitizens,  label: 'Active Citizens',    change: 'Community strong' },
          ].map((card, i) => `
            <div class="stats-card animate-fadeInUp delay-${i+1}">
              <div class="stats-card-icon">${card.icon}</div>
              <div class="stats-card-value" id="sc-val-${i}">0</div>
              <div class="stats-card-label">${card.label}</div>
              <div class="stats-card-change">↑ ${card.change}</div>
            </div>
          `).join('')}
        </div>

        <div class="grid-2" style="margin-bottom:var(--space-2xl);">
          <!-- Category Breakdown -->
          <div class="card">
            <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">📂 Issues by Category</h3>
            <div class="chart-bar-wrap">
              ${Object.entries(stats.categoryBreakdown || {}).sort((a,b)=>b[1]-a[1]).map(([key, count]) => {
                const cat = CATEGORIES[key] || CATEGORIES.other;
                const pct = stats.total > 0 ? Math.round((count/stats.total)*100) : 0;
                return `
                  <div class="chart-bar-item">
                    <div class="chart-bar-label">${cat.icon} <span style="font-size:0.75rem;">${cat.label.split('&')[0].trim()}</span></div>
                    <div class="chart-bar-track">
                      <div class="chart-bar-fill" style="--fill-color:${cat.color};width:0;" data-target="${pct}%"></div>
                    </div>
                    <div class="chart-bar-val">${count}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Severity + Status -->
          <div style="display:flex;flex-direction:column;gap:var(--space-lg);">
            <div class="card">
              <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">⚠️ Severity Distribution</h3>
              <div class="chart-bar-wrap">
                ${Object.entries(stats.severityBreakdown || {}).map(([key, count]) => {
                  const sev = SEVERITY_LEVELS[key];
                  const pct = stats.total > 0 ? Math.round((count/stats.total)*100) : 0;
                  return `
                    <div class="chart-bar-item">
                      <div class="chart-bar-label">${sev?.icon} <span style="font-size:0.75rem;">${key}</span></div>
                      <div class="chart-bar-track">
                        <div class="chart-bar-fill" style="--fill-color:${sev?.color};width:0;" data-target="${pct}%"></div>
                      </div>
                      <div class="chart-bar-val">${count}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Resolution Rate Donut -->
            <div class="card" style="text-align:center;">
              <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">🎯 Resolution Rate</h3>
              ${renderDonut(stats.resolutionRate)}
              <p style="font-size:0.8rem;color:var(--text-muted);margin-top:var(--space-sm);">Avg. ${stats.avgResolution} days to resolve</p>
            </div>
          </div>
        </div>

        <!-- Monthly Trend -->
        <div class="card" style="margin-bottom:var(--space-2xl);">
          <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">📈 Monthly Issue Trend</h3>
          <div class="trend-chart" id="trend-chart">
            ${renderTrendChart(stats.monthlyTrend)}
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:8px;padding:0 4px;">
            ${(stats.monthlyTrend || []).map(m => `<span style="font-size:0.7rem;color:var(--text-muted);flex:1;text-align:center;">${m.month}</span>`).join('')}
          </div>
        </div>

        <!-- Top Issues -->
        <div class="grid-2" style="margin-bottom:var(--space-2xl);">
          <div class="card">
            <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">🔴 Critical Issues Needing Attention</h3>
            ${issues.filter(i=>i.severity==='critical'&&i.status!=='resolved').slice(0,4).map(issue => `
              <div onclick="window._navigate('detail','${issue.id}')" style="display:flex;gap:var(--space-sm);padding:10px 0;border-bottom:1px solid var(--border-subtle);cursor:pointer;transition:opacity 0.2s;" onmouseover="this.style.opacity='0.7'" onmouseout="this.style.opacity='1'">
                <span style="font-size:1.5rem;">${CATEGORIES[issue.category]?.icon || '📋'}</span>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:0.875rem;font-weight:600;color:var(--text-primary);margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${issue.title}</div>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${issue.location?.address?.split(',')[0] || 'Bengaluru'}</div>
                </div>
                <span class="badge badge-critical" style="font-size:0.65rem;flex-shrink:0;">🔴 Critical</span>
              </div>
            `).join('') || '<div style="color:var(--text-muted);font-size:0.875rem;">No critical issues — great! 🎉</div>'}
          </div>

          <div class="card">
            <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">🏆 Department Performance</h3>
            ${renderDepartmentStats(issues)}
          </div>
        </div>

        <!-- AI Insights -->
        <div class="ai-insight-card" style="margin-bottom:var(--space-2xl);">
          <div style="display:flex;align-items:center;gap:var(--space-md);margin-bottom:var(--space-md);">
            <span style="font-size:2rem;">🤖</span>
            <div>
              <h3 style="font-family:var(--font-heading);margin:0;">AI-Powered Predictive Insights</h3>
              <p style="font-size:0.8rem;color:var(--text-muted);margin:0;">Gemini analyzes patterns to predict upcoming civic issues</p>
            </div>
            ${getApiKey() ? `<button class="btn btn-secondary btn-sm" id="refresh-insights-btn" onclick="refreshInsights()" style="margin-left:auto;">🔄 Refresh</button>` : ''}
          </div>
          <div id="ai-insights-content">
            ${getApiKey() ? `<div style="display:flex;align-items:center;gap:var(--space-sm);color:var(--text-secondary);"><div class="spinner" style="width:20px;height:20px;border-width:2px;"></div> Loading AI insights...</div>` : `<p style="color:var(--text-muted);font-size:0.875rem;">Add your Gemini API key in <button onclick="window._navigate('settings')" style="background:none;border:none;color:var(--accent-primary);cursor:pointer;font-family:var(--font-body);font-size:inherit;">Settings</button> to enable predictive AI insights.</p>`}
          </div>
        </div>
      </div>
    </div>
  `;

  // Animate counters
  setTimeout(() => {
    [stats.total, stats.resolved, stats.inProgress, stats.activeCitizens].forEach((val, i) => {
      const el = document.getElementById(`sc-val-${i}`);
      if (el) animateCount(el, 0, val, 1000);
    });

    // Animate bar charts
    document.querySelectorAll('.chart-bar-fill[data-target]').forEach(el => {
      setTimeout(() => { el.style.width = el.dataset.target; }, 300);
    });
  }, 200);

  // Load AI insights
  if (getApiKey()) {
    loadInsights(stats);
  }

  window.refreshInsights = () => loadInsights(stats);
}

async function loadInsights(stats) {
  const el = document.getElementById('ai-insights-content');
  if (!el) return;
  el.innerHTML = `<div style="display:flex;align-items:center;gap:var(--space-sm);color:var(--text-secondary);"><div class="spinner" style="width:20px;height:20px;border-width:2px;"></div> Gemini is analyzing city data...</div>`;
  try {
    const result = await generateDashboardInsights(stats);
    el.innerHTML = `
      <div style="font-size:0.9rem;line-height:1.7;color:var(--text-secondary);">${result.text?.replace(/\n/g,'<br>') || 'Insights not available.'}</div>
      ${result.toolCount ? `<div style="font-size:0.75rem;color:var(--text-muted);margin-top:var(--space-md);">🔧 ${result.toolCount} AI tools used for analysis</div>` : ''}
    `;
  } catch {
    el.innerHTML = `<p style="color:var(--text-muted);font-size:0.875rem;">Could not load AI insights. Check your API key in Settings.</p>`;
  }
}

function renderDonut(pct) {
  const r = 60, cx = 80, cy = 80, stroke = 12;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return `
    <div class="donut-chart">
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--bg-tertiary)" stroke-width="${stroke}"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#dg)" stroke-width="${stroke}"
          stroke-dasharray="${dash} ${circ}" stroke-linecap="round"/>
        <defs>
          <linearGradient id="dg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#22c55e"/>
          </linearGradient>
        </defs>
      </svg>
      <div class="donut-label">
        <div class="donut-label-value">${pct}%</div>
        <div class="donut-label-text">resolved</div>
      </div>
    </div>
  `;
}

function renderTrendChart(monthly) {
  if (!monthly || monthly.length === 0) return '<div style="color:var(--text-muted);font-size:0.875rem;">No trend data yet.</div>';
  const max = Math.max(...monthly.map(m => m.count), 1);
  return monthly.map(m => {
    const h = Math.round((m.count / max) * 100);
    return `<div class="trend-bar" style="height:${Math.max(h,4)}%;" title="${m.month}: ${m.count} issues"></div>`;
  }).join('');
}

function renderDepartmentStats(issues) {
  const depts = {};
  issues.forEach(i => {
    const dept = i.aiAnalysis?.department || CATEGORIES[i.category]?.dept || 'General';
    const shortDept = dept.split('–')[0].trim().split('-')[0].trim();
    if (!depts[shortDept]) depts[shortDept] = { total: 0, resolved: 0 };
    depts[shortDept].total++;
    if (i.status === 'resolved') depts[shortDept].resolved++;
  });

  return Object.entries(depts).sort((a,b)=>b[1].total-a[1].total).slice(0,5).map(([dept, data]) => {
    const rate = data.total > 0 ? Math.round((data.resolved/data.total)*100) : 0;
    return `
      <div style="margin-bottom:var(--space-md);">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:0.85rem;font-weight:600;color:var(--text-primary);">${dept}</span>
          <span style="font-size:0.8rem;font-family:var(--font-mono);color:${rate>50?'#22c55e':'#f97316'};">${rate}% resolved</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${rate}%;"></div></div>
        <div style="font-size:0.7rem;color:var(--text-muted);margin-top:3px;">${data.total} issues · ${data.resolved} resolved</div>
      </div>
    `;
  }).join('') || '<div style="color:var(--text-muted);font-size:0.875rem;">No department data yet.</div>';
}
