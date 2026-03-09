/**
 * Shield Scan - MINT & BLACK Design System
 * Matches web app globals.css exactly
 * Acid mint on void black. Bold. Sharp. Cyberpunk.
 */

export const Colors = {
  // Primary - Acid Mint
  primary: '#00ffcc',
  primaryHover: '#00e6b8',
  primaryLight: 'rgba(0, 255, 204, 0.08)',
  primaryDark: '#00cca3',
  primaryForeground: '#050505',

  // Supporting accents
  pink: '#ff0080',
  purple: '#8b00ff',
  yellow: '#ccff00',

  // Backgrounds - Void Black
  background: '#050505',
  foreground: '#f0f0f0',
  muted: '#0e0e0e',
  mutedForeground: '#707070',

  // Surfaces
  card: '#0a0a0a',
  cardForeground: '#f0f0f0',
  popover: '#0c0c0c',

  // Borders
  border: '#1a1a1a',
  input: '#1a1a1a',
  ring: '#00ffcc',

  // Secondary
  secondary: '#0e0e0e',
  secondaryForeground: '#f0f0f0',

  // Destructive
  destructive: '#ff003c',

  // Severity (MATCHES WEB EXACTLY)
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

  // Sidebar
  sidebar: '#080808',
  sidebarForeground: '#707070',
};

// Font families - loaded via expo-font
export const Fonts = {
  display: 'SpaceGrotesk-Regular',
  displayMedium: 'SpaceGrotesk-Medium',
  displayBold: 'SpaceGrotesk-Bold',
  mono: 'JetBrainsMono-Regular',
  monoMedium: 'JetBrainsMono-Medium',
  monoBold: 'JetBrainsMono-Bold',
};

// placeholder constant (used in legacy login import)
export const R = 0;

export function getScoreGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

export function getScoreColor(score: number): string {
  if (score >= 80) return Colors.scoreGood;
  if (score >= 50) return Colors.scoreWarning;
  return Colors.scoreDanger;
}

export function getScoreBg(score: number): string {
  if (score >= 80) return 'rgba(0, 255, 204, 0.10)';
  if (score >= 50) return 'rgba(204, 255, 0, 0.10)';
  return 'rgba(255, 0, 60, 0.10)';
}

export function getSeverityColor(severity: string): string {
  switch (severity?.toLowerCase()) {
    case 'critical': return Colors.severityCritical;
    case 'high': return Colors.severityHigh;
    case 'medium': return Colors.severityMedium;
    case 'low': return Colors.severityLow;
    default: return Colors.severityInfo;
  }
}

export function getSeverityBg(severity: string): string {
  switch (severity?.toLowerCase()) {
    case 'critical': return Colors.severityCriticalBg;
    case 'high': return Colors.severityHighBg;
    case 'medium': return Colors.severityMediumBg;
    case 'low': return Colors.severityLowBg;
    default: return Colors.severityInfoBg;
  }
}

export function getStatusColor(status: string): string {
  switch (status?.toLowerCase()) {
    case 'open': return Colors.destructive;
    case 'investigating': return Colors.yellow;
    case 'resolved': return Colors.primary;
    case 'dismissed': return Colors.mutedForeground;
    default: return Colors.mutedForeground;
  }
}

export function formatDate(date: string): string {
  if (!date) return 'N/A';
  const d = new Date(date);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatRelativeTime(date: string): string {
  if (!date) return 'N/A';
  const now = Date.now();
  const d = new Date(date).getTime();
  const diff = now - d;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
