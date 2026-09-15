// MSG91 SendOTP Configuration
export const MSG91_CONFIG = {
  // WidgetId and TokenAuth sourced from EXPO_PUBLIC environment variables
  widgetId: process.env.EXPO_PUBLIC_MSG91_WIDGET_ID || '366874636c31333337393637',
  tokenAuth: process.env.EXPO_PUBLIC_MSG91_TOKEN_AUTH || '562385Thpn8i1RC6a8938e6P1',

  // Resend OTP Configuration (User requirement: 2 chances of resend OTP)
  MAX_RESEND_ATTEMPTS: 2,
  RESEND_COOLDOWN_SECONDS: 30,

  // Widget appearance configuration
  theme: 'light' as const,
  primaryColor: '#FF9933', // Saffron / Brand theme color
  primaryButtonTextColor: '#FFFFFF',
  matchBorderToPrimaryColor: true,
  defaultVerificationType: 'mobile' as const,
  autoFocus: true,
};
