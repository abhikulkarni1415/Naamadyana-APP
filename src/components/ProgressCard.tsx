import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';

interface ProgressCardProps {
  currentJap: number;
  targetJap: number;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({ currentJap, targetJap }) => {
  const { t } = useLanguage();
  const percentage = Math.min(100, Math.round((currentJap / Math.max(1, targetJap)) * 100));

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t('sankalpProgress')}</Text>
        <Text style={styles.percentText}>{percentage}%</Text>
      </View>

      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${percentage}%` }]} />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.label}>
          {t('japDone')}: <Text style={styles.boldValue}>{currentJap}</Text>
        </Text>
        <Text style={styles.label}>
          {t('target')}: <Text style={styles.boldValue}>{targetJap}</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  percentText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.goldDark,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: '#FFE0B2',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  label: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  boldValue: {
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
});
