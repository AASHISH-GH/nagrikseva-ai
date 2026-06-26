// ===================================================
// NagrikSeva AI — State Management (localStorage)
// ===================================================

import { SEED_ISSUES, SEED_USERS } from './seedData.js';
import { generateId, haversine } from '../utils/helpers.js';
import { POINTS, BADGES } from '../utils/constants.js';

const KEYS = {
  issues:    'nagrikseva_issues',
  users:     'nagrikseva_users',
  currentUser: 'nagrikseva_current_user',
  settings:  'nagrikseva_settings',
  seeded:    'nagrikseva_seeded',
};

// ── Init ─────────────────────────────────────────────

function init() {
  if (!localStorage.getItem(KEYS.seeded)) {
    localStorage.setItem(KEYS.issues, JSON.stringify(SEED_ISSUES));
    localStorage.setItem(KEYS.users, JSON.stringify(SEED_USERS));
    localStorage.setItem(KEYS.seeded, '1');
  }
  // Ensure current user exists
  if (!localStorage.getItem(KEYS.currentUser)) {
    const me = {
      id: 'me-' + generateId(),
      name: 'You (Demo User)',
      emoji: '🧑',
      points: 0,
      badges: [],
      city: 'Bengaluru',
      joinedAt: Date.now(),
    };
    localStorage.setItem(KEYS.currentUser, JSON.stringify(me));
    // Add to users array
    const users = getUsers();
    users.push(me);
    localStorage.setItem(KEYS.users, JSON.stringify(users));
  }
}

// ── Issues ────────────────────────────────────────────

export function getIssues() {
  return JSON.parse(localStorage.getItem(KEYS.issues) || '[]');
}

export function getIssue(id) {
  return getIssues().find(i => i.id === id) || null;
}

export function saveIssue(issue) {
  const issues = getIssues();
  const idx = issues.findIndex(i => i.id === issue.id);
  if (idx >= 0) issues[idx] = issue;
  else issues.unshift(issue);
  localStorage.setItem(KEYS.issues, JSON.stringify(issues));
  return issue;
}

export function addIssue(data) {
  const me = getCurrentUser();
  const issue = {
    id: generateId(),
    reportedBy: me.id,
    reportedAt: Date.now(),
    verifications: [],
    statusHistory: [{ status: 'reported', timestamp: Date.now(), note: 'Issue reported by citizen' }],
    status: 'reported',
    ...data,
  };
  saveIssue(issue);
  // Award points
  awardPoints(me.id, POINTS.report, 'report');
  return issue;
}

export function verifyIssue(issueId) {
  const me = getCurrentUser();
  const issue = getIssue(issueId);
  if (!issue) return null;
  if (issue.verifications.some(v => v.userId === me.id)) return issue; // already verified
  issue.verifications.push({ userId: me.id, timestamp: Date.now() });
  // Auto-promote to verified if 3+ verifications
  if (issue.verifications.length >= 3 && issue.status === 'reported') {
    issue.status = 'verified';
    issue.statusHistory.push({ status: 'verified', timestamp: Date.now(), note: 'Verified by community members' });
  }
  saveIssue(issue);
  awardPoints(me.id, POINTS.verify, 'verify');
  return issue;
}

export function updateIssueStatus(issueId, status, note = '') {
  const issue = getIssue(issueId);
  if (!issue) return null;
  issue.status = status;
  issue.statusHistory.push({ status, timestamp: Date.now(), note });
  if (status === 'resolved') {
    awardPoints(issue.reportedBy, POINTS.resolved_bonus, 'resolved');
  }
  saveIssue(issue);
  return issue;
}

export function filterIssues({ category, severity, status, search } = {}) {
  let issues = getIssues();
  if (category && category !== 'all') issues = issues.filter(i => i.category === category);
  if (severity && severity !== 'all') issues = issues.filter(i => i.severity === severity);
  if (status  && status  !== 'all') issues = issues.filter(i => i.status === status);
  if (search) {
    const q = search.toLowerCase();
    issues = issues.filter(i =>
      i.title?.toLowerCase().includes(q) ||
      i.description?.toLowerCase().includes(q) ||
      i.location?.address?.toLowerCase().includes(q)
    );
  }
  return issues;
}

export function getNearbyIssues(lat, lng, radiusKm = 2) {
  return getIssues().filter(i => {
    if (!i.location?.lat) return false;
    return haversine(lat, lng, i.location.lat, i.location.lng) <= radiusKm;
  });
}

// ── Users ─────────────────────────────────────────────

export function getUsers() {
  return JSON.parse(localStorage.getItem(KEYS.users) || '[]');
}

