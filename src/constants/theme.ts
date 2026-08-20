export const COLORS = {
  // Spiritual Primary Theme
  primary: '#D84315',       // Deep Spiritual Saffron / Orange
  primaryDark: '#BF360C',   // Rich Terracotta / Deep Saffron
  primaryLight: '#FF7043',  // Radiant Saffron
  
  // Sacred Secondary Accents
  gold: '#FFB300',          // Sacred Warm Gold
  goldDark: '#FF8F00',      // Golden Bronze
  goldLight: '#FFE082',     // Soft Gold Tint
  
  crimson: '#B71C1C',       // Deep Devotional Crimson Red
  vermilion: '#E53935',     // Sindoor / Kumkum Red
  
  // Devotional Neutral Backgrounds & Cards
  bgDevotional: '#FFFDF7',  // Soft Off-White Warm Cream
  bgCard: '#FFFFFF',        // Pure Card White
  bgSaffronTint: '#FFF3E0',// Subtle Warm Saffron Background Tint
  bgGoldTint: '#FFF8E1',   // Soft Sacred Gold Background Tint
  
  // Text Colors
  textPrimary: '#212121',   // Dark Charcoal for maximum legibility
  textSecondary: '#5D4037', // Warm Earthy Brown Text
  textMuted: '#8D6E63',     // Muted Soft Brown
  textWhite: '#FFFFFF',
  
  // System Status & Borders
  border: '#FFE0B2',        // Subtle Warm Border
  borderGold: '#FFD54F',    // Gold Highlight Border
  success: '#2E7D32',       // Devotional Forest Green
  successBg: '#E8F5E9',
  danger: '#C62828',
  info: '#0288D1',
  shadow: 'rgba(216, 67, 21, 0.12)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const SHADOWS = {
  card: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  button: {
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  goldBadge: {
    shadowColor: COLORS.goldDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  }
};
