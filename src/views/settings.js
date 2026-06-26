// ===================================================
// NagrikSeva AI — Settings View
// ===================================================

import { getSettings, saveApiKey, saveSetting, getCurrentUser, updateCurrentUser, resetData, getApiKey } from '../store/store.js';
import { resetAI } from '../agent/gemini.js';
import { toast } from '../components/toast.js';

export function renderSettings(container, navigate) {
  const settings = getSettings();
  const me       = getCurrentUser();
  const hasKey   = !!settings.apiKey;

  container.innerHTML = `
    <div class="settings-view">
      <div style="padding:var(--space-xl) 0 var(--space-lg);">
        <h1 style="font-family:var(--font-heading);font-weight:800;margin-bottom:4px;">⚙️ Settings</h1>
        <p style="color:var(--text-secondary);">Configure your NagrikSeva AI experience</p>
      </div>

      <!-- API Key Section -->
      <div class="settings-section animate-fadeIn">
        <div class="settings-section-header">
          <div class="settings-section-title">🔑 Google AI Studio API Key</div>
          <div class="settings-section-sub">Required for AI-powered issue analysis. Free at aistudio.google.com</div>
        </div>
        <div class="settings-body">
          <div style="padding:var(--space-md);background:rgba(99,102,241,0.06);border:1px solid rgba(99,102,241,0.2);border-radius:var(--radius-md);margin-bottom:var(--space-md);">
            <div style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6;">
              🔒 Your API key is stored <strong style="color:var(--text-primary);">only in your browser's localStorage</strong> — it never leaves your device or reaches any server. All Gemini API calls are made directly from your browser.
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="api-key-input">Gemini API Key</label>
            <div class="api-key-input-wrap">
              <input 
                class="form-input" 
                type="password" 
                id="api-key-input" 
                placeholder="AIza..." 
                value="${settings.apiKey || ''}"
                autocomplete="off"
              />
              <button class="api-key-toggle" onclick="toggleKeyVisibility()" id="key-toggle-btn" title="Show/Hide key">👁️</button>
            </div>
          </div>

          <div style="display:flex;gap:var(--space-sm);flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="saveKey()" id="save-key-btn">
              💾 Save API Key
            </button>
            <a href="https://aistudio.google.com/apikey" target="_blank" class="btn btn-secondary">
              🔗 Get Free Key →
            </a>
            ${hasKey ? `<button class="btn btn-danger btn-sm" onclick="clearKey()" id="clear-key-btn">🗑️ Remove Key</button>` : ''}
          </div>

          ${hasKey ? `
            <div style="display:flex;align-items:center;gap:var(--space-sm);margin-top:var(--space-sm);">
              <span style="color:#22c55e;font-size:0.875rem;">✅ API key configured</span>
              <button class="btn btn-ghost btn-sm" onclick="testKey()" id="test-key-btn">Test Connection</button>
            </div>
          ` : `
            <div style="color:#f97316;font-size:0.875rem;margin-top:var(--space-sm);">⚠️ No API key set — AI features are disabled</div>
          `}
        </div>
      </div>

      <!-- Profile Section -->
      <div class="settings-section animate-fadeIn delay-1">
        <div class="settings-section-header">
          <div class="settings-section-title">👤 Your Profile</div>
          <div class="settings-section-sub">How other citizens see you on the leaderboard</div>
        </div>
        <div class="settings-body">
          <div class="form-group">
            <label class="form-label" for="profile-name">Display Name</label>
            <input class="form-input" type="text" id="profile-name" value="${me?.name || ''}" placeholder="Your name" maxlength="40" />
          </div>
          <div class="form-group">
            <label class="form-label" for="profile-city">City</label>
            <input class="form-input" type="text" id="profile-city" value="${me?.city || 'Bengaluru'}" placeholder="Your city" />
          </div>
          <div class="form-group">
            <label class="form-label">Avatar</label>
            <div style="display:flex;gap:var(--space-sm);flex-wrap:wrap;" id="avatar-grid">
              ${['🧑','👨','👩','🧔','👱','🧑‍💻','👮','🧑‍🚒','👷','🧑‍🌾'].map(em => `
                <button onclick="selectAvatar('${em}')" 
                  style="font-size:1.8rem;padding:8px;border-radius:var(--radius-md);border:2px solid ${me?.emoji===em?'var(--accent-primary)':'var(--border-subtle)'};background:${me?.emoji===em?'rgba(99,102,241,0.1)':'var(--bg-input)'};cursor:pointer;transition:all 0.2s;"
                  id="avatar-${em.codePointAt(0)}">
                  ${em}
                </button>
              `).join('')}
            </div>
          </div>
          <button class="btn btn-primary" onclick="saveProfile()" id="save-profile-btn">💾 Save Profile</button>
        </div>
      </div>

      <!-- App Preferences -->
      <div class="settings-section animate-fadeIn delay-2">
        <div class="settings-section-header">
          <div class="settings-section-title">🎨 App Preferences</div>
        </div>
        <div class="settings-body">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--space-sm) 0;">
            <div>
              <div style="font-weight:600;font-size:0.875rem;color:var(--text-primary);">Demo City</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">Seed data location for the map</div>
            </div>
            <div style="padding:6px 14px;background:var(--bg-input);border:1px solid var(--border-subtle);border-radius:var(--radius-md);font-size:0.875rem;color:var(--text-secondary);">
              📍 Bengaluru, Karnataka
            </div>
          </div>
          <div style="height:1px;background:var(--border-subtle);"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--space-sm) 0;">
            <div>
              <div style="font-weight:600;font-size:0.875rem;color:var(--text-primary);">AI Model</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">Gemini model used for analysis</div>
            </div>
            <div style="padding:6px 14px;background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);border-radius:var(--radius-md);font-size:0.875rem;color:var(--accent-primary);font-weight:600;">
              gemini-2.5-flash
            </div>
          </div>
          <div style="height:1px;background:var(--border-subtle);"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--space-sm) 0;">
            <div>
              <div style="font-weight:600;font-size:0.875rem;color:var(--text-primary);">Data Storage</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">All data lives in your browser only</div>
            </div>
            <span style="font-size:0.875rem;color:#22c55e;font-weight:600;">🔒 Browser Only</span>
          </div>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="settings-section animate-fadeIn delay-3" style="border-color:rgba(239,68,68,0.2);">
        <div class="settings-section-header" style="background:rgba(239,68,68,0.04);">
          <div class="settings-section-title" style="color:#ef4444;">⚠️ Danger Zone</div>
          <div class="settings-section-sub">These actions cannot be undone</div>
        </div>
        <div class="settings-body">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:var(--space-md);">
            <div>
              <div style="font-weight:600;font-size:0.875rem;color:var(--text-primary);">Reset All Data</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">Clears all issues and reloads seed data</div>
            </div>
            <button class="btn btn-danger" onclick="confirmReset()" id="reset-data-btn">🗑️ Reset to Demo Data</button>
          </div>
        </div>
      </div>

      <!-- About -->
      <div class="card animate-fadeIn delay-4" style="margin-top:var(--space-lg);text-align:center;padding:var(--space-xl);">
        <div style="font-size:2.5rem;margin-bottom:var(--space-md);">🛡️</div>
        <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-sm);">NagrikSeva AI</h3>
        <p style="font-size:0.85rem;color:var(--text-muted);margin:0;">Built for VIBE2SHIP Hackathon (Coding Ninjas × Google for Developers)<br/>Powered by Gemini 2.5 Flash · Leaflet.js · Vite</p>
        <div style="margin-top:var(--space-md);display:flex;justify-content:center;gap:var(--space-sm);flex-wrap:wrap;">
          ${['Google AI Studio','Gemini Vision','Function Calling','OpenStreetMap'].map(t=>`
            <span style="padding:3px 10px;background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);border-radius:999px;font-size:0.7rem;color:var(--accent-primary);font-weight:600;">${t}</span>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // ── Handlers ──────────────────────────────────

  let selectedAvatar = me?.emoji || '🧑';

  window.toggleKeyVisibility = () => {
    const inp = document.getElementById('api-key-input');
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  };

  window.saveKey = () => {
    const key = document.getElementById('api-key-input')?.value?.trim();
    if (!key) { toast.error('Please enter your API key.'); return; }
    if (!key.startsWith('AIza')) { toast.warning('Key should start with "AIza". Double-check.', 'Unusual Format'); }
    saveApiKey(key);
    resetAI();
    toast.success('API key saved! AI features are now enabled.', 'Key Saved');
    setTimeout(() => navigate('settings'), 800);
  };

  window.clearKey = () => {
    saveApiKey('');
    resetAI();
    toast.info('API key removed.', 'Key Cleared');
    setTimeout(() => navigate('settings'), 500);
  };

  window.testKey = async () => {
    const btn = document.getElementById('test-key-btn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Testing...'; }
    try {
      const { getAI, GEMINI_MODEL } = await import('../agent/gemini.js');
      const ai = getAI();
      const res = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: 'user', parts: [{ text: 'Reply with just: OK' }] }],
        config: { thinkingConfig: { thinkingBudget: 0 } },
      });
      if (res.text) toast.success('Connection successful! Gemini API is working.', '✅ API Connected');
      else toast.error('Unexpected response from Gemini API.');
    } catch (e) {
      toast.error(e.message?.includes('API_KEY') ? 'Invalid API key. Check and re-enter.' : e.message, 'Connection Failed');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Test Connection'; }
    }
  };

  window.selectAvatar = (emoji) => {
    selectedAvatar = emoji;
    document.querySelectorAll('[id^="avatar-"]').forEach(btn => {
      btn.style.borderColor = 'var(--border-subtle)';
      btn.style.background = 'var(--bg-input)';
    });
    const id = 'avatar-' + emoji.codePointAt(0);
    const el = document.getElementById(id);
    if (el) { el.style.borderColor = 'var(--accent-primary)'; el.style.background = 'rgba(99,102,241,0.1)'; }
  };

  window.saveProfile = () => {
    const name = document.getElementById('profile-name')?.value?.trim();
    const city = document.getElementById('profile-city')?.value?.trim();
    if (!name) { toast.error('Name cannot be empty.'); return; }
    updateCurrentUser({ name, city: city || 'Bengaluru', emoji: selectedAvatar });
    toast.success('Profile updated!');
    setTimeout(() => navigate('settings'), 500);
  };

  window.confirmReset = () => {
    if (window.confirm('Reset all data to demo data? This cannot be undone.')) {
      resetData();
      toast.success('Data reset to demo. Reload to see changes.', 'Reset Complete');
      setTimeout(() => window.location.reload(), 1200);
    }
  };
}
