import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, Image } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';
import { isDemoMode } from '../config/firebase';

interface ProfileHeaderProps {
  onAddFamilyMemberPress?: () => void;
  onUserProfilePress?: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  onAddFamilyMemberPress,
  onUserProfilePress,
}) => {
  const { user } = useAuth();
  const { activeProfileId, activeProfileName, setActiveProfile, dependents } = useJap();
  const { t } = useLanguage();
  const [modalVisible, setModalVisible] = useState(false);

  const profilesList = [
    { id: 'primary', name: user?.full_name ? `${user.full_name} (${t('myself')})` : t('myself') },
    ...dependents.map((dep) => ({ id: dep.dependent_id, name: dep.name })),
  ];

  const handleSelect = (id: string, name: string) => {
    setActiveProfile(id, name);
    setModalVisible(false);
  };

  return (
    <View style={styles.headerContainer}>
      <View style={styles.topRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onUserProfilePress && onUserProfilePress()}
        >
          <Text style={styles.greetingText}>॥ {t('greeting')} ॥</Text>
          <Text style={styles.nameText}>{user?.full_name || 'भक्त राम'}</Text>
        </TouchableOpacity>

        {/* Backend Status Badge */}
        <View style={[styles.statusBadge, isDemoMode ? styles.demoBadge : styles.onlineBadge]}>
          <Text style={styles.statusText}>{isDemoMode ? 'OFFLINE' : 'ONLINE'}</Text>
        </View>
      </View>

      {/* Profile Selector Button */}
      <View style={styles.profileSelectRow}>
        <Text style={styles.selectLabel}>{t('selectProfile')}</Text>
        <TouchableOpacity style={styles.dropdownBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.dropdownText} numberOfLines={1}>
            👤 {activeProfileName} ▼
          </Text>
        </TouchableOpacity>
      </View>

      {/* Profile Switcher Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('selectProfile')}</Text>
            <FlatList
              data={profilesList}
              keyExtractor={(item) => item.id}
              renderItem={({ item }: { item: { id: string; name: string } }) => (
                <TouchableOpacity
                  style={[
                    styles.profileItem,
                    activeProfileId === item.id && styles.activeProfileItem,
                  ]}
                  onPress={() => handleSelect(item.id, item.name)}
                >
                  <Text style={[styles.profileItemText, activeProfileId === item.id && styles.activeText]}>
                    {activeProfileId === item.id ? '✓ ' : '  '}{item.name}
                  </Text>
                </TouchableOpacity>
              )}
            />

            {onAddFamilyMemberPress && (
              <TouchableOpacity
                style={styles.addFamilyBtn}
                onPress={() => {
                  setModalVisible(false);
                  onAddFamilyMemberPress();
                }}
              >
                <Text style={styles.addFamilyBtnText}>{t('addFamilyMember')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: COLORS.primary,
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingText: {
    color: COLORS.goldLight,
    fontSize: 14,
    fontWeight: '600',
  },
  nameText: {
    color: COLORS.textWhite,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 2,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  onlineBadge: {
    backgroundColor: COLORS.success,
  },
  demoBadge: {
    backgroundColor: COLORS.goldDark,
  },
  statusText: {
    color: COLORS.textWhite,
    fontSize: 10,
    fontWeight: 'bold',
  },
  profileSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectLabel: {
    color: COLORS.bgGoldTint,
    fontSize: 13,
    fontWeight: '500',
  },
  dropdownBtn: {
    backgroundColor: COLORS.bgCard,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    maxWidth: '60%',
  },
  dropdownText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '90%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 20,
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 16,
    textAlign: 'center',
  },
  profileItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  activeProfileItem: {
    backgroundColor: COLORS.bgSaffronTint,
  },
  profileItemText: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  activeText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  headerLogoImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
    marginRight: 10,
  },
  profileBadgeTouch: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addFamilyBtn: {
    marginTop: 16,
    backgroundColor: COLORS.gold,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  addFamilyBtnText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    fontSize: 14,
  },
});
