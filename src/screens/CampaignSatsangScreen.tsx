import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import { CampaignProgressScreen } from './CampaignProgressScreen';
import { SatsangGroupScreen } from './SatsangGroupScreen';

export const CampaignSatsangScreen: React.FC = () => {
  const [activeSegment, setActiveSegment] = useState<'campaign' | 'satsang'>('campaign');

  return (
    <View style={styles.container}>
      {/* Top Segment Controller */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeSegment === 'campaign' && styles.activeSegmentBtn]}
          onPress={() => setActiveSegment('campaign')}
        >
          <Text
            style={[styles.segmentText, activeSegment === 'campaign' && styles.activeSegmentText]}
          >
            🚩 १५ कोटी मोहीम
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, activeSegment === 'satsang' && styles.activeSegmentBtn]}
          onPress={() => setActiveSegment('satsang')}
        >
          <Text
            style={[styles.segmentText, activeSegment === 'satsang' && styles.activeSegmentText]}
          >
            👥 सत्संग कार्यक्रम
          </Text>
        </TouchableOpacity>
      </View>

      {/* Render Active View */}
      <View style={styles.contentView}>
        {activeSegment === 'campaign' ? <CampaignProgressScreen /> : <SatsangGroupScreen />}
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
