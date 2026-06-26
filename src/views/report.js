// ===================================================
// NagrikSeva AI — Report Issue View (4-Step Flow)
// ===================================================

import { addIssue } from '../store/store.js';
import { analyzeIssueImage } from '../agent/agent.js';
import { getApiKey } from '../store/store.js';
import { imageToBase64, generateId, launchConfetti } from '../utils/helpers.js';
import { getCurrentPosition, coordsToAddress } from '../utils/geolocation.js';
import { CATEGORIES, SEVERITY_LEVELS } from '../utils/constants.js';
import { toast } from '../components/toast.js';

let state = {
  step: 1,
  imageFile: null,
  imageBase64: null,
  imageFull: null,
  imageThumb: null,
  description: '',
  aiResult: null,
  location: null,
  formData: {},
};

const STEPS = ['Capture', 'AI Analysis', 'Location', 'Review & Submit'];

const AI_STEP_DEFS = [
  { key: 'analyze_issue_image',        icon: '🔍', label: 'Analyzing image with Gemini Vision...' },
  { key: 'categorize_issue',           icon: '📂', label: 'Categorizing issue type...' },
  { key: 'assess_severity',            icon: '⚠️', label: 'Assessing severity & urgency...' },
  { key: 'check_duplicates',           icon: '🔄', label: 'Checking for duplicate reports...' },
  { key: 'calculate_community_impact', icon: '👥', label: 'Calculating community impact...' },
  { key: 'generate_report',            icon: '📝', label: 'Generating formal report...' },
];

export function renderReport(container, navigate) {
  // Reset state on fresh render
  state = { step: 1, imageFile: null, imageBase64: null, imageFull: null, imageThumb: null, description: '', aiResult: null, location: null, formData: {} };

  if (!getApiKey()) {
    container.innerHTML = `
      <div class="report-view" style="text-align:center;padding-top:var(--space-3xl);">
        <div style="font-size:3rem;margin-bottom:var(--space-md);">🔑</div>
        <h2>API Key Required</h2>
        <p style="max-width:400px;margin:var(--space-md) auto var(--space-xl);">To use AI-powered issue analysis, you need a free Google AI Studio API key.</p>
        <div style="display:flex;gap:var(--space-md);justify-content:center;flex-wrap:wrap;">
          <a href="https://aistudio.google.com/apikey" target="_blank" class="btn btn-primary">Get Free API Key →</a>
          <button class="btn btn-secondary" onclick="window._navigate('settings')" id="go-settings-btn">⚙️ Enter API Key</button>
        </div>
      </div>`;
    return;
  }

  render(container, navigate);
}

function render(container, navigate) {
  container.innerHTML = `
    <div class="report-view">
      <h1 style="font-family:var(--font-heading);font-weight:800;margin-bottom:var(--space-sm);">📸 Report a Civic Issue</h1>
      <p style="color:var(--text-secondary);margin-bottom:var(--space-xl);">AI will analyze your photo and create a formal report automatically.</p>

      <!-- Step Indicator -->
      <div class="step-indicator" id="step-indicator">
        ${STEPS.map((s, i) => `
          <div class="step-dot ${state.step === i+1 ? 'active' : state.step > i+1 ? 'done' : ''}" id="step-dot-${i+1}">
            <div class="step-dot-circle">${state.step > i+1 ? '✓' : i+1}</div>
            <div class="step-dot-label">${s}</div>
          </div>
          ${i < STEPS.length-1 ? `<div class="step-connector ${state.step > i+1 ? 'done' : ''}" id="step-conn-${i+1}"></div>` : ''}
        `).join('')}
      </div>

      <!-- Step Content -->
      <div id="step-content"></div>
    </div>
  `;

  renderStep(container, navigate);
}

function renderStep(container, navigate) {
  const content = document.getElementById('step-content');
  if (!content) return;

  switch (state.step) {
    case 1: renderStep1(content, container, navigate); break;
    case 2: renderStep2(content, container, navigate); break;
    case 3: renderStep3(content, container, navigate); break;
    case 4: renderStep4(content, container, navigate); break;
  }
}

