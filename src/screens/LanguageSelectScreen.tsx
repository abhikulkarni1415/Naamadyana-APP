import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { SupportedLanguage } from '../types';

export const STORAGE_KEY_LANG_SELECTED = '@naamyadnya_has_selected_language';

export const LanguageSelectScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { language, setLanguage, t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang);
  };

  const handleContinue = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEY_LANG_SELECTED, 'true');
    } catch (e) {
      console.warn('Failed to save language selection status', e);
    } finally {
      setIsLoading(false);
    }
    navigation.navigate('AuthProfile');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerSymbol}>🌐</Text>
          <Text style={styles.title}>{t('selectLanguage')}</Text>
          <Text style={styles.subtitle}>कृपया तुमची आवडती भाषा निवडा / Choose language</Text>
        </View>

        {/* Marathi Option */}
        <TouchableOpacity
          style={[styles.langCard, language === 'mr' && styles.selectedCard]}
          onPress={() => handleSelectLanguage('mr')}
          activeOpacity={0.8}
        >
          <View style={styles.cardRow}>
            <View>
              <Text style={[styles.langTitle, language === 'mr' && styles.selectedText]}>
                मराठी (Marathi)
              </Text>
              <Text style={styles.langSubtitle}>श्री राम नाम जप सेवा परिवार</Text>
            </View>
            <View style={styles.badgeContainer}>
              <Text style={styles.recommendedBadge}>{t('recommended')}</Text>
              <Text style={styles.radio}>{language === 'mr' ? '🔘' : '⚪'}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Hindi Option */}
        <TouchableOpacity
          style={[styles.langCard, language === 'hi' && styles.selectedCard]}
          onPress={() => handleSelectLanguage('hi')}
          activeOpacity={0.8}
        >
          <View style={styles.cardRow}>
            <View>
              <Text style={[styles.langTitle, language === 'hi' && styles.selectedText]}>
                हिंदी (Hindi)
              </Text>
              <Text style={styles.langSubtitle}>श्री राम नाम जप सेवा परिवार</Text>
            </View>
            <Text style={styles.radio}>{language === 'hi' ? '🔘' : '⚪'}</Text>
          </View>
        </TouchableOpacity>

        {/* English Option */}
        <TouchableOpacity
          style={[styles.langCard, language === 'en' && styles.selectedCard]}
          onPress={() => handleSelectLanguage('en')}
          activeOpacity={0.8}
        >
          <View style={styles.cardRow}>
            <View>
              <Text style={[styles.langTitle, language === 'en' && styles.selectedText]}>
                English
              </Text>
              <Text style={styles.langSubtitle}>Shri Ram Nam Jap Seva Parivar</Text>
            </View>
            <Text style={styles.radio}>{language === 'en' ? '🔘' : '⚪'}</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.continueBtn, isLoading && { opacity: 0.7 }]}
          onPress={handleContinue}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          {isLoading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color={COLORS.textWhite} />
              <Text style={styles.continueBtnText}>लोड होत आहे...</Text>
            </View>
          ) : (
            <Text style={styles.continueBtnText}>{t('continue')} ▶</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
    padding: 20,
    justifyContent: 'space-between',
  },
  scrollContent: {
    paddingTop: 30,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerSymbol: {
    fontSize: 44,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  langCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    ...SHADOWS.card,
  },
  selectedCard: {
    borderColor: COLORS.goldDark,
    backgroundColor: COLORS.bgGoldTint,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  langTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  selectedText: {
    color: COLORS.primaryDark,
  },
  langSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  badgeContainer: {
    alignItems: 'flex-end',
  },
  recommendedBadge: {
    backgroundColor: COLORS.primary,
    color: COLORS.textWhite,
    fontSize: 10,
    fontWeight: 'bold',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  radio: {
    fontSize: 20,
  },
  footer: {
    marginBottom: 16,
  },
  continueBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: 'center',
    ...SHADOWS.button,
  },
  continueBtnText: {
    color: COLORS.textWhite,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
