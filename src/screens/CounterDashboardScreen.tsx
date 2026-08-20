import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { ProfileHeader } from '../components/ProfileHeader';
import { DateSelector } from '../components/DateSelector';
import { CircularCounter } from '../components/CircularCounter';
import { ProgressCard } from '../components/ProgressCard';
import { DevotionalModal } from '../components/DevotionalModal';
import { useJap } from '../context/JapContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const CounterDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const {
    sessionCount,
    incrementCount,
    decrementCount,
    selectedDate,
    setSelectedDate,
    submitArpanCount,
    metrics,
  } = useJap();
  const { t } = useLanguage();

  const [modalVisible, setModalVisible] = useState(false);
  const [lastSubmittedCount, setLastSubmittedCount] = useState(0);

  const handleArpan = async () => {
    if (sessionCount <= 0) return;
    const submittedAmount = sessionCount;
    const success = await submitArpanCount();
    if (success) {
      setLastSubmittedCount(submittedAmount);
      setModalVisible(true);
    }
  };

  const handleAddFamilyMemberNav = () => {
    navigation.navigate('FamilyProfiles');
  };

  const targetJap = user?.sankalp_target_daily || 1008;

  return (
    <View style={styles.container}>
      {/* Devotional Top App Bar & Profile Switcher */}
      <ProfileHeader
        onAddFamilyMemberPress={handleAddFamilyMemberNav}
        onUserProfilePress={() => navigation.navigate('UserProfile')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Date Selector (Today / Backdate Missed Counts) */}
        <DateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />

        {/* Daily Sankalp Progress Bar */}
        <ProgressCard currentJap={metrics.todayJap + sessionCount} targetJap={targetJap} />

        {/* Central Circular Counter Component */}
        <CircularCounter
          count={sessionCount}
          onIncrement={incrementCount}
          onDecrement={decrementCount}
        />

        {/* "Arpan Kara" (अर्पण करा / Submit) Prominent Button */}
        <View style={styles.arpanBtnContainer}>
          <TouchableOpacity
            style={[styles.arpanBtn, sessionCount === 0 && styles.disabledArpanBtn]}
            onPress={handleArpan}
            disabled={sessionCount === 0}
            activeOpacity={0.85}
          >
            <Text style={styles.arpanBtnText}>🚩 {t('arpanKara')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Devotional Arpan Celebration Confirmation Modal */}
      <DevotionalModal
        visible={modalVisible}
        count={lastSubmittedCount}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  arpanBtnContainer: {
    paddingHorizontal: 24,
    marginTop: 10,
  },
  arpanBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.gold,
    ...SHADOWS.button,
  },
  disabledArpanBtn: {
    backgroundColor: '#BDBDBD',
    borderColor: '#E0E0E0',
  },
  arpanBtnText: {
    color: COLORS.textWhite,
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});
