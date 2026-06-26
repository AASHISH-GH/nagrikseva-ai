// ===================================================
// NagrikSeva AI — Constants
// ===================================================

export const CATEGORIES = {
  roads:       { label: 'Roads & Potholes',     icon: '🛣️',  color: '#f97316', dept: 'Public Works – Roads Division' },
  water:       { label: 'Water & Drainage',     icon: '💧',  color: '#3b82f6', dept: 'Municipal Water Supply Dept.' },
  sanitation:  { label: 'Sanitation & Waste',   icon: '🗑️',  color: '#22c55e', dept: 'Solid Waste Management Dept.' },
  electrical:  { label: 'Electrical & Lights',  icon: '⚡',  color: '#eab308', dept: 'Electricity Distribution Board' },
  safety:      { label: 'Public Safety',         icon: '🚧',  color: '#ef4444', dept: 'Public Safety & Police Dept.' },
  other:       { label: 'Other / General',       icon: '📋',  color: '#8b5cf6', dept: 'Municipal Corporation – General' },
};

export const SEVERITY_LEVELS = {
  critical: { label: 'Critical', color: '#ef4444', icon: '🔴', score: 4 },
  high:     { label: 'High',     color: '#f97316', icon: '🟠', score: 3 },
  medium:   { label: 'Medium',   color: '#eab308', icon: '🟡', score: 2 },
  low:      { label: 'Low',      color: '#22c55e', icon: '🟢', score: 1 },
};

export const STATUSES = {
  reported:    { label: 'Reported',     color: '#f97316', icon: '📍', step: 0 },
  verified:    { label: 'Verified',     color: '#3b82f6', icon: '✅', step: 1 },
  in_progress: { label: 'In Progress',  color: '#eab308', icon: '🔧', step: 2 },
  resolved:    { label: 'Resolved',     color: '#22c55e', icon: '🎉', step: 3 },
};

export const POINTS = {
  report: 10,
  verify: 5,
  resolved_bonus: 20,
};

export const BADGES = {
  first_report:    { label: 'First Report',       icon: '🌟', desc: 'Submitted your first issue' },
  ten_reports:     { label: '10 Reports',          icon: '🏅', desc: 'Reported 10 issues' },
  fifty_reports:   { label: 'Super Reporter',      icon: '🥇', desc: 'Reported 50 issues' },
  guardian:        { label: 'Community Guardian',  icon: '🛡️', desc: 'Verified 20+ issues' },
  watchdog:        { label: 'Watchdog',            icon: '👁️', desc: 'Active for 30+ days' },
  resolver:        { label: 'Problem Solver',      icon: '🔧', desc: 'Got 5 issues resolved' },
  early_adopter:   { label: 'Early Adopter',       icon: '🚀', desc: 'One of the first 100 users' },
};

export const QUICK_QUESTIONS = [
  'How urgent is this issue?',
  'Which department handles this?',
  'Draft a complaint letter',
  'Estimated repair cost?',
  'What can I do to help?',
];

export const GEMINI_MODEL = 'gemini-2.5-flash';

export const DEMO_CITY = {
  name: 'Bengaluru',
  center: { lat: 12.9716, lng: 77.5946 },
  zoom: 13,
};
