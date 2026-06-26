// ===================================================
// NagrikSeva AI — Issue Detail + AI Chat View
// ===================================================

import { getIssue, getIssues, verifyIssue, getCurrentUser, getApiKey } from '../store/store.js';
import { chatAboutIssue } from '../agent/agent.js';
import { CATEGORIES, SEVERITY_LEVELS, STATUSES, QUICK_QUESTIONS } from '../utils/constants.js';
import { formatDateTime, timeAgo, launchConfetti } from '../utils/helpers.js';
import { toast } from '../components/toast.js';

export function renderIssueDetail(container, navigate, issueId) {
  const issue = getIssue(issueId);

  if (!issue) {
    container.innerHTML = `
      <div class="container" style="padding:var(--space-3xl) 0;text-align:center;">
        <div style="font-size:4rem;margin-bottom:var(--space-md);">🔍</div>
        <h2>Issue Not Found</h2>
        <p style="color:var(--text-secondary);margin:var(--space-md) auto;">The issue ID "${issueId}" was not found.</p>
        <button class="btn btn-primary" onclick="window._navigate('map')" id="back-to-map-btn">← Back to Map</button>
      </div>`;
    return;
  }

  const cat    = CATEGORIES[issue.category] || CATEGORIES.other;
  const sev    = SEVERITY_LEVELS[issue.severity] || SEVERITY_LEVELS.low;
  const me     = getCurrentUser();
  const hasVerified = issue.verifications?.some(v => v.userId === me?.id);

  container.innerHTML = `
    <div class="container" style="padding:var(--space-xl) 0 var(--space-2xl);">
      <!-- Back -->
      <button class="btn btn-ghost btn-sm" onclick="window._navigate('map')" id="back-btn" style="margin-bottom:var(--space-lg);">← Back to Map</button>

      <div class="detail-view">
        <!-- LEFT COLUMN -->
        <div>
          <!-- Image -->
          <div class="detail-image-wrap animate-fadeIn" style="margin-bottom:var(--space-lg);">
            ${issue.imageData
              ? `<img src="${issue.imageData}" alt="${issue.title}" />`
              : `<div class="detail-image-placeholder">${cat.icon}</div>`}
          </div>

          <!-- Title & Badges -->
          <div class="animate-fadeInUp delay-1" style="margin-bottom:var(--space-lg);">
            <div style="display:flex;flex-wrap:wrap;gap:var(--space-sm);margin-bottom:var(--space-md);">
              <span class="badge badge-${issue.category}">${cat.icon} ${cat.label}</span>
              <span class="badge badge-${issue.severity} ${issue.severity==='critical'?'pulse-badge':''}">${sev.icon} ${sev.label}</span>
              <span class="badge badge-${issue.status.replace('_','')}">${STATUSES[issue.status]?.icon} ${STATUSES[issue.status]?.label}</span>
            </div>
            <h1 style="font-size:clamp(1.3rem,3vw,1.8rem);margin-bottom:var(--space-sm);">${issue.title}</h1>
            <p style="color:var(--text-secondary);line-height:1.7;">${issue.description}</p>
            <div style="display:flex;flex-wrap:wrap;gap:var(--space-md);margin-top:var(--space-md);">
              <span style="font-size:0.8rem;color:var(--text-muted);">📍 ${issue.location?.address || 'Bengaluru'}</span>
              <span style="font-size:0.8rem;color:var(--text-muted);">⏱️ ${timeAgo(issue.reportedAt)}</span>
              <span style="font-size:0.8rem;color:var(--text-muted);">🆔 ${issue.id}</span>
            </div>
          </div>

          <!-- AI Analysis -->
          ${issue.aiAnalysis ? `
            <div class="card animate-fadeInUp delay-2" style="margin-bottom:var(--space-lg);border-color:rgba(99,102,241,0.2);background:rgba(99,102,241,0.03);">
              <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:var(--space-md);">
                <span style="font-size:1.5rem;">🤖</span>
                <h3 style="font-family:var(--font-heading);margin:0;color:var(--accent-primary);">AI Analysis</h3>
              </div>
              <div class="grid-2" style="gap:var(--space-md);margin-bottom:var(--space-md);">
                <div><div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;font-weight:700;margin-bottom:4px;">Department</div><div style="font-size:0.875rem;">${issue.aiAnalysis.department || '—'}</div></div>
                <div><div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;font-weight:700;margin-bottom:4px;">Impact Score</div><div style="font-size:0.875rem;color:var(--accent-primary);font-weight:700;">${issue.aiAnalysis.impactScore ? issue.aiAnalysis.impactScore + '/10' : '—'}</div></div>
                ${issue.aiAnalysis.estimatedCost ? `<div><div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;font-weight:700;margin-bottom:4px;">Est. Cost</div><div style="font-size:0.875rem;">${issue.aiAnalysis.estimatedCost}</div></div>` : ''}
              </div>
              ${issue.aiAnalysis.description ? `<p style="font-size:0.875rem;color:var(--text-secondary);border-top:1px solid var(--border-subtle);padding-top:var(--space-md);margin:0;">${issue.aiAnalysis.description}</p>` : ''}
              ${issue.aiAnalysis.resolutionSteps?.length > 0 ? `
                <div style="margin-top:var(--space-md);padding-top:var(--space-md);border-top:1px solid var(--border-subtle);">
                  <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;font-weight:700;margin-bottom:var(--space-sm);">Resolution Steps</div>
                  ${issue.aiAnalysis.resolutionSteps.map((s,i) => `<div style="display:flex;gap:var(--space-sm);margin-bottom:6px;font-size:0.85rem;"><span style="color:var(--accent-primary);font-weight:700;flex-shrink:0;">${i+1}.</span><span style="color:var(--text-secondary);">${s}</span></div>`).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}

          <!-- Community Verification -->
          <div class="card animate-fadeInUp delay-3" style="margin-bottom:var(--space-lg);">
            <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-md);">👥 Community Verification</h3>
            <div style="display:flex;align-items:center;gap:var(--space-lg);flex-wrap:wrap;">
              <div style="text-align:center;">
                <div style="font-family:var(--font-mono);font-size:2.5rem;font-weight:700;color:${issue.verifications?.length>=3?'#22c55e':'var(--accent-primary)'};" id="verify-count">${issue.verifications?.length || 0}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Verifications</div>
              </div>
              <div style="flex:1;">
                <div style="font-size:0.875rem;color:var(--text-secondary);margin-bottom:var(--space-sm);">
                  ${issue.verifications?.length >= 3 ? '✅ Issue verified by the community — department notified.' : `Need ${3 - (issue.verifications?.length||0)} more verifications to escalate to department.`}
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${Math.min(((issue.verifications?.length||0)/3)*100,100)}%;"></div>
                </div>
              </div>
              <button 
                class="btn ${hasVerified ? 'btn-secondary' : 'btn-primary'}" 
                id="verify-btn"
                onclick="doVerify()"
                ${hasVerified ? 'disabled' : ''}
                style="${hasVerified ? 'opacity:0.6;' : ''}">
                ${hasVerified ? '✅ Verified by you' : '✅ Verify This Issue (+5 pts)'}
              </button>
            </div>
          </div>

          <!-- Similar Issues -->
          <div class="card animate-fadeInUp delay-4">
            <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-md);">🔗 Similar Nearby Issues</h3>
            ${getSimilarIssues(issue).map(si => `
              <div onclick="window._navigate('detail','${si.id}')" style="display:flex;gap:var(--space-sm);padding:var(--space-sm) 0;border-bottom:1px solid var(--border-subtle);cursor:pointer;transition:opacity 0.2s;" onmouseover="this.style.opacity='0.7'" onmouseout="this.style.opacity='1'">
                <span style="font-size:1.5rem;">${CATEGORIES[si.category]?.icon || '📋'}</span>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:0.875rem;font-weight:600;color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${si.title}</div>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${timeAgo(si.reportedAt)}</div>
                </div>
                <span class="badge badge-${si.severity}" style="font-size:0.65rem;flex-shrink:0;">${SEVERITY_LEVELS[si.severity]?.icon}</span>
              </div>
            `).join('') || '<div style="color:var(--text-muted);font-size:0.875rem;">No similar issues found nearby.</div>'}
          </div>
        </div>

        <!-- RIGHT COLUMN -->
        <div>
          <!-- Status Timeline -->
          <div class="card animate-slideRight" style="margin-bottom:var(--space-lg);">
            <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">📋 Status Timeline</h3>
            <div class="status-timeline">
              ${renderTimeline(issue)}
            </div>
          </div>

          <!-- Location Mini Map -->
          ${issue.location?.lat ? `
            <div class="card animate-slideRight delay-1" style="margin-bottom:var(--space-lg);">
              <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-md);">📍 Location</h3>
              <div id="detail-mini-map" style="height:180px;border-radius:var(--radius-md);overflow:hidden;"></div>
              <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:var(--space-sm);">
                ${issue.location.address || 'Bengaluru, Karnataka'}
              </div>
            </div>
          ` : ''}

          <!-- AI Chat -->
          <div class="animate-slideRight delay-2">
            <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-md);">💬 Ask AI About This Issue</h3>
            <div class="ai-chat" id="ai-chat">
              <div class="quick-questions">
                ${QUICK_QUESTIONS.map(q => `<button class="quick-q-btn" onclick="sendQuickQ('${q.replace(/'/g,"\\'")}')" >${q}</button>`).join('')}
              </div>
              <div class="ai-chat-messages" id="chat-messages">
                <div class="chat-msg ai">
                  <div class="chat-ai-name">NagrikSeva AI</div>
                  I've analyzed this issue. Ask me anything — urgency, which department to contact, or I can draft a formal complaint letter for you!
                </div>
              </div>
              <div class="ai-chat-input">
                <input type="text" id="chat-input" placeholder="${getApiKey() ? 'Ask about this issue...' : 'Add API key in Settings to chat'}" ${!getApiKey() ? 'disabled' : ''} 
                  onkeydown="if(event.key==='Enter')sendChat()" />
                <button class="btn btn-primary btn-sm" onclick="sendChat()" id="chat-send-btn" ${!getApiKey() ? 'disabled' : ''}>Send</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Init mini map
  if (issue.location?.lat) {
    setTimeout(() => initMiniMap(issue), 200);
  }

  // Verify action
  window.doVerify = () => {
    const updated = verifyIssue(issue.id);
    if (updated) {
      const btn = document.getElementById('verify-btn');
      const count = document.getElementById('verify-count');
      if (btn) { btn.disabled = true; btn.textContent = '✅ Verified by you'; btn.style.opacity = '0.6'; }
      if (count) count.textContent = updated.verifications?.length || 0;
      toast.success('+5 points earned!', 'Thank you for verifying!');
    }
  };

  // Chat
  window.sendQuickQ = (q) => {
    const input = document.getElementById('chat-input');
    if (input) { input.value = q; }
    sendChatMessage(q, issue);
  };

  window.sendChat = () => {
    const input = document.getElementById('chat-input');
    const msg = input?.value?.trim();
    if (!msg) return;
    input.value = '';
    sendChatMessage(msg, issue);
  };
}

