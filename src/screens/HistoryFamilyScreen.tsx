import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import { HistoryTrackingScreen } from './HistoryTrackingScreen';
import { FamilyProfilesScreen } from './FamilyProfilesScreen';

export const HistoryFamilyScreen: React.FC = () => {
  const [activeSegment, setActiveSegment] = useState<'history' | 'family'>('history');

  return (
    <View style={styles.container}>
      {/* Top Segment Controller */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeSegment === 'history' && styles.activeSegmentBtn]}
          onPress={() => setActiveSegment('history')}
        >
          <Text
            style={[styles.segmentText, activeSegment === 'history' && styles.activeSegmentText]}
          >
            📜 जप इतिहास (Log)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, activeSegment === 'family' && styles.activeSegmentBtn]}
          onPress={() => setActiveSegment('family')}
        >
          <Text
            style={[styles.segmentText, activeSegment === 'family' && styles.activeSegmentText]}
          >
            👨‍👩‍👧‍👦 कुटुंब प्रोफाइल
          </Text>
        </TouchableOpacity>
      </View>

      {/* Render Active View */}
      <View style={styles.contentView}>
        {activeSegment === 'history' ? <HistoryTrackingScreen /> : <FamilyProfilesScreen />}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 20,
  },
  activeSegmentBtn: {
    backgroundColor: COLORS.bgCard,
  },
  segmentText: {
    color: COLORS.bgGoldTint,
    fontSize: 13,
    fontWeight: 'bold',
  },
  activeSegmentText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  contentView: {
    flex: 1,
  },
});
