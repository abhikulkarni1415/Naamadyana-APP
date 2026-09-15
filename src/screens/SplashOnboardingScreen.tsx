import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { STORAGE_KEY_LANG_SELECTED } from './LanguageSelectScreen';

export const SplashOnboardingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = async () => {
    setIsLoading(true);
    if (user) {
      navigation.replace('MainTabs');
      return;
    }

    try {
      const hasSelected = await AsyncStorage.getItem(STORAGE_KEY_LANG_SELECTED);
      if (hasSelected === 'true') {
        navigation.navigate('AuthProfile');
      } else {
        navigation.navigate('LanguageSelect');
      }
    } catch (e) {
      navigation.navigate('LanguageSelect');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Emblem / Logo Icon */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/app_logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.logoText}>नामयज्ञ</Text>
          <Text style={styles.tagline}>{t('appTagline')}</Text>
        </View>

        {/* Welcome Cards */}
        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeTitle}>{t('welcomeTitle')}</Text>
          <Text style={styles.welcomeSubtitle}>{t('welcomeSubtitle')}</Text>
        </View>

        {/* Feature Highlights */}
        <View style={styles.featureRow}>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>📿</Text>
            <Text style={styles.featureText}>जप मोजणी</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>👨‍👩‍👧‍👦</Text>
            <Text style={styles.featureText}>कुटुंब प्रोफाइल</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>🌐</Text>
            <Text style={styles.featureText}>३ भाषा</Text>
          </View>
        </View>
      </View>

      {/* Bottom Start Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.startBtn, isLoading && { opacity: 0.7 }]}
          onPress={handleStart}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          {isLoading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.startBtnText}>लोड होत आहे...</Text>
            </View>
          ) : (
            <Text style={styles.startBtnText}>{t('continue')} ▶</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'space-between',
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoImage: {
    width: 130,
    height: 130,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  logoText: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.goldLight,
    fontWeight: '600',
    marginTop: 4,
  },
  welcomeBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: COLORS.bgGoldTint,
    textAlign: 'center',
    lineHeight: 18,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  featureItem: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  featureIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  featureText: {
    color: COLORS.textWhite,
    fontSize: 11,
    fontWeight: '600',
  },
  footer: {
    marginBottom: 20,
  },
  startBtn: {
    backgroundColor: COLORS.gold,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    ...SHADOWS.button,
  },
  startBtnText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
