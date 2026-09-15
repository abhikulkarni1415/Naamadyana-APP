import { MSG91_CONFIG } from '../config/msg91';

const BASE_URL = 'https://control.msg91.com/api/v5/widget';

export interface Msg91Response {
  type?: string;
  message?: string;
  reqId?: string;
  [key: string]: any;
}

export const msg91Service = {
  /**
   * Send OTP via MSG91 REST API
   * @param rawPhone - 10 digit mobile number
   */
  async sendOTP(rawPhone: string): Promise<{ success: boolean; reqId?: string; message: string }> {
    const cleanDigits = (rawPhone || '').replace(/\D/g, '').slice(-10);
    const identifier = `91${cleanDigits}`;

    try {
      const response = await fetch(`${BASE_URL}/sendOtpMobile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          widgetId: MSG91_CONFIG.widgetId,
          tokenAuth: MSG91_CONFIG.tokenAuth,
          identifier,
        }),
      });

      const data = await response.json();
      if (__DEV__) {
        console.log('[MSG91 Service] sendOTP executed.');
      }

      if (data.type === 'success' || data.message) {
        return {
          success: true,
          reqId: data.message || data.reqId,
          message: 'ओटीपी यशस्वीपणे पाठवला आहे!',
        };
      }

      return {
        success: false,
        message: data.message || 'ओटीपी पाठवण्यात त्रुटी आली.',
      };
    } catch (error: any) {
      if (__DEV__) {
        console.warn('[MSG91 Service] sendOTP network error notice:', error);
      }
      return {
        success: false,
        message: 'नेटवर्क जोडणी त्रुटी. कृपया इंटरनेट कनेक्शन तपासा व पुन्हा प्रयत्न करा.',
      };
    }
  },

  /**
   * Verify OTP via MSG91 REST API
   * @param reqId - Request ID returned from sendOTP
   * @param otp - Entered OTP string
   */
  async verifyOTP(reqId: string, otp: string): Promise<{ success: boolean; message: string }> {
    if (!otp || otp.trim().length < 4) {
      return { success: false, message: 'अवैध ओटीपी (Invalid OTP)' };
    }

    try {
      const response = await fetch(`${BASE_URL}/verifyOtp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          widgetId: MSG91_CONFIG.widgetId,
          tokenAuth: MSG91_CONFIG.tokenAuth,
          reqId,
          otp,
        }),
      });

      const data = await response.json();
      if (__DEV__) {
        console.log('[MSG91 Service] verifyOTP executed.');
      }

      if (data.type === 'success' || data.message === 'OTP verified successfully') {
        return { success: true, message: 'ओटीपी पडताळणी यशस्वी!' };
      }

      return {
        success: false,
        message: data.message || 'अवैध ओटीपी (Invalid OTP)',
      };
    } catch (error: any) {
      if (__DEV__) {
        console.warn('[MSG91 Service] verifyOTP network error:', error);
      }
      return { success: false, message: 'ओटीपी पडताळणी दरम्यान नेटवर्क त्रुटी आली.' };
    }
  },

  /**
   * Resend OTP via MSG91 REST API
   * @param reqId - Request ID returned from sendOTP
   */
  async retryOTP(reqId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${BASE_URL}/retryOtp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          widgetId: MSG91_CONFIG.widgetId,
          tokenAuth: MSG91_CONFIG.tokenAuth,
          reqId,
          retryChannel: 11, // Voice / SMS channel
        }),
      });

      const data = await response.json();
      if (__DEV__) {
        console.log('[MSG91 Service] retryOTP executed.');
      }

      return {
        success: true,
        message: data.message || 'ओटीपी पुन्हा पाठवला आहे!',
      };
    } catch (error: any) {
      if (__DEV__) {
        console.warn('[MSG91 Service] retryOTP network error:', error);
      }
      return {
        success: false,
        message: 'ओटीपी पुन्हा पाठवताना नेटवर्क त्रुटी आली.',
      };
    }
  },
};
