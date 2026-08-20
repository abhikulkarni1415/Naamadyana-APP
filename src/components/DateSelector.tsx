import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';

interface DateSelectorProps {
  selectedDate: string; // YYYY-MM-DD
  onDateChange: (date: string) => void;
}

export const DateSelector: React.FC<DateSelectorProps> = ({ selectedDate, onDateChange }) => {
  const { t } = useLanguage();
  const todayStr = new Date().toISOString().split('T')[0];

  const [calendarModalVisible, setCalendarModalVisible] = useState(false);

  // Month & Year state for calendar navigation
  const [viewYear, setViewYear] = useState<number>(() => {
    const d = new Date(selectedDate || todayStr);
    return d.getFullYear();
  });
  const [viewMonth, setViewMonth] = useState<number>(() => {
    const d = new Date(selectedDate || todayStr);
    return d.getMonth(); // 0-indexed
  });

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    onDateChange(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    const nextStr = d.toISOString().split('T')[0];
    if (nextStr <= todayStr) {
      onDateChange(nextStr);
    }
  };

  const isToday = selectedDate === todayStr;

  // Month navigation helpers
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    const monthStr = String(viewMonth + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const chosenDateStr = `${viewYear}-${monthStr}-${dayStr}`;

    if (chosenDateStr <= todayStr) {
      onDateChange(chosenDateStr);
      setCalendarModalVisible(false);
    }
  };

  // Generate calendar days grid
  const renderCalendarGrid = () => {
    const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const monthNames = [
      'जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून',
      'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'
    ];

    const weekDays = ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'];

    const cells: React.ReactNode[] = [];

    // Empty lead cells
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push(<View key={`empty-${i}`} style={styles.calendarCellEmpty} />);
    }

    // Day cells
    for (let day = 1; day <= daysInMonth; day++) {
      const monthStr = String(viewMonth + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const dateStr = `${viewYear}-${monthStr}-${dayStr}`;

      const isSelected = dateStr === selectedDate;
      const isCurrentToday = dateStr === todayStr;
      const isFuture = dateStr > todayStr;

      cells.push(
        <TouchableOpacity
          key={`day-${day}`}
          style={[
            styles.calendarCell,
            isSelected && styles.selectedCalendarCell,
            isCurrentToday && !isSelected && styles.todayCalendarCell,
            isFuture && styles.disabledCalendarCell,
          ]}
          disabled={isFuture}
          onPress={() => handleSelectDay(day)}
        >
          <Text
            style={[
              styles.calendarCellText,
              isSelected && styles.selectedCellText,
              isCurrentToday && !isSelected && styles.todayCellText,
              isFuture && styles.disabledCellText,
            ]}
          >
            {day}
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.calendarBody}>
        {/* Month Header Controls */}
        <View style={styles.calendarHeaderRow}>
          <TouchableOpacity style={styles.navMonthBtn} onPress={handlePrevMonth}>
            <Text style={styles.navMonthText}>◀</Text>
          </TouchableOpacity>

          <Text style={styles.monthYearTitle}>
            {monthNames[viewMonth]} {viewYear}
          </Text>

          <TouchableOpacity style={styles.navMonthBtn} onPress={handleNextMonth}>
            <Text style={styles.navMonthText}>▶</Text>
          </TouchableOpacity>
        </View>

        {/* Days of Week Header */}
        <View style={styles.weekDaysRow}>
          {weekDays.map((wd) => (
            <Text key={wd} style={styles.weekDayText}>
              {wd}
            </Text>
          ))}
        </View>

        {/* Date Tiles Grid */}
        <View style={styles.gridContainer}>{cells}</View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Previous Day Button */}
      <TouchableOpacity style={styles.arrowBtn} onPress={handlePrevDay}>
        <Text style={styles.arrowText}>◀</Text>
      </TouchableOpacity>

      {/* Main Date Display Button - Opens Calendar Picker Modal */}
      <TouchableOpacity
        style={styles.dateDisplay}
        onPress={() => {
          const d = new Date(selectedDate || todayStr);
          setViewYear(d.getFullYear());
          setViewMonth(d.getMonth());
          setCalendarModalVisible(true);
        }}
        activeOpacity={0.7}
      >
        <Text style={styles.dateText}>
          📅 {isToday ? `${t('today')} (${selectedDate})` : selectedDate} ▾
        </Text>
      </TouchableOpacity>

      {/* Next Day Button */}
      <TouchableOpacity
        style={[styles.arrowBtn, isToday && styles.arrowDisabled]}
        onPress={handleNextDay}
        disabled={isToday}
      >
        <Text style={[styles.arrowText, isToday && styles.arrowTextDisabled]}>▶</Text>
      </TouchableOpacity>

      {/* Calendar Picker Modal */}
      <Modal visible={calendarModalVisible} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setCalendarModalVisible(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>📅 दिनांक निवडा (Select Date)</Text>

            {renderCalendarGrid()}

            {/* Quick Action Buttons */}
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.todayShortcutBtn}
                onPress={() => {
                  onDateChange(todayStr);
                  setCalendarModalVisible(false);
                }}
              >
                <Text style={styles.todayShortcutText}>आज (Today)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setCalendarModalVisible(false)}
              >
                <Text style={styles.closeBtnText}>बंद करा (Close)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
    paddingHorizontal: 16,
  },
  arrowBtn: {
    backgroundColor: COLORS.bgSaffronTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  arrowDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
  },
  arrowText: {
    color: COLORS.primaryDark,
    fontSize: 16,
    fontWeight: 'bold',
  },
  arrowTextDisabled: {
    color: '#BDBDBD',
  },
  dateDisplay: {
    backgroundColor: COLORS.bgCard,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginHorizontal: 12,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    ...SHADOWS.card,
  },
  dateText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '94%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    ...SHADOWS.card,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: 14,
  },
  calendarBody: {
    marginBottom: 10,
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: COLORS.bgSaffronTint,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  navMonthBtn: {
    padding: 6,
  },
  navMonthText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  monthYearTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekDayText: {
    width: '14%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textMuted,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCellEmpty: {
    width: '14%',
    height: 40,
  },
  calendarCell: {
    width: '14%',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2,
    borderRadius: 10,
  },
  selectedCalendarCell: {
    backgroundColor: COLORS.primary,
  },
  todayCalendarCell: {
    backgroundColor: COLORS.bgGoldTint,
    borderWidth: 1,
    borderColor: COLORS.goldDark,
  },
  disabledCalendarCell: {
    opacity: 0.3,
  },
  calendarCellText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  selectedCellText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
  todayCellText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  disabledCellText: {
    color: '#BDBDBD',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 10,
  },
  todayShortcutBtn: {
    flex: 1,
    backgroundColor: COLORS.gold,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  todayShortcutText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  closeBtn: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  closeBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