// ── Step 1: Capture ───────────────────────────────────────────────────

function renderStep1(el, container, navigate) {
  el.innerHTML = `
    <div class="animate-fadeIn">
      ${state.imageBase64 ? `
        <div class="upload-preview" style="margin-bottom:var(--space-lg);">
          <img src="data:image/jpeg;base64,${state.imageBase64}" alt="Selected issue photo" />
          <button class="upload-remove" onclick="clearImage()" id="clear-img-btn">✕</button>
        </div>
      ` : `
        <div class="upload-zone" id="upload-zone" onclick="document.getElementById('file-input').click()">
          <div class="upload-zone-icon">📸</div>
          <h3 class="upload-zone-title">Snap or Upload Photo</h3>
          <p class="upload-zone-sub">Click to upload · Drag & drop · Or use camera on mobile</p>
          <div style="margin-top:var(--space-md);display:flex;gap:var(--space-sm);justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();document.getElementById('camera-input').click();" id="use-camera-btn">📷 Use Camera</button>
            <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();document.getElementById('file-input').click();" id="upload-file-btn">📁 Upload File</button>
          </div>
        </div>
      `}

      <input type="file" id="file-input"   accept="image/*"               style="display:none;" />
      <input type="file" id="camera-input" accept="image/*" capture="environment" style="display:none;" />

      <div class="form-group" style="margin-top:var(--space-lg);">
        <label class="form-label" for="issue-desc-input">Brief Description (optional)</label>
        <textarea class="form-textarea" id="issue-desc-input" placeholder="Describe what you see — e.g., 'Large pothole near the school gate, causing accidents'" rows="3">${state.description}</textarea>
      </div>

      <div style="display:flex;justify-content:flex-end;margin-top:var(--space-lg);">
        <button class="btn btn-primary btn-lg" id="next-step1-btn" onclick="goToStep2()" ${!state.imageBase64 ? 'disabled' : ''}>
          Analyze with AI →
        </button>
      </div>
      <p style="text-align:right;font-size:0.75rem;color:var(--text-muted);margin-top:8px;">
        ${!state.imageBase64 ? '⬆️ Upload a photo to continue' : '✅ Photo ready for AI analysis'}
      </p>
    </div>
  `;

  // Drag and drop
  const zone = document.getElementById('upload-zone');
  if (zone) {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', async (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      const f = e.dataTransfer.files[0];
      if (f && f.type.startsWith('image/')) await handleFileSelect(f, container, navigate);
    });
  }

  // File inputs
  const fileInput = document.getElementById('file-input');
  const camInput  = document.getElementById('camera-input');
  if (fileInput) fileInput.addEventListener('change', async (e) => { if (e.target.files[0]) await handleFileSelect(e.target.files[0], container, navigate); });
  if (camInput)  camInput.addEventListener('change',  async (e) => { if (e.target.files[0]) await handleFileSelect(e.target.files[0], container, navigate); });

  // Description sync
  const descEl = document.getElementById('issue-desc-input');
  if (descEl) descEl.addEventListener('input', (e) => { state.description = e.target.value; });

  window.clearImage = () => {
    state.imageBase64 = null; state.imageFull = null; state.imageThumb = null; state.imageFile = null;
    render(container, navigate);
  };

  window.goToStep2 = () => {
    if (!state.imageBase64) return;
    state.description = document.getElementById('issue-desc-input')?.value || state.description;
    state.step = 2;
    render(container, navigate);
  };
}

async function handleFileSelect(file, container, navigate) {
  try {
    const result = await imageToBase64(file, 800);
    state.imageBase64 = result.full;
    state.imageThumb  = result.thumb;
    state.imageFile   = file;
    render(container, navigate);
  } catch {
    toast.error('Failed to process image. Please try again.');
  }
}

// ── Step 2: AI Analysis ───────────────────────────────────────────────

