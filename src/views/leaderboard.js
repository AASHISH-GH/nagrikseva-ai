// ===================================================
// NagrikSeva AI — Leaderboard View
// ===================================================

import { getLeaderboard, getCurrentUser } from '../store/store.js';
import { BADGES, POINTS } from '../utils/constants.js';
import { formatDate } from '../utils/helpers.js';

export function renderLeaderboard(container, navigate) {
  const board  = getLeaderboard();
  const me     = getCurrentUser();
  const myRank = board.findIndex(u => u.id === me?.id) + 1;
  const top3   = board.slice(0, 3);
  const rest   = board.slice(3, 20);

  container.innerHTML = `
    <div class="leaderboard-view">
      <div class="container">
        <div style="padding:var(--space-xl) 0 var(--space-lg);">
          <h1 style="font-family:var(--font-heading);font-weight:800;margin-bottom:4px;">🏆 Community Leaderboard</h1>
          <p style="color:var(--text-secondary);">Top civic guardians keeping Bengaluru clean & safe</p>
        </div>

        <!-- Points System Info -->
        <div style="display:flex;gap:var(--space-md);margin-bottom:var(--space-2xl);flex-wrap:wrap;">
          ${[
            { icon:'📸', action:'Report Issue',   pts: POINTS.report },
            { icon:'✅', action:'Verify Issue',    pts: POINTS.verify },
            { icon:'🎉', action:'Issue Resolved',  pts: POINTS.resolved_bonus },
          ].map(p => `
            <div style="display:flex;align-items:center;gap:var(--space-sm);padding:8px 16px;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-full);">
              <span style="font-size:1rem;">${p.icon}</span>
              <span style="font-size:0.8rem;color:var(--text-secondary);">${p.action}</span>
              <span style="font-family:var(--font-mono);font-size:0.85rem;font-weight:700;color:var(--accent-primary);">+${p.pts} pts</span>
            </div>
          `).join('')}
        </div>

        <!-- My Profile Card -->
        ${me ? `
          <div class="user-profile-card animate-fadeIn" style="margin-bottom:var(--space-2xl);">
            <div class="profile-avatar">${me.emoji || '🧑'}</div>
            <h2 style="font-family:var(--font-heading);font-weight:800;margin-bottom:4px;">${me.name}</h2>
            <div style="color:var(--text-muted);font-size:0.875rem;margin-bottom:var(--space-md);">📍 ${me.city || 'Bengaluru'} · Member since ${formatDate(me.joinedAt)}</div>
            <div style="display:flex;justify-content:center;gap:var(--space-xl);margin-bottom:var(--space-lg);">
              <div style="text-align:center;">
                <div style="font-family:var(--font-mono);font-size:1.8rem;font-weight:700;color:var(--accent-primary);">${me.points || 0}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Points</div>
              </div>
              <div style="text-align:center;border-left:1px solid var(--border-subtle);padding-left:var(--space-xl);">
                <div style="font-family:var(--font-mono);font-size:1.8rem;font-weight:700;color:var(--text-primary);">${myRank > 0 ? '#' + myRank : '—'}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Rank</div>
              </div>
              <div style="text-align:center;border-left:1px solid var(--border-subtle);padding-left:var(--space-xl);">
                <div style="font-family:var(--font-mono);font-size:1.8rem;font-weight:700;color:var(--text-primary);">${me.badges?.length || 0}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Badges</div>
              </div>
            </div>
            ${me.badges?.length > 0 ? `
              <div style="display:flex;flex-wrap:wrap;gap:var(--space-sm);justify-content:center;">
                ${me.badges.map(b => BADGES[b] ? `
                  <div title="${BADGES[b].desc}" style="display:flex;align-items:center;gap:6px;padding:6px 14px;background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.25);border-radius:var(--radius-full);font-size:0.8rem;">
                    <span>${BADGES[b].icon}</span>
                    <span style="font-weight:600;color:var(--text-primary);">${BADGES[b].label}</span>
                  </div>
                ` : '').join('')}
              </div>
            ` : `<div style="color:var(--text-muted);font-size:0.875rem;">Report your first issue to earn badges! 🌟</div>`}
          </div>
        ` : ''}

        <!-- Podium (Top 3) -->
        ${top3.length >= 3 ? `
          <div style="margin-bottom:var(--space-2xl);">
            <h2 class="section-title">🥇 Top 3 Guardians</h2>
            <div class="leaderboard-podium animate-fadeInUp">
              <!-- Rank 2 -->
              <div class="podium-item rank-2" style="flex:1;">
                <div class="podium-avatar" style="width:60px;height:60px;">${top3[1]?.emoji || '👩'}</div>
                <div class="podium-name">${top3[1]?.name?.split(' ')[0] || '—'}</div>
                <div class="podium-pts">${top3[1]?.points || 0} pts</div>
                <div style="font-size:1.5rem;margin-bottom:4px;">🥈</div>
                <div class="podium-stand" style="width:80px;min-width:80px;"></div>
              </div>
              <!-- Rank 1 -->
              <div class="podium-item rank-1" style="flex:1;">
                <div class="podium-avatar animate-glow">${top3[0]?.emoji || '👨'}</div>
                <div class="podium-name" style="font-size:1rem;">${top3[0]?.name?.split(' ')[0] || '—'}</div>
                <div class="podium-pts" style="font-size:0.9rem;">${top3[0]?.points || 0} pts</div>
                <div style="font-size:2rem;margin-bottom:4px;">🥇</div>
                <div class="podium-stand" style="width:80px;min-width:80px;"></div>
              </div>
              <!-- Rank 3 -->
              <div class="podium-item rank-3" style="flex:1;">
                <div class="podium-avatar" style="width:56px;height:56px;">${top3[2]?.emoji || '🧑'}</div>
                <div class="podium-name">${top3[2]?.name?.split(' ')[0] || '—'}</div>
                <div class="podium-pts">${top3[2]?.points || 0} pts</div>
                <div style="font-size:1.3rem;margin-bottom:4px;">🥉</div>
                <div class="podium-stand" style="width:80px;min-width:80px;"></div>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Full Leaderboard List -->
        <div style="margin-bottom:var(--space-2xl);">
          <h2 class="section-title">📋 Full Rankings</h2>
          <div class="leaderboard-list">
            <!-- Top 3 compact -->
            ${board.slice(0,3).map((u, i) => renderLbItem(u, i+1, me)).join('')}
            ${rest.length > 0 ? `
              <div style="height:1px;background:var(--border-subtle);margin:var(--space-sm) 0;"></div>
              ${rest.map((u, i) => renderLbItem(u, i+4, me)).join('')}
            ` : ''}
          </div>
        </div>

        <!-- Badges Reference -->
        <div class="card" style="margin-bottom:var(--space-2xl);">
          <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">🏅 Achievement Badges</h3>
          <div class="grid-3" style="gap:var(--space-md);">
            ${Object.entries(BADGES).map(([key, badge]) => `
              <div style="display:flex;gap:var(--space-sm);align-items:flex-start;padding:var(--space-md);background:var(--bg-glass-light);border:1px solid var(--border-subtle);border-radius:var(--radius-md);">
                <span style="font-size:1.8rem;flex-shrink:0;">${badge.icon}</span>
                <div>
                  <div style="font-weight:700;font-size:0.875rem;color:var(--text-primary);margin-bottom:2px;">${badge.label}</div>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${badge.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- CTA -->
        <div style="text-align:center;padding:var(--space-2xl) 0;">
          <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-md);">Ready to climb the ranks?</h3>
          <button class="btn btn-primary btn-lg" onclick="window._navigate('report')" id="lb-report-btn">
            📸 Report an Issue Now
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderLbItem(user, rank, me) {
  const isMe = user.id === me?.id;
  const rankEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank;

  return `
    <div class="lb-item animate-fadeInUp" style="${isMe ? 'border-color:var(--accent-primary);background:rgba(99,102,241,0.06);' : ''}animation-delay:${rank*0.05}s">
      <div class="lb-rank">${rankEmoji}</div>
      <div class="lb-avatar">${user.emoji || '🧑'}</div>
      <div class="lb-info">
        <div class="lb-name">${user.name}${isMe ? ' <span style="font-size:0.7rem;color:var(--accent-primary);font-weight:700;">(You)</span>' : ''}</div>
        <div class="lb-badges">
          ${(user.badges || []).slice(0,3).map(b => BADGES[b] ? `<span class="lb-badge-icon" title="${BADGES[b].label}">${BADGES[b].icon}</span>` : '').join('')}
          <span style="font-size:0.7rem;color:var(--text-muted);">📸 ${user.reportCount || 0} reports · ✅ ${user.verifyCount || 0} verified</span>
        </div>
      </div>
      <div class="lb-points">${user.points || 0} pts</div>
    </div>
  `;
}
