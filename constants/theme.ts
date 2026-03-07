// Shield Scan - MINT & BLACK Design System
// Acid mint on void black. Bold. Sharp. Cyberpunk.
// Matched 1:1 from shield-scan-web globals.css

export const Colors = {
  // Backgrounds - Void Black
  background: '#050505',
  card: '#0a0a0a',
  muted: '#0e0e0e',
  popover: '#0c0c0c',
  sidebar: '#080808',
  input: '#1a1a1a',

  // Primary - Acid Mint
  primary: '#00ffcc',
  primaryHover: '#00e6b8',
  primaryLight: 'rgba(0, 255, 204, 0.08)',
  primaryDark: '#00cca3',
  primaryForeground: '#050505',

  // Supporting accents (used sparingly)
  pink: '#ff0080',
  purple: '#8b00ff',
  yellow: '#ccff00',

  // Text
  foreground: '#f0f0f0',
  mutedForeground: '#707070',
  sidebarForeground: '#707070',
  cardForeground: '#f0f0f0',

  // Borders
  border: '#1a1a1a',
  ring: '#00ffcc',

  // Destructive
  destructive: '#ff003c',

  // Severity
  severityCritical: '#ff003c',
  severityHigh: '#ff0080',
  severityMedium: '#ccff00',
  severityLow: '#00ffcc',
  severityInfo: '#555555',

  severityCriticalBg: 'rgba(255, 0, 60, 0.10)',
  severityHighBg: 'rgba(255, 0, 128, 0.10)',
  severityMediumBg: 'rgba(204, 255, 0, 0.10)',
  severityLowBg: 'rgba(0, 255, 204, 0.10)',
  severityInfoBg: 'rgba(85, 85, 85, 0.08)',

  // Score
  scoreGood: '#00ffcc',
  scoreWarning: '#ccff00',
  scoreDanger: '#ff003c',

  // Chart
  chart1: '#00ffcc',
  chart2: '#ff0080',
  chart3: '#8b00ff',
  chart4: '#ccff00',
  chart5: '#ff003c',
};

// SHARP - 0px radius everywhere, matching web
export const Radius = {
  none: 0,
};

export function getScoreColor(score: number): string {
  if (score >= 70) return Colors.scoreGood;
  if (score >= 40) return Colors.scoreWarning;
  return Colors.scoreDanger;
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
    default: return Colors.mutedForeground;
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
    case 'dismissed': return Colors.mutedForeground;
    default: return Colors.mutedForeground;
  }
}

export function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return dateStr; }
}

export function formatRelativeTime(dateStr: string): string {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  } catch { return dateStr; }
}
