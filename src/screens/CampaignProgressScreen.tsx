import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';

export const CampaignProgressScreen: React.FC = () => {
  const { globalCampaignTotal, metrics } = useJap();
  const { t } = useLanguage();

  const GRAND_TARGET = 150000000; // 15 Crore
  const overallPercentage = ((globalCampaignTotal / GRAND_TARGET) * 100).toFixed(2);
  const personalPercentage =
    globalCampaignTotal > 0
      ? ((metrics.totalCumulativeJap / globalCampaignTotal) * 100).toFixed(2)
      : '0.00';

  const milestones = [
    { target: '१ लाख (1 Lakh)', count: 100000, achieved: metrics.totalCumulativeJap >= 100000 },
    { target: '१० लाख (10 Lakh)', count: 1000000, achieved: metrics.totalCumulativeJap >= 1000000 },
    { target: '१ कोटी (1 Crore)', count: 10000000, achieved: metrics.totalCumulativeJap >= 10000000 },
    { target: '१५ कोटी (15 Crore Target)', count: 150000000, achieved: globalCampaignTotal >= 150000000 },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header Banner */}
      <View style={styles.headerBox}>
        <Text style={styles.headerSymbol}>🚩</Text>
        <Text style={styles.headerTitle}>{t('campaignTitle')}</Text>
        <Text style={styles.grandTargetText}>{t('grandTarget')}</Text>
      </View>

      {/* Progress Ring / Gauge Box */}
      <View style={styles.progressBox}>
        <View style={styles.progressCircle}>
          <Text style={styles.percentNumber}>{overallPercentage}%</Text>
          <Text style={styles.percentSub}>मोहीम प्रगती</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{t('totalContributed')}</Text>
          <Text style={styles.totalValue}>{globalCampaignTotal.toLocaleString()} जप</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{t('yourContribution')}</Text>
          <Text style={styles.personalValue}>
            {metrics.totalCumulativeJap.toLocaleString()} जप ({personalPercentage}%)
          </Text>
        </View>
      </View>

      {/* Milestone Badges Section */}
      <View style={styles.milestoneSection}>
        <Text style={styles.sectionTitle}>🏆 {t('milestones')}</Text>
        {milestones.map((m, idx) => (
          <View key={idx} style={[styles.milestoneCard, m.achieved && styles.achievedCard]}>
            <Text style={styles.badgeIcon}>{m.achieved ? '🎖️' : '🔒'}</Text>
            <View style={styles.milestoneInfo}>
              <Text style={styles.milestoneTitle}>{m.target}</Text>
              <Text style={styles.milestoneSub}>
                {m.achieved ? 'टप्पा गाठला! (Milestone Achieved)' : 'प्रगतीपथावर (In Progress)'}
              </Text>
            </View>
          </View>
        ))}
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
    padding: 20,
  },
  headerBox: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    ...SHADOWS.card,
  },
  headerSymbol: {
    fontSize: 40,
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
  },
  grandTargetText: {
    fontSize: 14,
    color: COLORS.goldLight,
    marginTop: 4,
    fontWeight: '600',
  },
  progressBox: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    marginBottom: 20,
    ...SHADOWS.card,
  },
  progressCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.bgGoldTint,
    borderWidth: 6,
    borderColor: COLORS.goldDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  percentNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  percentSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  totalRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  totalLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  personalValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  milestoneSection: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 12,
  },
  milestoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  achievedCard: {
    backgroundColor: COLORS.bgSaffronTint,
    borderColor: COLORS.goldDark,
  },
  badgeIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  milestoneInfo: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  milestoneSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
