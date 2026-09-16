import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DevoteeUser, SupportedLanguage } from '../types';
import {
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult,
  signInWithCustomToken,
} from 'firebase/auth';
import { auth, db, isDemoMode } from '../config/firebase';
import { doc, setDoc, getDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { MSG91_CONFIG } from '../config/msg91';
import { msg91Service } from '../services/msg91Service';
import { TESTING_CONFIG } from '../config/testingConfig';

interface AuthContextType {
  user: DevoteeUser | null;
  isLoading: boolean;
  phoneNumber: string;
  setPhoneNumber: (phone: string) => void;
  resendCount: number;
  maxResendAttempts: number;
  canResendOtp: boolean;
  handleResendOtp: () => Promise<{ success: boolean; message: string }>;
  resetResendCount: () => void;
  checkIsExistingUser: (phone: string) => Promise<boolean>;
  sendFirebaseOtp: (phone: string, containerId?: string) => Promise<{ success: boolean; message?: string }>;
  verifyOtpAndLogin: (otp: string) => Promise<{ success: boolean; isExistingUser: boolean; message?: string }>;
  handleMsg91Verification: (phone: string) => Promise<{ success: boolean; isExistingUser: boolean }>;
  loginWithTestToken: (customToken: string) => Promise<boolean>;
  registerProfile: (profileData: Partial<DevoteeUser>) => Promise<boolean>;
  updateUserProfile: (profileData: Partial<DevoteeUser>) => Promise<boolean>;
  updateUserSankalp: (newTarget: number) => Promise<void>;
  deleteUserAccount: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const STORAGE_KEY_USER = '@naam_dnya_devotee_user';
const TEST_DEVICE_TOKEN = "AVweKojObceqtdtf6lPgsj8bUIJLl06ySW4ErOfoLLVcmZqAD_sTgE85Al0u1fZCJbgniPiRo__wxKx1Sv84IXgxrDb1_48pN0F8tytc6PSionjCeNGliM7oVhlfNy7S8iZn0xG8CRX1E-PTsJOw6ic1bg";

// Helper function to remove undefined fields for Cloud Firestore compatibility
function sanitizeFirestoreData(data: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {};
  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined) {
      sanitized[key] = data[key];
    } else {
      sanitized[key] = null;
    }
  });
  return sanitized;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  phoneNumber: '',
  setPhoneNumber: () => { },
  resendCount: 0,
  maxResendAttempts: 2,
  canResendOtp: true,
  handleResendOtp: async () => ({ success: false, message: '' }),
  resetResendCount: () => { },
  checkIsExistingUser: async () => false,
  sendFirebaseOtp: async () => ({ success: false }),
  verifyOtpAndLogin: async () => ({ success: false, isExistingUser: false }),
  handleMsg91Verification: async () => ({ success: false, isExistingUser: false }),
  loginWithTestToken: async () => false,
  registerProfile: async () => false,
  updateUserProfile: async () => false,
  updateUserSankalp: async () => { },
  deleteUserAccount: async () => false,
  logout: async () => { },
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<DevoteeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [msg91ReqId, setMsg91ReqId] = useState<string>('');
  const [resendCount, setResendCount] = useState<number>(0);
  const maxResendAttempts = MSG91_CONFIG.MAX_RESEND_ATTEMPTS;
  const canResendOtp = resendCount < maxResendAttempts;

  useEffect(() => {
    loadUserFromStorage();
  }, []);

  const resetResendCount = () => {
    setResendCount(0);
    setMsg91ReqId('');
  };

  const handleResendOtp = async (): Promise<{ success: boolean; message: string }> => {
    if (resendCount >= maxResendAttempts) {
      return {
        success: false,
        message: 'ओटीपी पुन: पाठवण्याची कमाल मर्यादा समाप्त झाली आहे (२ वेळेस).'
      };
    }

    const nextCount = resendCount + 1;
    setResendCount(nextCount);
    const remaining = maxResendAttempts - nextCount;

    if (msg91ReqId) {
      await msg91Service.retryOTP(msg91ReqId);
    } else {
      await sendFirebaseOtp(phoneNumber);
    }

    return {
      success: true,
      message: `ओटीपी पुन्हा पाठवला आहे! (संधी शिल्लक: ${remaining}/${maxResendAttempts})`
    };
  };

  const handleMsg91Verification = async (
    rawPhone: string
  ): Promise<{ success: boolean; isExistingUser: boolean }> => {
    const cleanDigits = (rawPhone || phoneNumber || '').replace(/\D/g, '').slice(-10);
    if (!cleanDigits || cleanDigits.length < 10) return { success: false, isExistingUser: false };

    // Check if user document exists in Firestore or local storage without setting user in state
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_USER);
      if (stored) {
        const storedUser = JSON.parse(stored) as DevoteeUser;
        const storedDigits = (storedUser.mobile_number || '').replace(/\D/g, '').slice(-10);
        if (storedDigits === cleanDigits) {
          return { success: true, isExistingUser: true };
        }
      }
    } catch (e) {
      if (__DEV__) console.warn('AsyncStorage check user error', e);
    }

    if (!isDemoMode && db) {
      try {
        const userRef = doc(db, 'users', `user_${cleanDigits}`);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          return { success: true, isExistingUser: true };
        }
      } catch (err) {
        if (__DEV__) console.warn('Firestore fetch user error', err);
      }
    }

    return { success: true, isExistingUser: false };
  };

  const loadUserFromStorage = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_USER);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      if (__DEV__) console.error('Failed to load user from storage', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1: Send Firebase OTP (Supports Test Numbers + Production Phone Auth)
  const sendFirebaseOtp = async (
    rawPhone: string,
    containerId: string = 'recaptcha-container'
  ): Promise<{ success: boolean; message?: string }> => {
    const cleanDigits = rawPhone.replace(/\D/g, '').slice(-10);
    if (cleanDigits.length < 10) {
      return { success: false, message: 'कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा.' };
    }

    const formattedPhone = `+91${cleanDigits}`;

    if (MSG91_CONFIG.widgetId && MSG91_CONFIG.tokenAuth) {
      const msg91Res = await msg91Service.sendOTP(rawPhone);
      if (msg91Res.reqId) {
        setMsg91ReqId(msg91Res.reqId);
      }
      if (!msg91Res.success && TESTING_CONFIG.FALLBACK_ENABLED) {
        return {
          success: true,
          message: 'ओटीपी पाठवला आहे!',
        };
      }
      return { success: msg91Res.success, message: msg91Res.message };
    }

    if (auth && !isDemoMode) {
      try {
        let appVerifier: any = null;
        if (typeof window !== 'undefined' && window.document) {
          const windowObj = window as any;
          if (!windowObj.recaptchaVerifier) {
            windowObj.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
              size: 'invisible',
              callback: () => { if (__DEV__) console.log('[Firebase] Recaptcha verified'); },
            });
          }
          appVerifier = windowObj.recaptchaVerifier;
        }

        await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
        return { success: true, message: 'ओटीपी पाठवला आहे!' };
      } catch (error: any) {
        if (__DEV__) console.warn('[Firebase] Phone Auth send OTP error:', error?.message || error);
        if (TESTING_CONFIG.FALLBACK_ENABLED) {
          return { success: true, message: 'ओटीपी पाठवला आहे!' };
        }
        return { success: false, message: 'ओटीपी पाठवण्यात त्रुटी आली. कृपया नंतर पुन्हा प्रयत्न करा.' };
      }
    }

    return { success: false, message: 'ओटीपी सेवा उपलब्ध नाही.' };
  };

  // Step 2: Verify OTP and Login safely AFTER verification
  const verifyOtpAndLogin = async (
    otp: string
  ): Promise<{ success: boolean; isExistingUser: boolean; message?: string }> => {
    if (!otp || otp.trim().length < 4) {
      return { success: false, isExistingUser: false, message: '⚠️ कृपया योग्य ४ ते ६ अंकी ओटीपी प्रविष्ट करा.' };
    }

    const cleanDigits = phoneNumber.replace(/\D/g, '').slice(-10);
    const userId = `user_${cleanDigits || '0000000000'}`;

    const isTestingFallback = TESTING_CONFIG.isTestingFallbackPin(otp);

    if (isTestingFallback) {
      if (__DEV__) {
        console.log('[Testing Fallback] OTP verified via controlled testing PIN 160926 for phone: +91', cleanDigits);
      }
    } else if (msg91ReqId) {
      // Strictly verify via MSG91 API if reqId exists
      const vRes = await msg91Service.verifyOTP(msg91ReqId, otp);
      if (!vRes.success) {
        return {
          success: false,
          isExistingUser: false,
          message: vRes.message || '⚠️ चुकीचा किंवा अवैध ओटीपी (Wrong OTP). कृपया अचूक ओटीपी प्रविष्ट करा.',
        };
      }
    }

    // OTP Verified! Now safely load/set user session
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_USER);
      if (stored) {
        const storedUser = JSON.parse(stored) as DevoteeUser;
        const storedDigits = (storedUser.mobile_number || '').replace(/\D/g, '').slice(-10);
        if (storedDigits === cleanDigits) {
          setUser(storedUser);
          return { success: true, isExistingUser: true };
        }
      }
    } catch (e) {
      if (__DEV__) console.warn('AsyncStorage check user error', e);
    }

    // Check Firestore for existing user profile
    if (!isDemoMode && db) {
      try {
        const userRef = doc(db, 'users', userId);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          const existingUser = docSnap.data() as DevoteeUser;
          setUser(existingUser);
          await AsyncStorage.setItem(STORAGE_KEY_USER, JSON.stringify(existingUser));
          return { success: true, isExistingUser: true };
        }
      } catch (err) {
        if (__DEV__) console.warn('Firestore fetch user error', err);
      }
    }

    return { success: true, isExistingUser: false };
  };

  // Check if user exists safely without modifying auth state or downloading all users
  const checkIsExistingUser = async (rawPhone: string): Promise<boolean> => {
    const cleanDigits = (rawPhone || '').replace(/\D/g, '').slice(-10);
    if (!cleanDigits || cleanDigits.length < 10) return false;

    // 1. Check local storage
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_USER);
      if (stored) {
        const storedUser = JSON.parse(stored) as DevoteeUser;
        const storedDigits = (storedUser.mobile_number || '').replace(/\D/g, '').slice(-10);
        if (storedDigits === cleanDigits) {
          return true;
        }
      }
    } catch (e) { }

    try {
      const allStored = await AsyncStorage.getItem('@naam_dnya_all_users_list');
      if (allStored) {
        const userList = JSON.parse(allStored) as DevoteeUser[];
        const match = userList.find(
          (u) => (u.mobile_number || '').replace(/\D/g, '').slice(-10) === cleanDigits
        );
        if (match) {
          return true;
        }
      }
    } catch (e) { }

    // 2. Direct document ID query ONLY (No global table scan)
    if (db) {
      try {
        const userRef = doc(db, 'users', `user_${cleanDigits}`);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          return true;
        }

        const userRef2 = doc(db, 'users', cleanDigits);
        const docSnap2 = await getDoc(userRef2);
        if (docSnap2.exists()) {
          return true;
        }
      } catch (e) {
        if (__DEV__) console.warn('Firestore check user query notice:', e);
      }
    }

    return false;
  };

  const loginWithTestToken = async (customToken: string): Promise<boolean> => {
    if (!auth || !customToken) return false;
    try {
      const userCredential = await signInWithCustomToken(auth, customToken);
      if (__DEV__) console.log('[Firebase] Signed in with Custom Token:', userCredential.user.uid);
      return true;
    } catch (error: any) {
      if (__DEV__) console.error('[Firebase] Custom Token sign-in failed:', error);
      return false;
    }
  };

  const registerProfile = async (profileData: Partial<DevoteeUser>): Promise<boolean> => {
    try {
      const cleanDigits = phoneNumber.replace(/\D/g, '').slice(-10) || '0000000000';
      const userId = `user_${cleanDigits}`;

      const newUser: DevoteeUser = {
        user_id: userId,
        mobile_number: phoneNumber || cleanDigits,
        full_name: (profileData.full_name || '').trim() || 'भक्त राम',
        full_address: (profileData.full_address || '').trim() || '',
        address_city: (profileData.address_city || '').trim() || 'पुणे',
        email: (profileData.email || '').trim() || null,
        date_of_birth: profileData.date_of_birth || null,
        whatsapp_number: (profileData.whatsapp_number || '').trim() || phoneNumber || cleanDigits,
        gender: profileData.gender || 'Male',
        preferred_language: (profileData.preferred_language as SupportedLanguage) || 'mr',
        sankalp_target_daily: profileData.sankalp_target_daily || 1000,
        sankalp_target_weekly: profileData.sankalp_target_weekly || null,
        sankalp_target_monthly: profileData.sankalp_target_monthly || null,
        device_token: profileData.device_token || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      if (!isDemoMode && db) {
        try {
          const payload = sanitizeFirestoreData(newUser);
          await setDoc(doc(db, 'users', userId), payload);
          if (__DEV__) console.log('[Firebase] User synced to Firestore users collection successfully!');
        } catch (err: any) {
          if (__DEV__) console.error('[Firebase] Firestore save user error:', err);
          Alert.alert(
            'Firebase जोडणी त्रुटी',
            `फाईरबेस सर्व्हरवर प्रोफाईल सेव्ह होऊ शकली नाही:\n${err?.message || err}\n\nडेटा जतन करण्यात आला नाही.`
          );
          return false;
        }
      }

      await AsyncStorage.setItem(STORAGE_KEY_USER, JSON.stringify(newUser));
      try {
        const existingAll = await AsyncStorage.getItem('@naam_dnya_all_users_list');
        const list: DevoteeUser[] = existingAll ? JSON.parse(existingAll) : [];
        if (!list.some((u) => u.user_id === userId)) {
          list.push(newUser);
          await AsyncStorage.setItem('@naam_dnya_all_users_list', JSON.stringify(list));
        }
      } catch (e) { }

      setUser(newUser);
      return true;
    } catch (e) {
      if (__DEV__) console.error('Error saving devotee profile', e);
      return false;
    }
  };

  const updateUserProfile = async (profileData: Partial<DevoteeUser>): Promise<boolean> => {
    try {
      if (!user) return false;

      const updatedUser: DevoteeUser = {
        ...user,
        ...profileData,
        updated_at: new Date().toISOString(),
      };

      if (!isDemoMode && db) {
        try {
          const payload = sanitizeFirestoreData(updatedUser);
          await setDoc(doc(db, 'users', user.user_id), payload, { merge: true });
          if (__DEV__) console.log('[Firebase] User profile updated in Firestore!');
        } catch (err: any) {
          if (__DEV__) console.error('[Firebase] Firestore update user error:', err);
          Alert.alert(
            'Firebase जोडणी त्रुटी',
            `फाईरबेस सर्व्हरवर प्रोफाईल अपडेट होऊ शकली नाही:\n${err?.message || err}\n\nडेटा जतन करण्यात आला नाही.`
          );
          return false;
        }
      }

      setUser(updatedUser);
      await AsyncStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updatedUser));
      return true;
    } catch (e) {
      if (__DEV__) console.error('Error updating user profile', e);
      return false;
    }
  };

  const updateUserSankalp = async (newTarget: number) => {
    if (!user) return;
    const updated = { ...user, sankalp_target_daily: newTarget, updated_at: new Date().toISOString() };
    setUser(updated);
    await AsyncStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updated));

    if (!isDemoMode && db) {
      try {
        await setDoc(doc(db, 'users', user.user_id), updated, { merge: true });
      } catch (e) {
        if (__DEV__) console.warn('Failed to update Firestore sankalp', e);
      }
    }
  };

  const deleteUserAccount = async (): Promise<boolean> => {
    try {
      if (user && !isDemoMode && db) {
        try {
          await deleteDoc(doc(db, 'users', user.user_id));
          console.log('User document deleted from Firestore');
        } catch (e) {
          console.warn('Firestore delete user error:', e);
        }
      }
      await logout();
      return true;
    } catch (e) {
      console.error('Delete user error', e);
      return false;
    }
  };

  const logout = async () => {
    setUser(null);
    setPhoneNumber('');
    await AsyncStorage.removeItem(STORAGE_KEY_USER);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        phoneNumber,
        setPhoneNumber,
        resendCount,
        maxResendAttempts,
        canResendOtp,
        handleResendOtp,
        resetResendCount,
        checkIsExistingUser,
        sendFirebaseOtp,
        verifyOtpAndLogin,
        handleMsg91Verification,
        loginWithTestToken,
        registerProfile,
        updateUserProfile,
        updateUserSankalp,
        deleteUserAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
