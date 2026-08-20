import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const AuthProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t, language } = useLanguage();
  const { phoneNumber, setPhoneNumber, sendFirebaseOtp, verifyOtpAndLogin, registerProfile } = useAuth();

  const [step, setStep] = useState<'mobile' | 'otp' | 'profile'>('mobile');
  const [otpInput, setOtpInput] = useState('123456'); // Default OTP for testing
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [dob, setDob] = useState(''); // Date of Birth YYYY-MM-DD
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');

  // Sankalp Target state (Preset or Custom)
  const [sankalpTarget, setSankalpTarget] = useState<number>(1008);
  const [isCustomSankalp, setIsCustomSankalp] = useState<boolean>(false);
  const [customSankalpInput, setCustomSankalpInput] = useState<string>('');

  // Validation Error States
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSendOtp = async () => {
    const cleanPhone = (phoneNumber || '').trim();
    if (!cleanPhone || cleanPhone.length < 10) {
      setErrors({ phone: '⚠️ मोबाईल नंबर भरणे आवश्यक आहे (१० अंक)' });
      return;
    }
    setErrors({});

    const res = await sendFirebaseOtp(cleanPhone);
    if (res.success) {
      setStep('otp');
    } else {
      setErrors({ phone: res.message || 'ओटीपी पाठवण्यात त्रुटी आली' });
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpInput || otpInput.trim().length < 4) {
      setErrors({ otp: '⚠️ योग्य ओटीपी प्रविष्ट करा' });
      return;
    }
    setErrors({});

    const result = await verifyOtpAndLogin(otpInput);
    if (result.success) {
      if (result.isExistingUser) {
        // Point 10: Existing user directly logs in to main app
        Alert.alert('जय श्री राम', 'पुनश्च स्वागत आहे! (Welcome Back)');
        navigation.replace('MainTabs');
      } else {
        // Point 10: New user proceeds to fill profile details
        setStep('profile');
      }
    } else {
      Alert.alert('त्रुटी / Error', 'अवैध ओटीपी (Invalid OTP)');
    }
  };

  const handleSelectPresetSankalp = (num: number) => {
    setIsCustomSankalp(false);
    setSankalpTarget(num);
  };

  const handleSelectCustomSankalp = () => {
    setIsCustomSankalp(true);
  };

  const handleCustomSankalpChange = (text: string) => {
    setCustomSankalpInput(text);
    const parsed = parseInt(text.replace(/\D/g, ''), 10);
    if (!isNaN(parsed) && parsed > 0) {
      setSankalpTarget(parsed);
    }
  };

  const handleSaveProfile = async () => {
    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim()) {
      newErrors.fullName = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (पूर्ण नाव)';
    }
    if (!city.trim()) {
      newErrors.city = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (गाव/शहर)';
    }
    if (!dob.trim()) {
      newErrors.dob = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (जन्मतारीख)';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const saved = await registerProfile({
      full_name: fullName.trim(),
      address_city: city.trim(),
      date_of_birth: dob.trim(),
      gender,
      preferred_language: language,
      sankalp_target_daily: sankalpTarget,
    });

    if (saved) {
      navigation.replace('MainTabs');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Step Header Indicator */}
        <View style={styles.stepHeader}>
          <Text style={styles.stepTitle}>
            {step === 'mobile' && t('mobileAuth')}
            {step === 'otp' && t('enterOtp')}
            {step === 'profile' && t('profileTitle')}
          </Text>
          <View style={styles.stepBadgeRow}>
            <View style={[styles.stepDot, step === 'mobile' && styles.activeDot]} />
            <View style={[styles.stepDot, step === 'otp' && styles.activeDot]} />
            <View style={[styles.stepDot, step === 'profile' && styles.activeDot]} />
          </View>
        </View>

        {/* STEP 1: MOBILE NUMBER INPUT */}
        {step === 'mobile' && (
          <View style={styles.card}>
            <Text style={styles.label}>📱 {t('enterMobile')} *</Text>
            <TextInput
              style={[styles.input, errors.phone ? styles.inputError : null]}
              placeholder={t('mobilePlaceholder')}
              keyboardType="phone-pad"
              maxLength={10}
              value={phoneNumber}
              onChangeText={(text) => {
                setPhoneNumber(text);
                if (errors.phone) setErrors({ ...errors, phone: '' });
              }}
            />
            {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}

            <TouchableOpacity style={styles.primaryBtn} onPress={handleSendOtp}>
              <Text style={styles.primaryBtnText}>{t('sendOtp')} ▶</Text>
            </TouchableOpacity>

            {/* Admin Login Portal Link */}
            <TouchableOpacity
              style={styles.adminPortalLink}
              onPress={() => navigation.navigate('AdminDashboard')}
            >
              <Text style={styles.adminPortalText}>🔐 एडमिन पोर्टल (Admin Portal)</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === 'otp' && (
          <View style={styles.card}>
            <Text style={styles.label}>🔑 {t('enterOtp')}</Text>
            <Text style={styles.subText}>{t('otpSentTo')} +91 {phoneNumber}</Text>
            
            {/* Point 3: Marathi placeholder with "करा" */}
            <TextInput
              style={[styles.otpInput, errors.otp ? styles.inputError : null]}
              placeholder="६ अंकी ओटीपी प्रविष्ट करा"
              keyboardType="number-pad"
              maxLength={6}
              value={otpInput}
              onChangeText={(text) => {
                setOtpInput(text);
                if (errors.otp) setErrors({ ...errors, otp: '' });
              }}
            />
            {errors.otp ? <Text style={styles.errorText}>{errors.otp}</Text> : null}

            <TouchableOpacity style={styles.primaryBtn} onPress={handleVerifyOtp}>
              <Text style={styles.primaryBtnText}>{t('verifyOtp')} ✓</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.backLink} onPress={() => setStep('mobile')}>
              <Text style={styles.backLinkText}>← मोबाईल नंबर बदला (Change Phone)</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 3: DEVOTEE PROFILE & SANKALP REGISTRATION (New Users Only) */}
        {step === 'profile' && (
          <View style={styles.card}>
            <Text style={styles.formSectionHeader}>📋 नवीन भक्त नोंदणी (New Devotee Registration)</Text>

            {/* Full Name Field */}
            <Text style={styles.label}>👤 {t('fullName')} *</Text>
            <TextInput
              style={[styles.input, errors.fullName ? styles.inputError : null]}
              placeholder={t('namePlaceholder')}
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (errors.fullName) setErrors({ ...errors, fullName: '' });
              }}
            />
            {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

            {/* City Field */}
            <Text style={styles.label}>🏙️ {t('city')} *</Text>
            <TextInput
              style={[styles.input, errors.city ? styles.inputError : null]}
              placeholder={t('cityPlaceholder')}
              value={city}
              onChangeText={(text) => {
                setCity(text);
                if (errors.city) setErrors({ ...errors, city: '' });
              }}
            />
            {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}

            {/* Point 4: Date of Birth Field */}
            <Text style={styles.label}>📅 {t('dob')} (जन्मतारीख) *</Text>
            <TextInput
              style={[styles.input, errors.dob ? styles.inputError : null]}
              placeholder="उदा. YYYY-MM-DD (उदा. 1995-05-15)"
              value={dob}
              onChangeText={(text) => {
                setDob(text);
                if (errors.dob) setErrors({ ...errors, dob: '' });
              }}
            />
            {errors.dob ? <Text style={styles.errorText}>{errors.dob}</Text> : null}

            {/* Gender Field */}
            <Text style={styles.label}>🚻 {t('gender')}</Text>
            <View style={styles.genderRow}>
              {(['Male', 'Female', 'Other'] as const).map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.genderChip, gender === g && styles.activeGenderChip]}
                  onPress={() => setGender(g)}
                >
                  <Text style={[styles.genderChipText, gender === g && styles.activeGenderText]}>
                    {g === 'Male' ? t('male') : g === 'Female' ? t('female') : t('other')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Point 5: Daily Sankalp Target with Custom Jap Number option */}
            <Text style={styles.label}>🎯 {t('dailySankalp')}</Text>
            <View style={styles.sankalpRow}>
              {[108, 1008, 2100, 5000].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.sankalpChip,
                    !isCustomSankalp && sankalpTarget === num && styles.activeSankalpChip,
                  ]}
                  onPress={() => handleSelectPresetSankalp(num)}
                >
                  <Text
                    style={[
                      styles.sankalpChipText,
                      !isCustomSankalp && sankalpTarget === num && styles.activeSankalpText,
                    ]}
                  >
                    {num} जप
                  </Text>
                </TouchableOpacity>
              ))}

              {/* Custom Jap Option Chip */}
              <TouchableOpacity
                style={[
                  styles.sankalpChip,
                  isCustomSankalp && styles.activeSankalpChip,
                ]}
                onPress={handleSelectCustomSankalp}
              >
                <Text
                  style={[
                    styles.sankalpChipText,
                    isCustomSankalp && styles.activeSankalpText,
                  ]}
                >
                  ⚙️ कस्टम जपसंख्या
                </Text>
              </TouchableOpacity>
            </View>

            {/* Custom Jap Input Field if selected */}
            {isCustomSankalp && (
              <View style={styles.customSankalpBox}>
                <Text style={styles.customSankalpLabel}>कस्टम दैनिक जप संख्या प्रविष्ट करा:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="उदा. 1500 किंवा 11000"
                  keyboardType="number-pad"
                  value={customSankalpInput}
                  onChangeText={handleCustomSankalpChange}
                />
              </View>
            )}

            <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveProfile}>
              <Text style={styles.primaryBtnText}>{t('saveProfile')} 🚩</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
    padding: 20,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 40,
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
  stepBadgeRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  stepDot: {
    width: 24,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E0E0E0',
  },
  activeDot: {
    backgroundColor: COLORS.primary,
    width: 36,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  formSectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  subText: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#FAF7F0',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: '#FFEBEE',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 4,
  },
  otpInput: {
    backgroundColor: '#FAF7F0',
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 12,
    padding: 14,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: COLORS.primaryDark,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  genderChip: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeGenderChip: {
    backgroundColor: COLORS.bgSaffronTint,
    borderColor: COLORS.primary,
  },
  genderChipText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  activeGenderText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  sankalpRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 6,
  },
  sankalpChip: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minWidth: '45%',
    alignItems: 'center',
  },
  activeSankalpChip: {
    backgroundColor: COLORS.bgGoldTint,
    borderColor: COLORS.goldDark,
  },
  sankalpChipText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  activeSankalpText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  customSankalpBox: {
    marginTop: 10,
    backgroundColor: COLORS.bgSaffronTint,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  customSankalpLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 6,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 24,
    ...SHADOWS.button,
  },
  primaryBtnText: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: 'bold',
  },
  backLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  backLinkText: {
    color: COLORS.primaryDark,
    fontSize: 14,
  },
  adminPortalLink: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  adminPortalText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: 'bold',
  },
});
