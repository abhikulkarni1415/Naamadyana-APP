import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';

interface DevotionalModalProps {
  visible: boolean;
  count: number;
  onClose: () => void;
}

export const DevotionalModal: React.FC<DevotionalModalProps> = ({ visible, count, onClose }) => {
  const { t } = useLanguage();

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.content}>
          {/* Spiritual Lotus / Om Symbol */}
          <View style={styles.symbolBadge}>
            <Text style={styles.symbolText}>🚩</Text>
          </View>

          <Text style={styles.title}>{t('arpanSuccessTitle')}</Text>
          <Text style={styles.countBadge}>+ {count} {t('count')}</Text>
          <Text style={styles.message}>{t('arpanSuccessMsg')}</Text>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>जय श्री राम (ठीक आहे)</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '85%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  symbolBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.bgGoldTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  symbolText: {
    fontSize: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: 8,
  },
  countBadge: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.success,
    backgroundColor: COLORS.successBg,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginVertical: 10,
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  closeBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 24,
    width: '100%',
    alignItems: 'center',
  },
  closeBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
