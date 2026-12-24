export const Colors = {
  navy: '#102A56',
  teal: '#007F78',
  tealSoft: '#E4F4F1',
  tealLight: '#A8F0E2',
  background: '#F7F9FC',
  surface: '#FFFFFF',
  border: '#DDE3EE',
  /** Borders and dividers of white cards on the tab screens. */
  divider: '#DFE7F0',
  /** Darker navy used in the dashboard table. */
  ink: '#0A224A',
  textMuted: '#44474E',
  tealTint: '#E7F6F2',
  tableHeader: '#F1F5F9',
  tableBorder: 'rgba(203, 213, 225, 0.5)',
  mint: '#D4F4EC',
  mintText: '#0B5D51',
  tabInactive: '#596B83',
  handle: '#C2CACC',
  cardBorder: '#DCE8EA',
  inputBackground: '#F7F9FC',
  inputBorder: '#DCE4EC',
  text: '#102A56',
  textSecondary: '#5F7089',
  placeholder: '#8A98AC',
  error: '#D64545',
  /** Text and fill of the request-error banner. */
  errorStrong: '#B52F37',
  errorSoft: '#FFF4F4',
  /** Warning banner (e.g. duplicate request) text and fill. */
  warningText: '#9A5B00',
  warningSoft: '#FEF3DB',
  /** Border and fill of a field holding an expired value (e.g. an old verification code). */
  warningBorder: '#8A4B12',
  warningFaint: '#FFFCF6',
  /** Background of the password-requirements box. */
  infoSoft: '#E9F6F4',
  disabled: '#EAF0F4',
  white: '#FFFFFF',
  /** Dim layer behind pop-up dialogs. */
  scrim: 'rgba(1, 10, 15, 0.4)',
  /** Flat drop shadow under pop-up dialogs. */
  dialogShadow: 'rgba(10, 22, 38, 0.1)',
} as const;

export const NotificationTones = {
  blue: { background: '#E5F0FF', foreground: '#2374FF' },
  green: { background: '#DDF4EE', foreground: '#00A878' },
  yellow: { background: '#FFF7DF', foreground: '#E6A900' },
  purple: { background: '#F1EAFE', foreground: '#8754FF' },
  red: { background: '#FFE9E9', foreground: '#FF4F55' },
  pink: { background: '#FCE7F5', foreground: '#EC149B' },
} as const;

export const Spacing = {
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
  six: 24,
  seven: 32,
} as const;

export const Radius = {
  small: 6,
  medium: 12,
  large: 20,
  xlarge: 24,
  dialog: 26,
  pill: 999,
} as const;
