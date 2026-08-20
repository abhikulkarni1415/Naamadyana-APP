import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import * as Haptics from 'expo-haptics';

interface CircularCounterProps {
  count: number;
  onIncrement: (amount?: number) => void;
  onDecrement: (amount?: number) => void;
}

export const CircularCounter: React.FC<CircularCounterProps> = ({
  count,
  onIncrement,
  onDecrement,
}) => {
  const { t } = useLanguage();

  const handlePlus = (amount = 1) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onIncrement(amount);
  };

  const handleMinus = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onDecrement(1);
  };

  return (
    <View style={styles.container}>
      {/* Main Counter Ring */}
      <View style={styles.outerCircle}>
        <TouchableOpacity
          style={styles.innerCircle}
          activeOpacity={0.85}
          onPress={() => handlePlus(1)}
        >
          <Text style={styles.countText}>{count}</Text>
          <Text style={styles.subText}>{t('sessionCount')}</Text>
          <Text style={styles.tapPrompt}>{t('tapToCount')}</Text>
        </TouchableOpacity>
      </View>

      {/* Flanking Large Increment/Decrement Control Buttons */}
      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.controlBtn, styles.minusBtn]}
          onPress={handleMinus}
          activeOpacity={0.7}
        >
          <Text style={styles.controlBtnText}>- 1</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, styles.plusBtn]}
          onPress={() => handlePlus(1)}
          activeOpacity={0.7}
        >
          <Text style={styles.controlBtnText}>+ 1</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Mala Batch Counters (+108, +1008) */}
      <View style={styles.malaRow}>
        <TouchableOpacity
          style={styles.malaChip}
          onPress={() => handlePlus(108)}
          activeOpacity={0.7}
        >
          <Text style={styles.malaChipText}>+108 (१ माळ)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.malaChip}
          onPress={() => handlePlus(1008)}
          activeOpacity={0.7}
        >
          <Text style={styles.malaChipText}>+1008 (१० माळा)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  outerCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.bgGoldTint,
    borderWidth: 6,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  innerCircle: {
    width: 196,
    height: 196,
    borderRadius: 98,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  countText: {
    fontSize: 52,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
  },
  subText: {
    fontSize: 13,
    color: COLORS.goldLight,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  tapPrompt: {
    fontSize: 11,
    color: '#FFE0B2',
    marginTop: 4,
    fontStyle: 'italic',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '80%',
    marginTop: 24,
  },
  controlBtn: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 30,
    minWidth: 110,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.button,
  },
  minusBtn: {
    backgroundColor: '#8D6E63',
  },
  plusBtn: {
    backgroundColor: COLORS.primaryDark,
  },
  controlBtnText: {
    color: COLORS.textWhite,
    fontSize: 22,
    fontWeight: 'bold',
  },
  malaRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  malaChip: {
    backgroundColor: COLORS.bgSaffronTint,
    borderWidth: 1.5,
    borderColor: COLORS.goldDark,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  malaChipText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: 'bold',
  },
});
