// Shield Scan - Premium Dark Tech
// Clean, minimal, high contrast. NOT chunky cyberpunk.
// Matched from actual rendered web app screenshots.

export const Colors = {
  // Backgrounds
  background: '#000000',
  card: '#000000',
  input: '#000000',
  elevated: '#0a0a0a',

  // Primary - Cyan-green mint (from rendered web app)
  primary: '#2EEDB2',
  primaryForeground: '#000000',

  // Text
  foreground: '#FFFFFF',
  secondary: '#999999',
  muted: '#888888',
  placeholder: '#555555',
  dim: '#404040',

  // Borders
  border: '#333333',

  // Destructive
  destructive: '#ff003c',

  // Severity
  severityCritical: '#ff003c',
  severityHigh: '#ff0080',
  severityMedium: '#ccff00',
  severityLow: '#2EEDB2',
  severityInfo: '#555555',

  severityCriticalBg: 'rgba(255, 0, 60, 0.10)',
  severityHighBg: 'rgba(255, 0, 128, 0.10)',
  severityMediumBg: 'rgba(204, 255, 0, 0.10)',
  severityLowBg: 'rgba(46, 237, 178, 0.10)',
  severityInfoBg: 'rgba(85, 85, 85, 0.08)',

  // Accents
  blue: '#3399ff',
  orange: '#ff8800',
  purple: '#aa55ff',
  pink: '#ff0080',
  yellow: '#ccff00',
};

export const R = 8; // border radius - matches web's rendered ~8-10px

export function getScoreColor(score: number): string {
  if (score >= 80) return Colors.primary;
  if (score >= 50) return Colors.yellow;
  return Colors.destructive;
}

export function getScoreGrade(score: number): string {
  if (score >= 90) return 'A';
  if (score >= 75) return 'B';
  if (score >= 60) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

export function getSeverityColor(severity: string): string {
  switch (severity.toLowerCase()) {
    case 'critical': return Colors.severityCritical;
    case 'high': return Colors.severityHigh;
    case 'medium': return Colors.severityMedium;
    case 'low': return Colors.severityLow;
    case 'info': return Colors.severityInfo;
    default: return Colors.muted;
  }
}

export function getSeverityBg(severity: string): string {
  switch (severity.toLowerCase()) {
    case 'critical': return Colors.severityCriticalBg;
    case 'high': return Colors.severityHighBg;
    case 'medium': return Colors.severityMediumBg;
    case 'low': return Colors.severityLowBg;
    case 'info': return Colors.severityInfoBg;
    default: return 'rgba(85, 85, 85, 0.08)';
  }
}

export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'completed': case 'success': case 'active': case 'resolved': return Colors.primary;
    case 'running': case 'in_progress': case 'pending': return Colors.yellow;
    case 'failed': case 'error': return Colors.destructive;
    default: return Colors.muted;
  }
}

export function formatDate(dateStr: string): string {
  try { return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return dateStr; }
}

export function formatRelativeTime(dateStr: string): string {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  } catch { return dateStr; }
}
