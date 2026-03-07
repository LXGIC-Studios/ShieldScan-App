// Shield Scan - Y2K ACID CYBERPUNK Theme
// Dark, bold, neon-drenched hacker aesthetic

export const Colors = {
  // Backgrounds
  backgroundDark: '#0A0F1C',
  backgroundCard: '#0D1229',
  backgroundElevated: '#131A2E',
  backgroundInput: '#080C18',

  // Neon Accents
  electricBlue: '#00D4FF',
  acidGreen: '#00FF66',
  hotPink: '#FF0066',
  warningAmber: '#FFB800',

  // Brand - electric blue primary
  primary: '#00D4FF',
  primaryDark: '#00A3CC',
  accent: '#00FF66',
  warning: '#FFB800',
  danger: '#FF0044',
  info: '#00D4FF',

  // Severity
  severityCritical: '#FF0044',
  severityHigh: '#FF6600',
  severityMedium: '#FFB800',
  severityLow: '#00D4FF',
  severityInfo: '#666666',

  // Security score colors
  scoreA: '#00FF66',
  scoreB: '#00D4FF',
  scoreC: '#FFB800',
  scoreD: '#FF6600',
  scoreF: '#FF0044',

  // Text
  textPrimary: '#F0F4FF',
  textSecondary: '#B8C4E0',
  textMuted: '#6B7A9E',
  textDisabled: '#3A4563',

  // Borders
  border: '#1A2240',
  borderLight: '#243052',
  borderFocus: '#00D4FF',
  borderGlow: '#00D4FF40',

  // Status
  statusActive: '#00FF66',
  statusInactive: '#3A4563',
  statusPending: '#FFB800',
  statusCritical: '#FF0044',
  statusHigh: '#FF6600',
  statusMedium: '#FFB800',
  statusLow: '#00D4FF',
  statusInfo: '#666666',

  // Glow overlays
  glowBlue: '#00D4FF20',
  glowGreen: '#00FF6620',
  glowPink: '#FF006620',
  glowAmber: '#FFB80020',
};

export function getScoreColor(score: number): string {
  if (score >= 90) return Colors.scoreA;
  if (score >= 75) return Colors.scoreB;
  if (score >= 60) return Colors.scoreC;
  if (score >= 40) return Colors.scoreD;
  return Colors.scoreF;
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
    default: return Colors.textMuted;
  }
}

export function getSeverityLabel(severity: string): string {
  return severity.toUpperCase();
}

export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'new': return Colors.electricBlue;
    case 'acknowledged': return Colors.warningAmber;
    case 'resolved': return Colors.acidGreen;
    case 'dismissed': return Colors.textMuted;
    case 'completed': return Colors.acidGreen;
    case 'running': return Colors.electricBlue;
    case 'pending': return Colors.warningAmber;
    case 'failed': return Colors.danger;
    default: return Colors.textMuted;
  }
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeTime(dateStr: string): string {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60000);
  if (Math.abs(diffMins) < 60) return `${Math.abs(diffMins)}m ${diffMs > 0 ? 'from now' : 'ago'}`;
  const diffHours = Math.round(diffMins / 60);
  if (Math.abs(diffHours) < 24) return `${Math.abs(diffHours)}h ${diffMs > 0 ? 'from now' : 'ago'}`;
  const diffDays = Math.round(diffHours / 24);
  return `${Math.abs(diffDays)}d ${diffMs > 0 ? 'from now' : 'ago'}`;
}
