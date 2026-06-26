// ===================================================
// NagrikSeva AI — Issue Map View (Leaflet.js)
// ===================================================

import { getIssues, filterIssues } from '../store/store.js';
import { CATEGORIES, SEVERITY_LEVELS, STATUSES, DEMO_CITY } from '../utils/constants.js';
import { timeAgo } from '../utils/helpers.js';
import { getCurrentPosition } from '../utils/geolocation.js';

let mapInstance = null;
let markerCluster = null;
let activeFilters = { category: 'all', severity: 'all', status: 'all' };

export function renderIssueMap(container, navigate) {
  // Check if we came from home with a category filter
  if (window._mapInitCategory) {
    activeFilters.category = window._mapInitCategory;
    window._mapInitCategory = null;
  }

  container.innerHTML = `
    <div class="map-view">
      <!-- Main Map -->
      <div id="map-container"></div>

      <!-- Controls overlay -->
      <div class="map-controls" id="map-controls">
        <button class="map-control-btn" onclick="mapLocateMe()" id="locate-me-btn" title="My Location">
          📍 My Location
        </button>
        <button class="map-control-btn" onclick="mapFitAll()" id="fit-all-btn" title="Fit All">
          🗺️ Fit All
        </button>
      </div>

      <!-- Sidebar -->
      <aside class="map-sidebar">
        <div class="map-sidebar-header">
          <div class="map-sidebar-title">🔍 Filter Issues</div>

          <!-- Category filter -->
          <div class="map-filter-group">
            <div class="map-filter-label">Category</div>
            <div class="filter-chips" id="cat-filters">
              <button class="filter-chip ${activeFilters.category==='all'?'active':''}" 
                style="--chip-color:#8b8fa3;" 
                onclick="setFilter('category','all')" id="fcat-all">All</button>
              ${Object.entries(CATEGORIES).map(([k,v]) => `
                <button class="filter-chip ${activeFilters.category===k?'active':''}" 
                  style="--chip-color:${v.color};" 
                  onclick="setFilter('category','${k}')" 
                  id="fcat-${k}">${v.icon} ${v.label.split(' ')[0]}</button>
              `).join('')}
            </div>
          </div>

          <!-- Severity filter -->
          <div class="map-filter-group">
            <div class="map-filter-label">Severity</div>
            <div class="filter-chips" id="sev-filters">
              <button class="filter-chip ${activeFilters.severity==='all'?'active':''}" onclick="setFilter('severity','all')" id="fsev-all">All</button>
              ${Object.entries(SEVERITY_LEVELS).map(([k,v]) => `
                <button class="filter-chip ${activeFilters.severity===k?'active':''}" style="--chip-color:${v.color};" onclick="setFilter('severity','${k}')" id="fsev-${k}">${v.icon} ${v.label}</button>
              `).join('')}
            </div>
          </div>

          <!-- Status filter -->
          <div class="map-filter-group">
            <div class="map-filter-label">Status</div>
            <div class="filter-chips" id="status-filters">
              <button class="filter-chip ${activeFilters.status==='all'?'active':''}" onclick="setFilter('status','all')" id="fstatus-all">All</button>
              ${Object.entries(STATUSES).map(([k,v]) => `
                <button class="filter-chip ${activeFilters.status===k?'active':''}" onclick="setFilter('status','${k}')" id="fstatus-${k}">${v.icon} ${v.label}</button>
              `).join('')}
            </div>
          </div>

          <div id="issue-count" style="font-size:0.8rem;color:var(--text-muted);margin-top:6px;"></div>
        </div>

        <!-- Issue List -->
        <div class="map-issue-list" id="map-issue-list"></div>
      </aside>

      <!-- Legend -->
      <div class="map-legend" id="map-legend">
        <div class="map-legend-title">Categories</div>
        ${Object.entries(CATEGORIES).map(([k,v]) => `
          <div class="map-legend-item">
            <div class="map-legend-dot" style="background:${v.color};"></div>
            <span>${v.icon} ${v.label.split('&')[0].trim()}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Init map
  setTimeout(() => initMap(navigate), 100);

  // Global handlers
  window.setFilter = (type, value) => {
    activeFilters[type] = value;
    // Update chip styles
    document.querySelectorAll(`[id^="f${type}-"]`).forEach(el => el.classList.remove('active'));
    document.getElementById(`f${type}-${value}`)?.classList.add('active');
    refreshMarkers(navigate);
    refreshSidebar(navigate);
  };

  window.mapLocateMe = async () => {
    try {
      const pos = await getCurrentPosition();
      mapInstance?.setView([pos.lat, pos.lng], 16);
    } catch { }
  };

  window.mapFitAll = () => {
    const issues = getIssues().filter(i => i.location?.lat);
    if (issues.length === 0) return;
    const bounds = issues.map(i => [i.location.lat, i.location.lng]);
    mapInstance?.fitBounds(bounds, { padding: [40, 40] });
  };
}

