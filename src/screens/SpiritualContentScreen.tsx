import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { TEN_NAAM_APARADH } from '../constants/spiritualData';
import { useLanguage } from '../context/LanguageContext';

export const SpiritualContentScreen: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header Banner */}
      <View style={styles.headerBox}>
        <Text style={styles.headerSymbol}>📿</Text>
        <Text style={styles.headerTitle}>{t('spiritualTitle')}</Text>
        <Text style={styles.headerSub}>{t('readCarefully')}</Text>
      </View>

      {/* 10 Offenses List Cards */}
      {TEN_NAAM_APARADH.map((item) => {
        const title =
          language === 'mr' ? item.title_mr : language === 'hi' ? item.title_hi : item.title_en;
        const desc =
          language === 'mr'
            ? item.description_mr
            : language === 'hi'
            ? item.description_hi
            : item.description_en;

        return (
          <View key={item.content_id} style={styles.card}>
            <View style={styles.numberBadge}>
              <Text style={styles.numberText}>{item.number}</Text>
            </View>

            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitle}>{title}</Text>
              <Text style={styles.cardDesc}>{desc}</Text>
            </View>
          </View>
        );
      })}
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
  },
  headerBox: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    ...SHADOWS.card,
  },
  headerSymbol: {
    fontSize: 36,
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.goldLight,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  numberBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.bgSaffronTint,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  numberText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  cardTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
});
