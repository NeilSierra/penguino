export interface ThemePalette {
  snow: string;
  polar: string;
  swan: string;
  hare: string;
  wolf: string;
  eel: string;
  brandPrimary: string;
  brandPrimaryDark: string;
  brandPrimaryTint: string;
  brandAccent: string;
  brandAccentDark: string;
  brandAccentTint: string;
  green: string;
  greenDark: string;
  greenLight: string;
  greenTint: string;
  blue: string;
  blueDark: string;
  blueTint: string;
  red: string;
  redDark: string;
  redTint: string;
  yellow: string;
  yellowDark: string;
  yellowTint: string;
  orange: string;
  orangeDark: string;
  orangeTint: string;
  purple: string;
  purpleDark: string;
  purpleTint: string;
}

export const LIGHT_PALETTE: ThemePalette = {
  snow: '#FFFFFF',
  polar: '#F7F7F7',
  swan: '#E5E5E5',
  hare: '#AFAFAF',
  wolf: '#777777',
  eel: '#4B4B4B',
  brandPrimary: '#3F5783',
  brandPrimaryDark: '#2C3E60',
  brandPrimaryTint: '#E8EDF5',
  brandAccent: '#FF9428',
  brandAccentDark: '#D9730D',
  brandAccentTint: '#FFF0DF',
  green: '#58CC02',
  greenDark: '#58A700',
  greenLight: '#89E219',
  greenTint: '#D7FFB8',
  blue: '#1CB0F6',
  blueDark: '#1899D6',
  blueTint: '#DDF4FF',
  red: '#FF4B4B',
  redDark: '#EA2B2B',
  redTint: '#FFDFE0',
  yellow: '#FFC800',
  yellowDark: '#E5A400',
  yellowTint: '#FFF5CC',
  orange: '#FF9600',
  orangeDark: '#E07B00',
  orangeTint: '#FFE8CC',
  purple: '#CE82FF',
  purpleDark: '#A559D9',
  purpleTint: '#F3E5FF',
};

export const DARK_PALETTE: ThemePalette = {
  snow: '#131F24',
  polar: '#1C2C33',
  swan: '#2B3F49',
  hare: '#637985',
  wolf: '#9BB0BC',
  eel: '#F1F5F9',
  brandPrimary: '#84D8FF',
  brandPrimaryDark: '#22314D',
  brandPrimaryTint: '#1E2E3B',
  brandAccent: '#FF9428',
  brandAccentDark: '#8F460A',
  brandAccentTint: '#2A2014',
  green: '#36821B',
  greenDark: '#255C12',
  greenLight: '#89E219',
  greenTint: '#1F3A14',
  blue: '#1CB0F6',
  blueDark: '#1CB0F6',
  blueTint: '#163447',
  red: '#BD3535',
  redDark: '#8F2424',
  redTint: '#3B191B',
  yellow: '#FFC800',
  yellowDark: '#E5A400',
  yellowTint: '#2A2218',
  orange: '#FF9428',
  orangeDark: '#D9730D',
  orangeTint: '#2A2218',
  purple: '#CE82FF',
  purpleDark: '#A559D9',
  purpleTint: '#281A36',
};

export const FONTS = {
  display: 'Fredoka_700Bold',
  bodyMedium: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyExtraBold: 'Nunito_800ExtraBold',
} as const;