function renderTimeline(issue) {
  const allStatuses = ['reported', 'verified', 'in_progress', 'resolved'];
  const currentIdx = allStatuses.indexOf(issue.status);

  return allStatuses.map((s, i) => {
    const def = STATUSES[s];
    const histEntry = issue.statusHistory?.find(h => h.status === s);
    const isDone    = i <= currentIdx;
    const isCurrent = i === currentIdx;

    return `
      <div class="timeline-item ${isDone?'done':''} ${isCurrent?'current':''}">
        ${i < allStatuses.length - 1 ? `<div class="timeline-line"></div>` : ''}
        <div class="timeline-dot">${isDone ? '✓' : ''}</div>
        <div class="timeline-content">
          <div class="timeline-status">${def?.icon} ${def?.label || s}</div>
          ${histEntry ? `<div class="timeline-date">${formatDateTime(histEntry.timestamp)}</div>` : '<div class="timeline-date" style="opacity:0.4;">Pending</div>'}
          ${histEntry?.note ? `<div class="timeline-note">${histEntry.note}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function getSimilarIssues(issue) {
  return getIssues()
    .filter(i => i.id !== issue.id && i.category === issue.category)
    .slice(0, 3);
}

function initMiniMap(issue) {
  const L = window.L;
  if (!L) return;
  try {
    const map = L.map('detail-mini-map', { center: [issue.location.lat, issue.location.lng], zoom: 15, zoomControl: false, scrollWheelZoom: false });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { attribution: '' }).addTo(map);
    const cat = CATEGORIES[issue.category] || CATEGORIES.other;
    const icon = L.divIcon({ html: `<div class="map-marker marker-${issue.category}"><span>${cat.icon}</span></div>`, className: '', iconSize: [36,36], iconAnchor: [18,36] });
    L.marker([issue.location.lat, issue.location.lng], { icon }).addTo(map);
  } catch {}
}

async function sendChatMessage(msg, issue) {
  const messages = document.getElementById('chat-messages');
  if (!messages) return;

  // Add user message
  messages.innerHTML += `<div class="chat-msg user">${escapeHtml(msg)}</div>`;
  messages.scrollTop = messages.scrollHeight;

  // Typing indicator
  const typingId = 'typing-' + Date.now();
  messages.innerHTML += `<div class="chat-msg ai" id="${typingId}"><div class="chat-ai-name">NagrikSeva AI</div><div class="animate-pulse">...</div></div>`;
  messages.scrollTop = messages.scrollHeight;

  try {
    const result = await chatAboutIssue(issue, msg);
    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.innerHTML = `<div class="chat-ai-name">NagrikSeva AI</div>${result.text?.replace(/\n/g,'<br>') || 'Sorry, I could not process that.'}`;
  } catch (e) {
    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.innerHTML = `<div class="chat-ai-name">NagrikSeva AI</div>${e.message === 'NO_API_KEY' ? 'Please add your API key in Settings to use AI chat.' : 'Error: ' + e.message}`;
  }
  messages.scrollTop = messages.scrollHeight;
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
