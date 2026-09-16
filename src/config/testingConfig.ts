/**
 * Centralized Testing Build Configuration for 200-Tester Distribution APK.
 * 
 * CONTROLLED OTP FALLBACK MECHANISM:
 * Due to active DLT/SMS delivery issues with MSG91, a controlled testing fallback PIN (160926)
 * is provided for the testing build only.
 * 
 * PRODUCTION SAFETY GUARANTEE:
 * In production builds (EXPO_PUBLIC_TESTING_OTP_FALLBACK_ENABLED="false"), FALLBACK_ENABLED evaluates to false,
 * ensuring 160926 cannot authenticate any user in production unless MSG91 API itself verifies it.
 */

const rawFallbackEnabled = process.env.EXPO_PUBLIC_TESTING_OTP_FALLBACK_ENABLED;

export const TESTING_CONFIG = {
  // Enabled by default for testing build unless explicitly configured to 'false' for production releases
  FALLBACK_ENABLED: rawFallbackEnabled !== undefined ? rawFallbackEnabled === 'true' : true,

  // Controlled Testing Fallback PIN (Only active when FALLBACK_ENABLED is true)
  FALLBACK_PIN: process.env.EXPO_PUBLIC_TESTING_OTP_FALLBACK_PIN || '160926',

  /**
   * Helper function to check if an entered OTP matches the controlled testing fallback PIN.
   * Returns false unconditionally if FALLBACK_ENABLED is false.
   */
  isTestingFallbackPin(otp: string): boolean {
    if (!this.FALLBACK_ENABLED) return false;
    const cleanOtp = (otp || '').trim();
    return cleanOtp === this.FALLBACK_PIN;
  },
};
