// ===================================================
// NagrikSeva AI — Helpers & Utilities
// ===================================================

/** Generate a unique ID */
export function generateId() {
  return 'NS-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

/** Format a timestamp to human-readable */
export function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(ts) {
  return `${formatDate(ts)}, ${formatTime(ts)}`;
}

/** Relative time (e.g. "2 hours ago") */
export function timeAgo(ts) {
  const diff = Date.now() - ts;
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);

  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30)  return `${days}d ago`;
  return formatDate(ts);
}

/** Truncate text */
export function truncate(str, n = 100) {
  if (!str) return '';
  return str.length > n ? str.slice(0, n) + '…' : str;
}

/** Capitalize first letter */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Distance between two lat/lng in km */
export function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLng = deg2rad(lng2 - lng1);
  const a = Math.sin(dLat/2)**2 + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function deg2rad(d) { return d * (Math.PI / 180); }

/** Convert image file to base64 (resized to max 800px) */
export function imageToBase64(file, maxPx = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        if (w > maxPx || h > maxPx) {
          if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
          else       { w = Math.round(w * maxPx / h); h = maxPx; }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        // Full base64 (for API)
        const full = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
        // Thumbnail (for storage — smaller)
        const thumbCanvas = document.createElement('canvas');
        const ts = 200;
        thumbCanvas.width = ts; thumbCanvas.height = ts;
        const ratio = Math.min(ts/w, ts/h);
        const tw = w * ratio, th = h * ratio;
        const ox = (ts - tw) / 2, oy = (ts - th) / 2;
        thumbCanvas.getContext('2d').drawImage(img, 0, 0, w, h, ox, oy, tw, th);
        const thumb = thumbCanvas.toDataURL('image/jpeg', 0.6);
        resolve({ full, thumb, width: w, height: h });
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Debounce */
export function debounce(fn, delay = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}

/** Add ripple effect to a button */
export function addRipple(btn) {
  btn.addEventListener('click', (e) => {
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const x = e.clientX - rect.left - size/2;
    const y = e.clientY - rect.top - size/2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    Object.assign(ripple.style, { width: size+'px', height: size+'px', left: x+'px', top: y+'px' });
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
}

/** Animate a number counter */
export function animateCount(el, from, to, duration = 1000, suffix = '') {
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + (to - from) * ease) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

/** Scroll smoothly to element */
export function scrollTo(el) {
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Show element with animation */
export function fadeIn(el, delay = 0) {
  el.style.opacity = '0';
  el.style.transform = 'translateY(12px)';
  setTimeout(() => {
    el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }, delay);
}

/** Confetti */
export function launchConfetti() {
  for (let i = 0; i < 60; i++) {
    const el = document.createElement('div');
    const colors = ['#6366f1','#8b5cf6','#a855f7','#22c55e','#f97316','#eab308'];
    Object.assign(el.style, {
      position: 'fixed',
      top: '-20px',
      left: Math.random() * 100 + 'vw',
      width: Math.random() * 10 + 6 + 'px',
      height: Math.random() * 10 + 6 + 'px',
      background: colors[Math.floor(Math.random() * colors.length)],
      borderRadius: Math.random() > 0.5 ? '50%' : '2px',
      animation: `confettiDrop ${Math.random() * 2 + 1.5}s ease forwards`,
      animationDelay: Math.random() * 0.5 + 's',
      zIndex: 9999,
      pointerEvents: 'none',
    });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}
