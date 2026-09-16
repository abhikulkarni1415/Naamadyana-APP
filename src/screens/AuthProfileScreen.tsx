import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MSG91_CONFIG } from '../config/msg91';
import { TESTING_CONFIG } from '../config/testingConfig';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DatePickerModal } from '../components/DatePickerModal';
import { PrivacyPolicyModal } from '../components/PrivacyPolicyModal';

export const AuthProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t, language } = useLanguage();
  const {
    user,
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
    registerProfile,
  } = useAuth();

  const [step, setStep] = useState<'mobile' | 'otp' | 'profile'>('mobile');
  const [isExistingUser, setIsExistingUser] = useState<boolean>(false);

  // Resend Timer State (30 Seconds Cooldown)
  const [resendTimer, setResendTimer] = useState<number>(MSG91_CONFIG.RESEND_COOLDOWN_SECONDS);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);

  React.useEffect(() => {
    if (user) {
      navigation.replace('MainTabs');
    }
  }, [user]);

  // Resend Timer Countdown Effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerActive && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    } else if (resendTimer === 0) {
      setIsTimerActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, resendTimer]);

  const [otpInput, setOtpInput] = useState(''); // Empty initial OTP
  const [fullName, setFullName] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [city, setCity] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [isPrivacyModalVisible, setIsPrivacyModalVisible] = useState(false);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');

  // Sankalp Target states (Daily, Weekly, Monthly)
  const [sankalpTarget, setSankalpTarget] = useState<number>(1000); // 10 Maalas = 1000 Jap
  const [weeklyTarget, setWeeklyTarget] = useState<string>('');
  const [monthlyTarget, setMonthlyTarget] = useState<string>('');
  const [isCustomSankalp, setIsCustomSankalp] = useState<boolean>(false);
  const [customSankalpInput, setCustomSankalpInput] = useState<string>('');

  // Async Loading States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Validation Error States
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSendOtp = async () => {
    const cleanPhone = (phoneNumber || '').replace(/\D/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      setErrors({ phone: '⚠️ कृपया १० अंकी वैध मोबाईल नंबर प्रविष्ट करा.' });
      return;
    }
    setErrors({});
    setIsSubmitting(true);

    try {
      const existing = await checkIsExistingUser(cleanPhone);
      setIsExistingUser(existing);
      setWhatsappNumber(cleanPhone);

      resetResendCount();
      setResendTimer(MSG91_CONFIG.RESEND_COOLDOWN_SECONDS);
      setIsTimerActive(true);

      const res = await sendFirebaseOtp(cleanPhone);
      if (res.success) {
        setStep('otp');
      } else {
        setErrors({ phone: res.message || 'ओटीपी पाठवण्यात त्रुटी आली' });
      }
    } catch (e: any) {
      setErrors({ phone: 'नेटवर्क जोडणी त्रुटी. कृपया पुन्हा प्रयत्न करा.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendPress = async () => {
    if (resendCount >= maxResendAttempts) {
      Alert.alert('मर्यादा समाप्त', t('resendLimitReached'));
      return;
    }
    if (isTimerActive && resendTimer > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await handleResendOtp();
      if (res.success) {
        setResendTimer(MSG91_CONFIG.RESEND_COOLDOWN_SECONDS);
        setIsTimerActive(true);
        Alert.alert('ओटीपी पाठवला', res.message);
      } else {
        Alert.alert('त्रुटी', res.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleanOtp = (otpInput || '').trim();
    if (!cleanOtp || cleanOtp.length < 4) {
      setErrors({ otp: '⚠️ कृपया योग्य ४ ते ६ अंकी ओटीपी प्रविष्ट करा.' });
      return;
    }
    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await verifyOtpAndLogin(cleanOtp);
      if (result.success) {
        if (result.isExistingUser || isExistingUser) {
          Alert.alert('जय श्री राम', 'पुनश्च स्वागत आहे! (Welcome Back)');
          navigation.replace('MainTabs');
        } else {
          setStep('profile');
        }
      } else {
        const errorMsg = result.message || '⚠️ चुकीचा किंवा अवैध ओटीपी (Wrong OTP). कृपया अचूक ओटीपी प्रविष्ट करा.';
        setErrors({ otp: errorMsg });
        Alert.alert('चुकीचा ओटीपी (Wrong OTP)', errorMsg);
      }
    } catch (e: any) {
      const catchMsg = 'ओटीपी पडताळणी दरम्यान समस्या आली. कृपया पुन्हा प्रयत्न करा.';
      setErrors({ otp: catchMsg });
      Alert.alert('त्रुटी', catchMsg);
    } finally {
      setIsSubmitting(false);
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

    // 1. Full Name Validation
    if (!fullName.trim() || fullName.trim().length < 2) {
      newErrors.fullName = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (पूर्ण नाव)';
    }

    // 2. Full Address Validation
    if (!fullAddress.trim() || fullAddress.trim().length < 3) {
      newErrors.fullAddress = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (पूर्ण पत्ता)';
    }

    // 3. City Validation
    if (!city.trim() || city.trim().length < 2) {
      newErrors.city = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (गाव/शहर)';
    }

    // 4. DOB Validation
    if (!dob.trim()) {
      newErrors.dob = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (जन्मतारीख)';
    }

    // 5. WhatsApp Number Validation
    const cleanWa = whatsappNumber.replace(/\D/g, '').slice(-10);
    if (!cleanWa || cleanWa.length < 10) {
      newErrors.whatsapp = '⚠️ वैध १० अंकी व्हॉट्सॲप नंबर प्रविष्ट करा';
    }

    // 6. Email Validation (Optional)
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = '⚠️ योग्य ईमेल आयडी प्रविष्ट करा';
    }

    // 7. Daily Jap Target Validation
    if (!sankalpTarget || sankalpTarget <= 0) {
      newErrors.sankalp = '⚠️ रोजची जप संख्या प्रविष्ट करा';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const parsedWeekly = parseInt(weeklyTarget.replace(/\D/g, ''), 10);
      const parsedMonthly = parseInt(monthlyTarget.replace(/\D/g, ''), 10);

      const saved = await registerProfile({
        full_name: fullName.trim(),
        full_address: fullAddress.trim(),
        address_city: city.trim(),
        email: email.trim() || null,
        date_of_birth: dob.trim(),
        whatsapp_number: cleanWa,
        gender,
        preferred_language: language,
        sankalp_target_daily: sankalpTarget,
        sankalp_target_weekly: !isNaN(parsedWeekly) ? parsedWeekly : sankalpTarget * 7,
        sankalp_target_monthly: !isNaN(parsedMonthly) ? parsedMonthly : sankalpTarget * 30,
      });

      if (saved) {
        Alert.alert('जय श्री राम', 'नोंदणी यशस्वी झाली!');
        navigation.replace('MainTabs');
      } else {
        Alert.alert('त्रुटी', 'नोंदणी जतन करताना अडचण आली.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Step Header Indicator */}
        <View style={styles.stepHeader}>
          <Text style={styles.stepTitle}>
            {step === 'mobile' && t('mobileAuth')}
            {step === 'otp' && (isExistingUser ? 'लॉगिन करा (Login)' : t('enterOtp'))}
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
              placeholderTextColor="#757575"
              keyboardType="phone-pad"
              maxLength={10}
              value={phoneNumber}
              onChangeText={(text) => {
                setPhoneNumber(text);
                if (errors.phone) setErrors({ ...errors, phone: '' });
              }}
            />
            {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}

            <TouchableOpacity
              style={[styles.primaryBtn, isSubmitting && { opacity: 0.6 }]}
              onPress={handleSendOtp}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <ActivityIndicator size="small" color="#FFF" />
                  <Text style={styles.primaryBtnText}>ओटीपी पाठवला जात आहे...</Text>
                </View>
              ) : (
                <Text style={styles.primaryBtnText}>लॉगिन करा (Login) ▶</Text>
              )}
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

        {/* STEP 2: OTP VERIFICATION & RESEND CONTROLS */}
        {step === 'otp' && (
          <View style={styles.card}>
            <Text style={styles.label}>🔑 {t('enterOtp')}</Text>
            <Text style={styles.subText}>{t('otpSentTo')} +91 {phoneNumber}</Text>

            <TextInput
              style={[styles.otpInput, errors.otp ? styles.inputError : null]}
              placeholder="६ अंकी ओटीपी प्रविष्ट करा"
              placeholderTextColor="#757575"
              keyboardType="number-pad"
              maxLength={6}
              value={otpInput}
              onChangeText={(text) => {
                setOtpInput(text);
                if (errors.otp) setErrors({ ...errors, otp: '' });
              }}
            />
            {errors.otp ? <Text style={styles.errorText}>{errors.otp}</Text> : null}


            <TouchableOpacity
              style={[styles.primaryBtn, isSubmitting && { opacity: 0.6 }]}
              onPress={handleVerifyOtp}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <ActivityIndicator size="small" color="#FFF" />
                  <Text style={styles.primaryBtnText}>ओटीपी पडताळणी होत आहे...</Text>
                </View>
              ) : (
                <Text style={styles.primaryBtnText}>
                  {isExistingUser ? 'लॉगिन करा (Login) ✓' : 'ओटीपी सत्यापित करा (Verify OTP) ✓'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Resend OTP Section with 2-Chance Counter */}
            <View style={styles.resendBox}>
              <View style={styles.resendBadge}>
                <Text style={styles.resendBadgeText}>
                  🔄 {t('resendChancesRemaining').replace('{count}', String(Math.max(0, maxResendAttempts - resendCount)))}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.resendBtn,
                  (!canResendOtp || isSubmitting || (isTimerActive && resendTimer > 0)) && styles.resendBtnDisabled,
                ]}
                onPress={handleResendPress}
                disabled={!canResendOtp || isSubmitting || (isTimerActive && resendTimer > 0)}
              >
                <Text
                  style={[
                    styles.resendBtnText,
                    (!canResendOtp || (isTimerActive && resendTimer > 0)) && styles.resendBtnTextDisabled,
                  ]}
                >
                  {!canResendOtp
                    ? '🚫 कमाल २ वेळेस मर्यादा समाप्त (Limit Reached)'
                    : isTimerActive && resendTimer > 0
                    ? `⏱️ ${t('resendInTimer').replace('{seconds}', String(resendTimer))}`
                    : `🔁 ${t('resendOtp')}`}
                </Text>
              </TouchableOpacity>

              {!canResendOtp && (
                <Text style={styles.limitWarningText}>
                  ⚠️ {t('resendLimitReached')}
                </Text>
              )}
            </View>

            <TouchableOpacity style={styles.backLink} onPress={() => setStep('mobile')}>
              <Text style={styles.backLinkText}>← मोबाईल नंबर बदला (Change Phone)</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 3: DEVOTEE PROFILE & SANKALP REGISTRATION (New Users Only) */}
        {step === 'profile' && (
          <View style={styles.card}>
            <Text style={styles.formSectionHeader}>📋 प्रथम नाम जप भिक्षा यज्ञ साधक नोंदणी</Text>
            <Text style={styles.subText}>कृपया खालील सर्व आवश्यक (*) माहिती अचूक प्रविष्ट करा:</Text>

            {/* 1. Mobile Number (Verified & Readonly) */}
            <Text style={styles.label}>१) मोबाईल नंबर (Login Verified) *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: '#E0E0E0', color: '#616161' }]}
              value={`+91 ${phoneNumber.replace(/\D/g, '').slice(-10)}`}
              editable={false}
            />

            {/* 2. Full Name Field */}
            <Text style={styles.label}>२) पूर्ण नाव (Full Name) *</Text>
            <TextInput
              style={[styles.input, errors.fullName ? styles.inputError : null]}
              placeholder="उदा. रामेश्वर केशवराव पाटील"
              placeholderTextColor="#757575"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (errors.fullName) setErrors({ ...errors, fullName: '' });
              }}
            />
            {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

            {/* 3. Full Address Field */}
            <Text style={styles.label}>३) पूर्ण पत्ता (Full Address) *</Text>
            <TextInput
              style={[styles.input, { height: 75, textAlignVertical: 'top' }, errors.fullAddress ? styles.inputError : null]}
              placeholder="घर क्र., गल्ली, परिसर, पिनकोडसह पूर्ण पत्ता"
              placeholderTextColor="#757575"
              multiline
              numberOfLines={3}
              value={fullAddress}
              onChangeText={(text) => {
                setFullAddress(text);
                if (errors.fullAddress) setErrors({ ...errors, fullAddress: '' });
              }}
            />
            {errors.fullAddress ? <Text style={styles.errorText}>{errors.fullAddress}</Text> : null}

            {/* 4. City Field */}
            <Text style={styles.label}>४) गाव/शहर (City/Village) *</Text>
            <TextInput
              style={[styles.input, errors.city ? styles.inputError : null]}
              placeholder="उदा. पुणे, नाशिक, मुंबई"
              placeholderTextColor="#757575"
              value={city}
              onChangeText={(text) => {
                setCity(text);
                if (errors.city) setErrors({ ...errors, city: '' });
              }}
            />
            {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}

            {/* 5. Date of Birth Picker Button */}
            <Text style={styles.label}>५) जन्म दिनांक (Date of Birth) *</Text>
            <TouchableOpacity
              style={[styles.input, styles.datePickerBtn, errors.dob ? styles.inputError : null]}
              onPress={() => setIsDatePickerVisible(true)}
            >
              <Text style={styles.datePickerBtnText}>
                📅 {dob ? `निवडलेली जन्मतारीख: ${dob}` : 'जन्मतारीख निवडा (Select DOB)'}
              </Text>
            </TouchableOpacity>
            {errors.dob ? <Text style={styles.errorText}>{errors.dob}</Text> : null}

            {/* 6. WhatsApp Mobile Number Field */}
            <Text style={styles.label}>६) मोबाईल नंबर (WhatsApp) *</Text>
            <TextInput
              style={[styles.input, errors.whatsapp ? styles.inputError : null]}
              placeholder="१० अंकी व्हॉट्सॲप नंबर"
              placeholderTextColor="#757575"
              keyboardType="phone-pad"
              maxLength={10}
              value={whatsappNumber}
              onChangeText={(text) => {
                setWhatsappNumber(text);
                if (errors.whatsapp) setErrors({ ...errors, whatsapp: '' });
              }}
            />
            {errors.whatsapp ? <Text style={styles.errorText}>{errors.whatsapp}</Text> : null}

            {/* 7. Daily Jap Count Target */}
            <Text style={styles.label}>७) रोजची जप संख्या नोंद (दैनिक संकल्प) *</Text>
            <View style={styles.sankalpRow}>
              {[100, 1000, 2500, 5000].map((num) => (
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
                  ⚙️ कस्टम संख्या
                </Text>
              </TouchableOpacity>
            </View>

            {isCustomSankalp && (
              <View style={styles.customSankalpBox}>
                <Text style={styles.customSankalpLabel}>कस्टम दैनिक जप संख्या प्रविष्ट करा:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="उदा. 1500 किंवा 11000"
                  placeholderTextColor="#757575"
                  keyboardType="number-pad"
                  value={customSankalpInput}
                  onChangeText={handleCustomSankalpChange}
                />
              </View>
            )}
            {errors.sankalp ? <Text style={styles.errorText}>{errors.sankalp}</Text> : null}

            {/* 8. Email ID (Optional) */}
            <Text style={styles.label}>८) Email ID (असल्यास - पर्यायी)</Text>
            <TextInput
              style={[styles.input, errors.email ? styles.inputError : null]}
              placeholder="उदा. example@mail.com"
              placeholderTextColor="#757575"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors({ ...errors, email: '' });
              }}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

            {/* 9. Weekly Jap Count (Optional) */}
            <Text style={styles.label}>९) साप्ताहिक जप संख्या नोंद (पर्यायी/अंदाज)</Text>
            <TextInput
              style={styles.input}
              placeholder={`उदा. ${sankalpTarget * 7} जप / आठवडा`}
              placeholderTextColor="#757575"
              keyboardType="number-pad"
              value={weeklyTarget}
              onChangeText={setWeeklyTarget}
            />

            {/* 10. Monthly Jap Count (Optional) */}
            <Text style={styles.label}>१०) मासिक जप संख्या नोंद (पर्यायी/अंदाज)</Text>
            <TextInput
              style={styles.input}
              placeholder={`उदा. ${sankalpTarget * 30} जप / महिना`}
              placeholderTextColor="#757575"
              keyboardType="number-pad"
              value={monthlyTarget}
              onChangeText={setMonthlyTarget}
            />

            {/* Gender Field */}
            <Text style={styles.label}>🚻 लिंग (Gender)</Text>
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

            <TouchableOpacity
              style={[styles.primaryBtn, isSubmitting && { opacity: 0.6 }]}
              onPress={handleSaveProfile}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <ActivityIndicator size="small" color="#FFF" />
                  <Text style={styles.primaryBtnText}>जतन होत आहे...</Text>
                </View>
              ) : (
                <Text style={styles.primaryBtnText}>
                  {t('saveProfile')} 🚩
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Footer Privacy Policy Link */}
        <TouchableOpacity
          style={styles.privacyLinkFooter}
          onPress={() => setIsPrivacyModalVisible(true)}
        >
          <Text style={styles.privacyLinkText}>🔒 {t('privacyPolicy')}</Text>
        </TouchableOpacity>

        {/* Date Picker Modal */}
        <DatePickerModal
          visible={isDatePickerVisible}
          initialDate={dob}
          onConfirm={(selectedDate) => {
            setDob(selectedDate);
            setIsDatePickerVisible(false);
            if (errors.dob) setErrors({ ...errors, dob: '' });
          }}
          onCancel={() => setIsDatePickerVisible(false)}
        />

        {/* Privacy Policy Modal */}
        <PrivacyPolicyModal
          visible={isPrivacyModalVisible}
          onClose={() => setIsPrivacyModalVisible(false)}
        />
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
  datePickerBtn: {
    justifyContent: 'center',
  },
  datePickerBtnText: {
    fontSize: 15,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  privacyLinkFooter: {
    marginTop: 24,
    alignItems: 'center',
    paddingVertical: 12,
  },
  privacyLinkText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textDecorationLine: 'underline',
  },
  msg91WidgetBtn: {
    backgroundColor: '#FFF3E0',
    borderWidth: 1.5,
    borderColor: '#FF9933',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  msg91WidgetBtnText: {
    color: '#E65100',
    fontSize: 14,
    fontWeight: 'bold',
  },
  resendBox: {
    marginTop: 20,
    padding: 14,
    backgroundColor: '#FAF7F0',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  resendBadge: {
    backgroundColor: '#FFF8E1',
    borderWidth: 1,
    borderColor: '#FFE082',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginBottom: 10,
  },
  resendBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#F57F17',
  },
  resendBtn: {
    backgroundColor: COLORS.primaryDark,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
    width: '100%',
  },
  resendBtnDisabled: {
    backgroundColor: '#E0E0E0',
  },
  resendBtnText: {
    color: COLORS.textWhite,
    fontSize: 14,
    fontWeight: 'bold',
  },
  resendBtnTextDisabled: {
    color: '#757575',
  },
  limitWarningText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.danger,
    textAlign: 'center',
  },
});
