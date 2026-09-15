import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, useWindowDimensions } from 'react-native';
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
  const { width } = useWindowDimensions();

  // Dynamic responsive sizing for all phone resolutions & tablets
  const outerCircleSize = Math.min(width * 0.55, 220);
  const innerCircleSize = outerCircleSize - 22;
  const countFontSize = outerCircleSize * 0.22;

  const handlePlus = (amount = 100) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onIncrement(amount);
  };

  const handleMinus = (amount = 100) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onDecrement(amount);
  };

  // Business Rule: 1 Maal = 100 Jap
  const calculatedMalas = (count / 100).toFixed(1);

  return (
    <View style={styles.container}>
      {/* Main Counter Ring */}
      <View
        style={[
          styles.outerCircle,
          {
            width: outerCircleSize,
            height: outerCircleSize,
            borderRadius: outerCircleSize / 2,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.innerCircle,
            {
              width: innerCircleSize,
              height: innerCircleSize,
              borderRadius: innerCircleSize / 2,
            },
          ]}
          activeOpacity={0.85}
          onPress={() => handlePlus(100)}
        >
          <Text style={[styles.countText, { fontSize: countFontSize }]}>{count}</Text>
          <Text style={styles.subText}>
            ({count >= 100 ? `${calculatedMalas} माळ` : t('sessionCount')})
          </Text>
          <Text style={styles.tapPrompt}>+१ माळ (+१००) साठी दाबा</Text>
        </TouchableOpacity>
      </View>

      {/* Flanking Large Increment/Decrement Control Buttons (+100 / -100) */}
      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.controlBtn, styles.minusBtn]}
          onPress={() => handleMinus(100)}
          activeOpacity={0.7}
        >
          <Text style={styles.controlBtnText}>- १ माळ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, styles.plusBtn]}
          onPress={() => handlePlus(100)}
          activeOpacity={0.7}
        >
          <Text style={styles.controlBtnText}>+ १ माळ</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Mala Batch Counters (+100, +1000) */}
      <View style={styles.malaRow}>
        <TouchableOpacity
          style={styles.malaChip}
          onPress={() => handlePlus(100)}
          activeOpacity={0.7}
        >
          <Text style={styles.malaChipText}>+100 (१ माळ)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.malaChip}
          onPress={() => handlePlus(1000)}
          activeOpacity={0.7}
        >
          <Text style={styles.malaChipText}>+1000 (१० माळा)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  outerCircle: {
    backgroundColor: COLORS.bgGoldTint,
    borderWidth: 6,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  innerCircle: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  countText: {
    fontSize: 48,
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
    marginTop: 14,
  },
  controlBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    minWidth: 105,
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
    fontSize: 20,
    fontWeight: 'bold',
  },
  malaRow: {
    flexDirection: 'row',
    marginTop: 10,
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
