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
import { SupportedLanguage } from '../types';

export const UserProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t, language, setLanguage } = useLanguage();
  const { user, updateUserProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);

  // Profile Form States initialized from logged-in user
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [city, setCity] = useState(user?.address_city || '');
  const [dob, setDob] = useState(user?.date_of_birth || '');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(user?.gender || 'Male');
  const [prefLang, setPrefLang] = useState<SupportedLanguage>(user?.preferred_language || language);

  // Sankalp Target state (Preset or Custom)
  const [sankalpTarget, setSankalpTarget] = useState<number>(user?.sankalp_target_daily || 1008);
  const [isCustomSankalp, setIsCustomSankalp] = useState<boolean>(
    ![108, 1008, 2100, 5000].includes(user?.sankalp_target_daily || 1008)
  );
  const [customSankalpInput, setCustomSankalpInput] = useState<string>(
    ![108, 1008, 2100, 5000].includes(user?.sankalp_target_daily || 1008)
      ? String(user?.sankalp_target_daily || 1008)
      : ''
  );

  // Mandatory Validation Errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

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

    const success = await updateUserProfile({
      full_name: fullName.trim(),
      address_city: city.trim(),
      date_of_birth: dob.trim(),
      gender,
      preferred_language: prefLang,
      sankalp_target_daily: sankalpTarget,
    });

    if (prefLang !== language) {
      setLanguage(prefLang);
    }

    if (success) {
      Alert.alert('यशस्वी', 'तुमची प्रोफाइल माहिती यशस्वीपणे अपडेट झाली आहे!');
      setIsEditing(false);
    } else {
      Alert.alert('त्रुटी', 'प्रोफाइल अपडेट करण्यात समस्या आली.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.screenTitle}>👤 भक्त प्रोफाइल माहिती (User Profile)</Text>

      <View style={styles.card}>
        {/* VIEW MODE */}
        {!isEditing ? (
          <View style={styles.viewSection}>
            <View style={styles.avatarHeader}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : '🚩'}
                </Text>
              </View>
              <Text style={styles.userName}>{user?.full_name || 'भक्त राम'}</Text>
              <Text style={styles.userPhone}>📱 +91 {user?.mobile_number || '0000000000'}</Text>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>🏙️ गाव/शहर (City):</Text>
              <Text style={styles.infoValue}>{user?.address_city || 'पुणे'}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>📅 जन्मतारीख (DOB):</Text>
              <Text style={styles.infoValue}>{user?.date_of_birth || 'नमुद नाही'}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>🚻 लिंग (Gender):</Text>
              <Text style={styles.infoValue}>
                {user?.gender === 'Male' ? 'पुरुष' : user?.gender === 'Female' ? 'स्त्री' : 'इतर'}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>🎯 दैनिक संकल्प (Sankalp):</Text>
              <Text style={styles.infoValueHighlight}>
                {user?.sankalp_target_daily || 1008} जप / दिवस
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>🌐 भाषा (Language):</Text>
              <Text style={styles.infoValue}>
                {user?.preferred_language === 'mr'
                  ? 'मराठी'
                  : user?.preferred_language === 'hi'
                  ? 'हिंदी'
                  : 'English'}
              </Text>
            </View>

            <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
              <Text style={styles.editBtnText}>✏️ प्रोफाइल संपादित करा (Edit Profile)</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* EDIT MODE */
          <View style={styles.editSection}>
            <Text style={styles.formSectionHeader}>✏️ माहिती अद्ययावत करा (Update Details)</Text>

            {/* Mobile Number Read-Only Display */}
            <Text style={styles.label}>📱 मोबाईल नंबर (Mobile Number)</Text>
            <TextInput
              style={[styles.input, styles.readOnlyInput]}
              value={user?.mobile_number}
              editable={false}
            />

            {/* Full Name Input */}
            <Text style={styles.label}>👤 {t('fullName')} *</Text>
            <TextInput
              style={[styles.input, errors.fullName ? styles.inputError : null]}
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (errors.fullName) setErrors({ ...errors, fullName: '' });
              }}
            />
            {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

            {/* City Input */}
            <Text style={styles.label}>🏙️ {t('city')} *</Text>
            <TextInput
              style={[styles.input, errors.city ? styles.inputError : null]}
              value={city}
              onChangeText={(text) => {
                setCity(text);
                if (errors.city) setErrors({ ...errors, city: '' });
              }}
            />
            {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}

            {/* Date of Birth Input */}
            <Text style={styles.label}>📅 {t('dob')} (जन्मतारीख) *</Text>
            <TextInput
              style={[styles.input, errors.dob ? styles.inputError : null]}
              placeholder="उदा. 1995-05-15"
              value={dob}
              onChangeText={(text) => {
                setDob(text);
                if (errors.dob) setErrors({ ...errors, dob: '' });
              }}
            />
            {errors.dob ? <Text style={styles.errorText}>{errors.dob}</Text> : null}

            {/* Gender Input */}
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

            {/* Daily Sankalp Target Input */}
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

            {/* Language Selection */}
            <Text style={styles.label}>🌐 {t('changeLanguage')}</Text>
            <View style={styles.langRow}>
              {[
                { code: 'mr', name: 'मराठी' },
                { code: 'hi', name: 'हिंदी' },
                { code: 'en', name: 'English' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.code}
                  style={[
                    styles.langChip,
                    prefLang === item.code && styles.activeLangChip,
                  ]}
                  onPress={() => setPrefLang(item.code as SupportedLanguage)}
                >
                  <Text
                    style={[
                      styles.langChipText,
                      prefLang === item.code && styles.activeLangText,
                    ]}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionBtnRow}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
                <Text style={styles.saveBtnText}>💾 जतन करा (Save)</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
                <Text style={styles.cancelBtnText}>रद्द करा (Cancel)</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Powered By LeadWisdom Solutions Developer Branding Footer */}
      <View style={styles.brandingFooter}>
        <Text style={styles.brandingSymbol}>⚡</Text>
        <Text style={styles.brandingTitle}>Powered by LeadWisdom Solutions</Text>
        <Text style={styles.brandingSub}>नामयज्ञ ॲप व्हर्जन १.०.० (v1.0.0)</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  viewSection: {
    alignItems: 'stretch',
  },
  avatarHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    ...SHADOWS.card,
  },
  avatarText: {
    color: COLORS.textWhite,
    fontSize: 32,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  userPhone: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  infoValueHighlight: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    backgroundColor: COLORS.bgGoldTint,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  editBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 20,
    ...SHADOWS.button,
  },
  editBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 15,
  },
  editSection: {},
  formSectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FAF7F0',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  readOnlyInput: {
    backgroundColor: '#F5F5F5',
    color: COLORS.textMuted,
    borderColor: '#E0E0E0',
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
    paddingHorizontal: 12,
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
    marginTop: 8,
    backgroundColor: COLORS.bgSaffronTint,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  customSankalpLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 4,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 6,
  },
  langChip: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeLangChip: {
    backgroundColor: COLORS.bgGoldTint,
    borderColor: COLORS.goldDark,
  },
  langChipText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  activeLangText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  actionBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 14,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelBtnText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
  brandingFooter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: COLORS.bgSaffronTint,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  brandingSymbol: {
    fontSize: 18,
    marginBottom: 4,
  },
  brandingTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  brandingSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
