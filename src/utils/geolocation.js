// ===================================================
// NagrikSeva AI — Geolocation Wrapper
// ===================================================

/** Get current position as { lat, lng } */
export function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0, ...options }
    );
  });
}

/** Watch position */
export function watchPosition(callback, errorCallback) {
  if (!navigator.geolocation) { errorCallback(new Error('Geolocation not supported')); return null; }
  return navigator.geolocation.watchPosition(
    (pos) => callback({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
    errorCallback,
    { enableHighAccuracy: true }
  );
}

export function clearWatch(id) {
  if (id) navigator.geolocation.clearWatch(id);
}

/** Generate a dummy address from coordinates (Bengaluru area) */
export function coordsToAddress(lat, lng) {
  // Real reverse geocoding would use Nominatim or Google Maps API.
  // For demo, return a contextual description.
  const areas = [
    'MG Road', 'Koramangala', 'Indiranagar', 'Whitefield', 'HSR Layout',
    'JP Nagar', 'Jayanagar', 'Rajajinagar', 'Malleshwaram', 'BTM Layout',
    'Yelahanka', 'Electronic City', 'Banashankari', 'Vijayanagar', 'Hebbal'
  ];
  const area = areas[Math.abs(Math.round(lat * lng * 100)) % areas.length];
  return `Near ${area}, Bengaluru, Karnataka`;
}