function renderStep2(el, container, navigate) {
  const stepStatuses = AI_STEP_DEFS.map(s => ({ ...s, status: 'pending', result: '' }));
  let currentStep = 0;
  let analysisComplete = false;
  let finalResult = null;

  el.innerHTML = `
    <div class="animate-fadeIn">
      <div class="ai-panel">
        <div class="ai-panel-header">
          <span style="font-size:1.5rem;">🤖</span>
          <div class="ai-panel-title">Gemini AI Agent is analyzing your report...</div>
          <div class="spinner" style="width:20px;height:20px;border-width:2px;margin-left:auto;" id="ai-spinner"></div>
        </div>
        <div class="ai-steps-list" id="ai-steps-list">
          ${AI_STEP_DEFS.map((s, i) => `
            <div class="ai-step-item" id="ai-step-${i}">
              <span class="ai-step-icon">${s.icon}</span>
              <div class="ai-step-content">
                <div class="ai-step-name">${s.label}</div>
                <div class="ai-step-result" id="ai-step-result-${i}"></div>
              </div>
              <span id="ai-step-check-${i}" style="font-size:1rem;opacity:0;transition:opacity 0.3s;">✅</span>
            </div>
          `).join('')}
        </div>
        <div id="ai-results-panel" style="display:none;" class="ai-results"></div>
        <div id="ai-summary" style="display:none;padding:var(--space-lg);border-top:1px solid var(--border-subtle);background:rgba(99,102,241,0.04);"></div>
      </div>

      <div id="step2-actions" style="display:none;margin-top:var(--space-lg);display:flex;justify-content:space-between;">
        <button class="btn btn-secondary" onclick="goBack1()" id="back-step2-btn">← Back</button>
        <button class="btn btn-primary btn-lg" onclick="goToStep3()" id="next-step2-btn">Continue to Location →</button>
      </div>
    </div>
  `;

  window.goBack1 = () => { state.step = 1; render(container, navigate); };

  // Run AI analysis
  runAnalysis();

  async function runAnalysis() {
    const onStep = (toolName, result) => {
      const idx = AI_STEP_DEFS.findIndex(s => s.key === toolName);
      if (idx >= 0) {
        // Mark previous as done
        if (currentStep < idx) {
          for (let i = currentStep; i < idx; i++) markDone(i, '');
        }
        currentStep = idx;
        markActive(idx);
        const resultText = result?.message || '';
        const resEl = document.getElementById(`ai-step-result-${idx}`);
        if (resEl) resEl.textContent = resultText;
      }
    };

    try {
      const result = await analyzeIssueImage(state.imageFull || state.imageBase64, state.description, onStep);
      finalResult = result;
      state.aiResult = result;

      // Mark all done
      AI_STEP_DEFS.forEach((_, i) => markDone(i, ''));

      // Hide spinner
      const spinner = document.getElementById('ai-spinner');
      if (spinner) { spinner.style.display = 'none'; }

      // Show results
      showResults(result);
      analysisComplete = true;

    } catch (err) {
      const spinner = document.getElementById('ai-spinner');
      if (spinner) spinner.style.display = 'none';

      if (err.message === 'NO_API_KEY') {
        el.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔑</div><h3>API Key Missing</h3><p>Please add your Gemini API key in Settings.</p><button class="btn btn-primary" onclick="window._navigate('settings')">Go to Settings</button></div>`;
      } else {
        toast.error('AI analysis failed: ' + err.message);
        // Still allow manual submission
        showManualFallback();
      }
    }
  }

  function markActive(i) {
    document.getElementById(`ai-step-${i}`)?.classList.add('active');
    document.getElementById(`ai-step-${i}`)?.classList.remove('done');
  }

  function markDone(i, msg) {
    const el = document.getElementById(`ai-step-${i}`);
    if (el) { el.classList.remove('active'); el.classList.add('done'); }
    const check = document.getElementById(`ai-step-check-${i}`);
    if (check) check.style.opacity = '1';
    if (msg) { const r = document.getElementById(`ai-step-result-${i}`); if (r) r.textContent = msg; }
  }

  function showResults(result) {
    const ext = result.extracted || {};
    const panel = document.getElementById('ai-results-panel');
    const summary = document.getElementById('ai-summary');
    const actions = document.getElementById('step2-actions');

    if (panel) {
      panel.style.display = 'grid';
      panel.innerHTML = `
        <div class="ai-result-item">
          <span class="ai-result-label">Issue Type</span>
          <span class="ai-result-value">${ext.imageAnalysis?.issue_type || ext.report?.report_title || 'Civic Issue'}</span>
        </div>
        <div class="ai-result-item">
          <span class="ai-result-label">Category</span>
          <span class="ai-result-value">${CATEGORIES[ext.category?.category]?.icon || '📋'} ${CATEGORIES[ext.category?.category]?.label || ext.category?.category || '—'}</span>
        </div>
        <div class="ai-result-item">
          <span class="ai-result-label">Severity</span>
          <span class="ai-result-value badge badge-${ext.severity?.severity || 'medium'}">${SEVERITY_LEVELS[ext.severity?.severity]?.icon || '🟡'} ${ext.severity?.severity || 'medium'}</span>
        </div>
        <div class="ai-result-item">
          <span class="ai-result-label">Department</span>
          <span class="ai-result-value" style="font-size:0.85rem;">${ext.category?.department || '—'}</span>
        </div>
        <div class="ai-result-item">
          <span class="ai-result-label">Impact Score</span>
          <span class="ai-result-value" style="color:var(--accent-primary);">${ext.impact?.impact_score || '—'}/10</span>
        </div>
        <div class="ai-result-item">
          <span class="ai-result-label">Affected</span>
          <span class="ai-result-value" style="font-size:0.85rem;">${ext.severity?.affected_count || '—'}</span>
        </div>
      `;
    }

    if (summary) {
      summary.style.display = 'block';
      summary.innerHTML = `
        <div style="display:flex;align-items:flex-start;gap:var(--space-md);">
          <span style="font-size:1.5rem;flex-shrink:0;">🤖</span>
          <div>
            <div style="font-weight:700;color:var(--accent-primary);font-size:0.85rem;margin-bottom:4px;">NagrikSeva AI Summary</div>
            <p style="font-size:0.9rem;line-height:1.6;margin:0;">${result.text || 'Analysis complete. Please review the details above.'}</p>
            ${result.toolCount ? `<div style="font-size:0.75rem;color:var(--text-muted);margin-top:8px;">🔧 ${result.toolCount} AI tools executed autonomously</div>` : ''}
          </div>
        </div>
      `;
    }

    if (actions) actions.style.display = 'flex';

    window.goToStep3 = () => {
      state.step = 3;
      render(container, navigate);
    };
  }

  function showManualFallback() {
    const actions = document.getElementById('step2-actions');
    if (actions) actions.style.display = 'flex';
    window.goToStep3 = () => { state.step = 3; render(container, navigate); };
  }
}

// ── Step 3: Location ──────────────────────────────────────────────────

function renderStep3(el, container, navigate) {
  el.innerHTML = `
    <div class="animate-fadeIn">
      <div class="card" style="margin-bottom:var(--space-lg);">
        <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-md);">📍 Where is this issue?</h3>

        <div style="display:flex;gap:var(--space-sm);margin-bottom:var(--space-md);flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="detect-location-btn" onclick="detectLocation()">
            📡 Auto-detect GPS Location
          </button>
        </div>

        <div id="location-display" style="margin-bottom:var(--space-md);${state.location ? '' : 'display:none;'}">
          <div style="padding:var(--space-md);background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:var(--radius-md);">
            <div style="font-weight:700;color:#22c55e;margin-bottom:4px;">✅ Location Detected</div>
            <div style="font-size:0.875rem;color:var(--text-secondary);" id="location-text">
              ${state.location ? `📍 ${state.location.address}<br/><span style="font-family:var(--font-mono);font-size:0.75rem;opacity:0.7;">${state.location.lat.toFixed(6)}, ${state.location.lng.toFixed(6)}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="manual-addr">Manual Address (or adjust above)</label>
          <input class="form-input" id="manual-addr" type="text" 
            placeholder="e.g. 15, 4th Cross, Koramangala, Bengaluru"
            value="${state.location?.address || ''}" />
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;margin-top:var(--space-lg);">
        <button class="btn btn-secondary" onclick="window._goBack2()" id="back-step3-btn">← Back</button>
        <button class="btn btn-primary btn-lg" onclick="window._goToStep4()" id="next-step3-btn">Review & Submit →</button>
      </div>
    </div>
  `;

  window._goBack2 = () => { state.step = 2; render(container, navigate); };
  window._goToStep4 = () => {
    const addr = document.getElementById('manual-addr')?.value;
    if (!state.location && addr) {
      state.location = { lat: 12.9716, lng: 77.5946, address: addr };
    } else if (state.location && addr) {
      state.location.address = addr;
    } else if (!state.location) {
      state.location = { lat: 12.9716 + (Math.random()-0.5)*0.05, lng: 77.5946 + (Math.random()-0.5)*0.05, address: 'Bengaluru, Karnataka' };
    }
    state.step = 4;
    render(container, navigate);
  };

  window.detectLocation = async () => {
    const btn = document.getElementById('detect-location-btn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Detecting...'; }
    try {
      const pos = await getCurrentPosition();
      const addr = coordsToAddress(pos.lat, pos.lng);
      state.location = { ...pos, address: addr };
      const display = document.getElementById('location-display');
      const text = document.getElementById('location-text');
      const addrInput = document.getElementById('manual-addr');
      if (display) display.style.display = 'block';
      if (text) text.innerHTML = `📍 ${addr}<br/><span style="font-family:var(--font-mono);font-size:0.75rem;opacity:0.7;">${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}</span>`;
      if (addrInput) addrInput.value = addr;
      toast.success('Location detected successfully!');
    } catch (e) {
      toast.warning('Could not detect location. Please enter address manually.', 'GPS Unavailable');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '📡 Auto-detect GPS Location'; }
    }
  };
}

// ── Step 4: Review & Submit ───────────────────────────────────────────

function renderStep4(el, container, navigate) {
  const ext = state.aiResult?.extracted || {};
  const cat = ext.category?.category || 'other';
  const sev = ext.severity?.severity || 'medium';
  const title = ext.report?.report_title || ext.imageAnalysis?.issue_type || 'Civic Issue';
  const desc  = ext.report?.formal_description || ext.imageAnalysis?.description || state.description;
  const dept  = ext.category?.department || CATEGORIES[cat]?.dept || '—';

  el.innerHTML = `
    <div class="animate-fadeIn">
      <h3 style="font-family:var(--font-heading);margin-bottom:var(--space-lg);">✅ Review Your Report</h3>

      <div class="card" style="margin-bottom:var(--space-lg);">
        ${state.imageBase64 ? `<img src="data:image/jpeg;base64,${state.imageBase64}" alt="Issue photo" style="width:100%;max-height:200px;object-fit:cover;border-radius:var(--radius-md);margin-bottom:var(--space-md);" />` : ''}

        <div style="display:flex;flex-wrap:wrap;gap:var(--space-sm);margin-bottom:var(--space-md);">
          <span class="badge badge-${cat}">${CATEGORIES[cat]?.icon} ${CATEGORIES[cat]?.label}</span>
          <span class="badge badge-${sev}">${SEVERITY_LEVELS[sev]?.icon} ${SEVERITY_LEVELS[sev]?.label}</span>
        </div>

        <div class="form-group" style="margin-bottom:var(--space-md);">
          <label class="form-label" for="review-title">Issue Title</label>
          <input class="form-input" id="review-title" value="${title}" />
        </div>
        <div class="form-group" style="margin-bottom:var(--space-md);">
          <label class="form-label" for="review-desc">Description</label>
          <textarea class="form-textarea" id="review-desc" rows="4">${desc}</textarea>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md);">
          <div class="form-group">
            <label class="form-label" for="review-cat">Category</label>
            <select class="form-select" id="review-cat">
              ${Object.entries(CATEGORIES).map(([k,v]) => `<option value="${k}" ${k===cat?'selected':''}>${v.icon} ${v.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="review-sev">Severity</label>
            <select class="form-select" id="review-sev">
              ${Object.entries(SEVERITY_LEVELS).map(([k,v]) => `<option value="${k}" ${k===sev?'selected':''}>${v.icon} ${v.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group" style="margin-top:var(--space-md);">
          <label class="form-label">📍 Location</label>
          <div style="padding:var(--space-sm) var(--space-md);background:var(--bg-input);border:1px solid var(--border-subtle);border-radius:var(--radius-md);font-size:0.875rem;color:var(--text-secondary);">
            ${state.location?.address || 'Bengaluru, Karnataka'}
          </div>
        </div>
        <div style="margin-top:var(--space-md);padding:var(--space-md);background:rgba(99,102,241,0.06);border:1px solid var(--border-color);border-radius:var(--radius-md);">
          <div style="font-size:0.75rem;color:var(--accent-primary);font-weight:700;margin-bottom:4px;">🏢 Department</div>
          <div style="font-size:0.875rem;">${dept}</div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;margin-top:var(--space-lg);">
        <button class="btn btn-secondary" onclick="window._goBack3()" id="back-step4-btn">← Back</button>
        <button class="btn btn-primary btn-lg" id="submit-btn" onclick="window._submitIssue()">
          🚀 Submit Report
        </button>
      </div>
    </div>
  `;

  window._goBack3 = () => { state.step = 3; render(container, navigate); };

  window._submitIssue = async () => {
    const btn = document.getElementById('submit-btn');
    if (btn) { btn.disabled = true; btn.innerHTML = '⏳ Submitting...'; }

    try {
      const title = document.getElementById('review-title')?.value || 'Civic Issue';
      const desc  = document.getElementById('review-desc')?.value  || state.description;
      const cat   = document.getElementById('review-cat')?.value   || 'other';
      const sev   = document.getElementById('review-sev')?.value   || 'medium';
      const ext   = state.aiResult?.extracted || {};

      const issue = addIssue({
        title,
        description: desc,
        category: cat,
        severity: sev,
        location: state.location || { lat: 12.9716, lng: 77.5946, address: 'Bengaluru, Karnataka' },
        imageData: state.imageThumb || null,
        imageEmoji: CATEGORIES[cat]?.icon || '📋',
        aiAnalysis: {
          issueType:      ext.imageAnalysis?.issue_type || title,
          description:    ext.imageAnalysis?.description || desc,
          department:     ext.category?.department || CATEGORIES[cat]?.dept,
          impactScore:    ext.impact?.impact_score || null,
          resolutionSteps: ext.resolution?.steps || [],
          estimatedCost:  ext.resolution?.cost_estimate || '—',
        },
      });

      // Success screen
      launchConfetti();
      el.innerHTML = `
        <div class="animate-bounce" style="text-align:center;padding:var(--space-3xl) 0;">
          <div style="font-size:5rem;margin-bottom:var(--space-lg);">🎉</div>
          <h2 style="font-family:var(--font-heading);font-weight:800;margin-bottom:var(--space-md);">Issue Reported!</h2>
          <p style="color:var(--text-secondary);margin-bottom:var(--space-sm);">Your report has been submitted successfully.</p>
          <div style="font-family:var(--font-mono);color:var(--accent-primary);font-size:0.9rem;margin-bottom:var(--space-xl);">Issue ID: ${issue.id}</div>
          <div style="padding:var(--space-md);background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:var(--radius-lg);max-width:320px;margin:0 auto var(--space-xl);">
            <div style="color:#22c55e;font-weight:700;margin-bottom:4px;">+10 Points Earned! 🌟</div>
            <div style="font-size:0.875rem;color:var(--text-secondary);">Thank you for being a civic guardian.</div>
          </div>
          <div style="display:flex;gap:var(--space-md);justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="window._navigate('detail', '${issue.id}')" id="view-issue-btn">View Issue →</button>
            <button class="btn btn-secondary" onclick="window._navigate('map')" id="view-map-btn">🗺️ See on Map</button>
            <button class="btn btn-secondary" onclick="window._navigate('report')" id="report-another-btn">📸 Report Another</button>
          </div>
        </div>
      `;

    } catch (e) {
      toast.error('Failed to submit report: ' + e.message);
      if (btn) { btn.disabled = false; btn.innerHTML = '🚀 Submit Report'; }
    }
  };
}