function initMap(navigate) {
  if (mapInstance) { mapInstance.remove(); mapInstance = null; }

  const L = window.L;
  if (!L) { console.error('Leaflet not loaded'); return; }

  mapInstance = L.map('map-container', {
    center: [DEMO_CITY.center.lat, DEMO_CITY.center.lng],
    zoom: DEMO_CITY.zoom,
    zoomControl: true,
  });

  // Dark tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap © CARTO',
    subdomains: 'abcd',
    maxZoom: 20,
  }).addTo(mapInstance);

  markerCluster = L.markerClusterGroup({ maxClusterRadius: 60, showCoverageOnHover: false });
  mapInstance.addLayer(markerCluster);

  refreshMarkers(navigate);
  refreshSidebar(navigate);
}

function getFilteredIssues() {
  return filterIssues({
    category: activeFilters.category !== 'all' ? activeFilters.category : undefined,
    severity: activeFilters.severity !== 'all' ? activeFilters.severity : undefined,
    status:   activeFilters.status   !== 'all' ? activeFilters.status   : undefined,
  }).filter(i => i.location?.lat && i.location?.lng);
}

function refreshMarkers(navigate) {
  const L = window.L;
  if (!L || !markerCluster) return;

  markerCluster.clearLayers();
  const issues = getFilteredIssues();

  issues.forEach(issue => {
    const cat = CATEGORIES[issue.category] || CATEGORIES.other;
    const sev = SEVERITY_LEVELS[issue.severity] || SEVERITY_LEVELS.low;
    const status = STATUSES[issue.status] || STATUSES.reported;

    // Custom icon
    const iconHtml = `
      <div class="map-marker marker-${issue.category} ${issue.severity === 'critical' ? 'marker-critical' : ''}">
        <span>${cat.icon}</span>
      </div>
    `;

    const icon = L.divIcon({
      html: iconHtml,
      className: '',
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });

    const marker = L.marker([issue.location.lat, issue.location.lng], { icon });

    const popupHtml = `
      <div class="map-popup">
        <div class="map-popup-cat">${cat.label}</div>
        <div class="map-popup-title">${issue.title}</div>
        <div class="map-popup-badges">
          <span class="badge badge-${issue.severity}" style="font-size:0.65rem;padding:2px 8px;">${sev.icon} ${sev.label}</span>
          <span class="badge badge-${issue.status.replace('_','')}" style="font-size:0.65rem;padding:2px 8px;">${status.icon} ${status.label}</span>
        </div>
        <div class="map-popup-location">📍 ${issue.location.address || 'Bengaluru'}</div>
        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:8px;">⏱️ ${timeAgo(issue.reportedAt)} · ✅ ${issue.verifications?.length || 0} verified</div>
        <button class="map-popup-btn" onclick="window._navigate('detail','${issue.id}')">View Full Details →</button>
      </div>
    `;

    marker.bindPopup(popupHtml, { maxWidth: 280, className: '' });
    markerCluster.addLayer(marker);
  });

  // Update count
  const countEl = document.getElementById('issue-count');
  if (countEl) countEl.textContent = `Showing ${issues.length} issue${issues.length !== 1 ? 's' : ''}`;
}

function refreshSidebar(navigate) {
  const list = document.getElementById('map-issue-list');
  if (!list) return;

  const issues = getFilteredIssues();

  list.innerHTML = issues.length === 0 ? `
    <div class="empty-state" style="padding:var(--space-xl);">
      <div class="empty-state-icon" style="font-size:2.5rem;">🔍</div>
      <div class="empty-state-title">No issues match filters</div>
    </div>
  ` : issues.slice(0, 30).map(issue => {
    const cat = CATEGORIES[issue.category] || CATEGORIES.other;
    return `
      <div class="map-issue-item" onclick="window._navigate('detail','${issue.id}')" id="map-list-${issue.id}">
        <div class="map-issue-thumb" style="background:var(--bg-tertiary);">${issue.imageData ? `<img src="${issue.imageData}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius-md);">` : cat.icon}</div>
        <div class="map-issue-info">
          <div class="map-issue-title">${issue.title}</div>
          <div class="map-issue-meta">
            <span class="badge badge-${issue.severity}" style="font-size:0.65rem;padding:2px 6px;">${SEVERITY_LEVELS[issue.severity]?.icon} ${issue.severity}</span>
            <span style="font-size:0.75rem;color:var(--text-muted);">${timeAgo(issue.reportedAt)}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}
