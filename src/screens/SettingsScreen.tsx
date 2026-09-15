import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  Modal,
  TextInput,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { SupportedLanguage } from '../types';
import { PrivacyPolicyModal } from '../components/PrivacyPolicyModal';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, updateUserSankalp, deleteUserAccount, logout } = useAuth();
  const [selectedTarget, setSelectedTarget] = useState<number>(user?.sankalp_target_daily || 1008);
  const [isPrivacyModalVisible, setIsPrivacyModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteInputText, setDeleteInputText] = useState('');

  const handleLanguageChange = (lang: SupportedLanguage) => {
    setLanguage(lang);
  };

  const handleUpdateTarget = async (num: number) => {
    setSelectedTarget(num);
    await updateUserSankalp(num);
    Alert.alert('यशस्वी', `तुमचा दैनिक संकल्प ${num} जप करण्यात आला आहे.`);
  };

  const handleLogout = async () => {
    const confirmLogout = async () => {
      await logout();
      const parentNav = navigation.getParent();
      if (parentNav) {
        parentNav.replace('SplashOnboarding');
      } else {
        navigation.navigate('SplashOnboarding');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('तुम्हाला खरोखर बाहेर पडायचे आहे का? (Are you sure you want to log out?)')) {
        await confirmLogout();
      }
    } else {
      Alert.alert('बाहेर पडा', 'तुम्हाला खरोखर बाहेर पडायचे आहे का?', [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('logout'),
          style: 'destructive',
          onPress: confirmLogout,
        },
      ]);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.screenTitle}>⚙️ {t('settings')}</Text>

      {/* User Profile Navigation Card */}
      <TouchableOpacity
        style={styles.profileNavCard}
        onPress={() => {
          const parentNav = navigation.getParent();
          if (parentNav) {
            parentNav.navigate('UserProfile');
          } else {
            navigation.navigate('UserProfile');
          }
        }}
      >
        <View style={styles.profileNavLeft}>
          <View style={styles.profileNavAvatar}>
            <Text style={styles.profileNavAvatarText}>
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : '👤'}
            </Text>
          </View>
          <View>
            <Text style={styles.profileNavName}>{user?.full_name || 'भक्त राम'}</Text>
            <Text style={styles.profileNavSub}>प्रोफाइल माहिती पहा व संपादित करा (View & Edit Profile)</Text>
          </View>
        </View>
        <Text style={styles.profileNavArrow}>▶</Text>
      </TouchableOpacity>

      {/* Admin Portal Shortcut Card */}
      <TouchableOpacity
        style={styles.adminNavCard}
        onPress={() => {
          const parentNav = navigation.getParent();
          if (parentNav) {
            parentNav.navigate('AdminDashboard');
          } else {
            navigation.navigate('AdminDashboard');
          }
        }}
      >
        <Text style={styles.adminNavText}>🔐 एडमिन पोर्टल व डेटा एक्सपोर्ट (Admin & Excel Export)</Text>
        <Text style={styles.adminNavArrow}>▶</Text>
      </TouchableOpacity>

      {/* Spiritual Wisdom & 10 Offences Shortcut Card */}
      <TouchableOpacity
        style={styles.spiritualNavCard}
        onPress={() => {
          const parentNav = navigation.getParent();
          if (parentNav) {
            parentNav.navigate('SpiritualContent');
          } else {
            navigation.navigate('SpiritualContent');
          }
        }}
      >
        <View style={styles.profileNavLeft}>
          <Text style={{ fontSize: 24, marginRight: 12 }}>📖</Text>
          <View>
            <Text style={styles.profileNavName}>दहा नाम-अपराध व नाम-महिमा</Text>
            <Text style={styles.profileNavSub}>नामजप करताना टाळावयाचे १० अपराध व आध्यात्मिक ज्ञान</Text>
          </View>
        </View>
        <Text style={styles.profileNavArrow}>▶</Text>
      </TouchableOpacity>

      {/* Language Switcher Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🌐 {t('changeLanguage')}</Text>
        <View style={styles.langRow}>
          {[
            { code: 'mr', name: 'मराठी' },
            { code: 'hi', name: 'हिंदी' },
            { code: 'en', name: 'English' },
          ].map((item) => (
            <TouchableOpacity
              key={item.code}
              style={[
                styles.langBtn,
                language === item.code && styles.activeLangBtn,
              ]}
              onPress={() => handleLanguageChange(item.code as SupportedLanguage)}
            >
              <Text
                style={[
                  styles.langBtnText,
                  language === item.code && styles.activeLangBtnText,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Daily Sankalp Target Modifier */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎯 {t('updateSankalp')}</Text>
        <View style={styles.sankalpRow}>
          {[100, 1000, 2500, 5000].map((num) => (
            <TouchableOpacity
              key={num}
              style={[
                styles.sankalpChip,
                selectedTarget === num && styles.activeSankalpChip,
              ]}
              onPress={() => handleUpdateTarget(num)}
            >
              <Text
                style={[
                  styles.sankalpChipText,
                  selectedTarget === num && styles.activeSankalpChipText,
                ]}
              >
                {num} जप
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Action Buttons: Logout & Delete Account */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutBtnText}>🚪 {t('logout')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => {
          setDeleteInputText('');
          setIsDeleteModalVisible(true);
        }}
      >
        <Text style={styles.deleteBtnText}>🗑️ {t('deleteAccount')}</Text>
      </TouchableOpacity>

      {/* Small Privacy Policy Button at Bottom */}
      <TouchableOpacity
        style={styles.privacyBtnFooter}
        onPress={() => setIsPrivacyModalVisible(true)}
      >
        <Text style={styles.privacyBtnFooterText}>🔒 {t('privacyPolicy')}</Text>
      </TouchableOpacity>

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        visible={isPrivacyModalVisible}
        onClose={() => setIsPrivacyModalVisible(false)}
      />

      {/* Delete User Account Confirmation Modal */}
      <Modal visible={isDeleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🚨 {t('deleteAccountConfirm')}</Text>
            <Text style={styles.modalWarningText}>{t('deleteAccountWarning')}</Text>

            <TextInput
              style={styles.modalInput}
              placeholder={t('typeDeletePermanently')}
              placeholderTextColor="#757575"
              value={deleteInputText}
              onChangeText={setDeleteInputText}
              autoCapitalize="characters"
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={[
                  styles.confirmDeleteBtn,
                  deleteInputText.trim() !== 'DELETE PERMANENTLY' && styles.disabledBtn,
                ]}
                disabled={deleteInputText.trim() !== 'DELETE PERMANENTLY'}
                onPress={async () => {
                  const success = await deleteUserAccount();
                  if (success) {
                    setIsDeleteModalVisible(false);
                    Alert.alert('खाते हटवले', 'तुमचे खाते यशस्वीपणे हटवले गेले आहे.');
                    const parentNav = navigation.getParent();
                    if (parentNav) {
                      parentNav.replace('SplashOnboarding');
                    } else {
                      navigation.navigate('SplashOnboarding');
                    }
                  }
                }}
              >
                <Text style={styles.confirmDeleteBtnText}>🗑️ खाते हटवा (Delete)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsDeleteModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>{t('cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 70,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 16,
  },
  profileNavCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  profileNavLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileNavAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  profileNavAvatarText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 20,
  },
  profileNavName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  profileNavSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  profileNavArrow: {
    fontSize: 14,
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  adminNavCard: {
    backgroundColor: COLORS.bgSaffronTint,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adminNavText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  adminNavArrow: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  spiritualNavCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
    ...SHADOWS.card,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 12,
  },
  langRow: {
    flexDirection: 'row',
    gap: 10,
  },
  langBtn: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeLangBtn: {
    backgroundColor: COLORS.bgGoldTint,
    borderColor: COLORS.goldDark,
  },
  langBtnText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  activeLangBtnText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  sankalpRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sankalpChip: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minWidth: '45%',
    alignItems: 'center',
  },
  activeSankalpChip: {
    backgroundColor: COLORS.bgSaffronTint,
    borderColor: COLORS.primary,
  },
  sankalpChipText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  activeSankalpChipText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  onlineIndicator: {
    backgroundColor: COLORS.success,
  },
  demoIndicator: {
    backgroundColor: COLORS.goldDark,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  statusDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  logoutBtn: {
    backgroundColor: '#FFF3E0',
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  logoutBtnText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
    fontSize: 15,
  },
  deleteBtn: {
    backgroundColor: '#FFEBEE',
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  deleteBtnText: {
    color: COLORS.danger,
    fontWeight: 'bold',
    fontSize: 15,
  },
  privacyBtnFooter: {
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 30,
  },
  privacyBtnFooterText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '92%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    ...SHADOWS.card,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.danger,
    textAlign: 'center',
    marginBottom: 10,
  },
  modalWarningText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 18,
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: '#FAF7F0',
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 16,
    fontWeight: 'bold',
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  confirmDeleteBtn: {
    flex: 1,
    backgroundColor: COLORS.danger,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    backgroundColor: '#BDBDBD',
  },
  confirmDeleteBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  modalCancelBtnText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 13,
    textAlign: 'center',
  },
});
