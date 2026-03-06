// Shield Scan - Dark cybersecurity theme
export const Colors = {
  // Backgrounds
  backgroundDark: '#0A0F1C',
  backgroundCard: '#111827',
  backgroundElevated: '#1F2937',
  backgroundInput: '#0D1325',

  // Brand
  primary: '#3B82F6',       // Blue
  primaryDark: '#2563EB',
  accent: '#10B981',        // Green (secure)
  warning: '#F59E0B',       // Amber
  danger: '#EF4444',        // Red (critical)
  info: '#06B6D4',          // Cyan

  // Security score colors
  scoreA: '#10B981',
  scoreB: '#3B82F6',
  scoreC: '#F59E0B',
  scoreD: '#F97316',
  scoreF: '#EF4444',

  // Text
  textPrimary: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textMuted: '#9CA3AF',
  textDisabled: '#4B5563',

  // Borders
  border: '#1F2937',
  borderLight: '#374151',
  borderFocus: '#3B82F6',

  // Status
  statusActive: '#10B981',
  statusInactive: '#6B7280',
  statusPending: '#F59E0B',
  statusCritical: '#EF4444',
  statusHigh: '#F97316',
  statusMedium: '#F59E0B',
  statusLow: '#3B82F6',
  statusInfo: '#06B6D4',
};

export const Fonts = {
  heading: 'Inter_700Bold',
  body: 'Inter_400Regular',
  mono: 'JetBrainsMono_400Regular',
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
    case 'critical': return Colors.statusCritical;
    case 'high': return Colors.statusHigh;
    case 'medium': return Colors.statusMedium;
    case 'low': return Colors.statusLow;
    case 'info': return Colors.statusInfo;
    default: return Colors.textMuted;
  }
}