export function getUser(id) {
  return getUsers().find(u => u.id === id) || null;
}

export function getCurrentUser() {
  return JSON.parse(localStorage.getItem(KEYS.currentUser) || 'null');
}

export function updateCurrentUser(updates) {
  const me = getCurrentUser();
  const updated = { ...me, ...updates };
  localStorage.setItem(KEYS.currentUser, JSON.stringify(updated));
  // Also update in users array
  const users = getUsers();
  const idx = users.findIndex(u => u.id === me.id);
  if (idx >= 0) { users[idx] = updated; localStorage.setItem(KEYS.users, JSON.stringify(users)); }
  return updated;
}

export function awardPoints(userId, pts, action) {
  const me = getCurrentUser();
  if (me && me.id === userId) {
    const updated = updateCurrentUser({ points: (me.points || 0) + pts });
    checkBadges(updated);
  } else {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx >= 0) { users[idx].points = (users[idx].points || 0) + pts; localStorage.setItem(KEYS.users, JSON.stringify(users)); }
  }
}

export function checkBadges(user) {
  const issues = getIssues().filter(i => i.reportedBy === user.id);
  const newBadges = [...(user.badges || [])];
  if (issues.length >= 1  && !newBadges.includes('first_report'))  newBadges.push('first_report');
  if (issues.length >= 10 && !newBadges.includes('ten_reports'))   newBadges.push('ten_reports');
  if (issues.length >= 50 && !newBadges.includes('fifty_reports')) newBadges.push('fifty_reports');
  if (newBadges.length !== (user.badges || []).length) {
    updateCurrentUser({ badges: newBadges });
  }
}

export function getLeaderboard() {
  const users = getUsers();
  const issues = getIssues();
  return users.map(u => ({
    ...u,
    reportCount: issues.filter(i => i.reportedBy === u.id).length,
    verifyCount: issues.filter(i => i.verifications?.some(v => v.userId === u.id)).length,
  })).sort((a, b) => b.points - a.points);
}

// ── Settings ──────────────────────────────────────────

export function getSettings() {
  return JSON.parse(localStorage.getItem(KEYS.settings) || '{}');
}

export function saveSetting(key, value) {
  const s = getSettings();
  s[key] = value;
  localStorage.setItem(KEYS.settings, JSON.stringify(s));
}

export function getApiKey() {
  return getSettings().apiKey || '';
}

export function saveApiKey(key) {
  saveSetting('apiKey', key);
}

// ── Statistics ────────────────────────────────────────

export function getStatistics() {
  const issues = getIssues();
  const total = issues.length;
  const resolved = issues.filter(i => i.status === 'resolved').length;
  const inProgress = issues.filter(i => i.status === 'in_progress').length;
  const verified = issues.filter(i => i.status === 'verified').length;
  const reported = issues.filter(i => i.status === 'reported').length;

  // Category breakdown
  const categoryBreakdown = {};
  issues.forEach(i => { categoryBreakdown[i.category] = (categoryBreakdown[i.category] || 0) + 1; });

  // Severity breakdown
  const severityBreakdown = {};
  issues.forEach(i => { severityBreakdown[i.severity] = (severityBreakdown[i.severity] || 0) + 1; });

  // Avg resolution time (days)
  const resolvedIssues = issues.filter(i => i.status === 'resolved');
  let avgResolution = 0;
  if (resolvedIssues.length > 0) {
    const totalDays = resolvedIssues.reduce((sum, i) => {
      const start = i.reportedAt;
      const end = i.statusHistory?.find(s => s.status === 'resolved')?.timestamp || Date.now();
      return sum + (end - start) / 86400000;
    }, 0);
    avgResolution = Math.round(totalDays / resolvedIssues.length);
  }

  // Monthly trend (last 6 months)
  const monthlyTrend = [];
  for (let m = 5; m >= 0; m--) {
    const d = new Date();
    d.setMonth(d.getMonth() - m);
    const month = d.toLocaleString('en-IN', { month: 'short' });
    const start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    const end   = new Date(d.getFullYear(), d.getMonth() + 1, 0).getTime();
    const count = issues.filter(i => i.reportedAt >= start && i.reportedAt <= end).length;
    monthlyTrend.push({ month, count });
  }

  const activeCitizens = getUsers().filter(u => u.points > 0).length;

  return {
    total, resolved, inProgress, verified, reported,
    resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
    avgResolution,
    categoryBreakdown,
    severityBreakdown,
    monthlyTrend,
    activeCitizens,
  };
}

export function resetData() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  init();
}

// Auto-init on import
init();
