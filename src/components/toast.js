// ===================================================
// NagrikSeva AI — Toast Notifications
// ===================================================

export function showToast(message, type = 'info', title = '', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const titles = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type} animate-fadeIn`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <div class="toast-content">
      <div class="toast-title">${title || titles[type]}</div>
      ${message ? `<div class="toast-message">${message}</div>` : ''}
    </div>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1rem;padding:4px;margin-left:8px;">✕</button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('dismissing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

export const toast = {
  success: (msg, title) => showToast(msg, 'success', title),
  error:   (msg, title) => showToast(msg, 'error',   title),
  warning: (msg, title) => showToast(msg, 'warning',  title),
  info:    (msg, title) => showToast(msg, 'info',    title),
};
