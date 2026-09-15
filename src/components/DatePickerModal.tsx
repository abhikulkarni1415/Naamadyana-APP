import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

interface DatePickerModalProps {
  visible: boolean;
  initialDate?: string; // YYYY-MM-DD
  onConfirm: (dateStr: string) => void;
  onCancel: () => void;
}

const MONTHS = [
  { label: 'जानेवारी (Jan)', value: '01' },
  { label: 'फेब्रुवारी (Feb)', value: '02' },
  { label: 'मार्च (Mar)', value: '03' },
  { label: 'एप्रिल (Apr)', value: '04' },
  { label: 'मे (May)', value: '05' },
  { label: 'जून (Jun)', value: '06' },
  { label: 'जुलै (Jul)', value: '07' },
  { label: 'ऑगस्ट (Aug)', value: '08' },
  { label: 'सप्टेंबर (Sep)', value: '09' },
  { label: 'ऑक्टोबर (Oct)', value: '10' },
  { label: 'नोव्हेंबर (Nov)', value: '11' },
  { label: 'डिसेंबर (Dec)', value: '12' },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1930 + 1 }, (_, i) => CURRENT_YEAR - i);
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  visible,
  initialDate,
  onConfirm,
  onCancel,
}) => {
  const [selectedYear, setSelectedYear] = useState<number>(1995);
  const [selectedMonth, setSelectedMonth] = useState<string>('05');
  const [selectedDay, setSelectedDay] = useState<string>('15');

  useEffect(() => {
    if (initialDate && initialDate.includes('-')) {
      const parts = initialDate.split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        if (!isNaN(y)) setSelectedYear(y);
        if (parts[1]) setSelectedMonth(parts[1].padStart(2, '0'));
        if (parts[2]) setSelectedDay(parts[2].padStart(2, '0'));
      }
    }
  }, [initialDate, visible]);

  const handleConfirm = () => {
    const formatted = `${selectedYear}-${selectedMonth}-${selectedDay}`;
    onConfirm(formatted);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>📅 जन्मतारीख निवडा (Select Date of Birth)</Text>
          <Text style={styles.previewText}>
            निवडलेली तारीख: {selectedDay}/{selectedMonth}/{selectedYear}
          </Text>

          <View style={styles.pickerRow}>
            {/* Day Column */}
            <View style={styles.columnContainer}>
              <Text style={styles.columnHeader}>दिवस (Day)</Text>
              <ScrollView style={styles.scrollList} nestedScrollEnabled>
                {DAYS.map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.itemBtn,
                      selectedDay === day && styles.activeItemBtn,
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text
                      style={[
                        styles.itemText,
                        selectedDay === day && styles.activeItemText,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Month Column */}
            <View style={[styles.columnContainer, { flex: 1.4 }]}>
              <Text style={styles.columnHeader}>महिना (Month)</Text>
              <ScrollView style={styles.scrollList} nestedScrollEnabled>
                {MONTHS.map((m) => (
                  <TouchableOpacity
                    key={m.value}
                    style={[
                      styles.itemBtn,
                      selectedMonth === m.value && styles.activeItemBtn,
                    ]}
                    onPress={() => setSelectedMonth(m.value)}
                  >
                    <Text
                      style={[
                        styles.itemText,
                        selectedMonth === m.value && styles.activeItemText,
                      ]}
                      numberOfLines={1}
                    >
                      {m.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Year Column */}
            <View style={styles.columnContainer}>
              <Text style={styles.columnHeader}>वर्ष (Year)</Text>
              <ScrollView style={styles.scrollList} nestedScrollEnabled>
                {YEARS.map((y) => (
                  <TouchableOpacity
                    key={y}
                    style={[
                      styles.itemBtn,
                      selectedYear === y && styles.activeItemBtn,
                    ]}
                    onPress={() => setSelectedYear(y)}
                  >
                    <Text
                      style={[
                        styles.itemText,
                        selectedYear === y && styles.activeItemText,
                      ]}
                    >
                      {y}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
              <Text style={styles.confirmBtnText}>✓ निश्चित करा (Confirm)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelBtnText}>रद्द करा (Cancel)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '95%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    maxHeight: '80%',
    ...SHADOWS.card,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: 4,
  },
  previewText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 14,
    backgroundColor: COLORS.bgSaffronTint,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 8,
    height: 220,
    marginBottom: 16,
  },
  columnContainer: {
    flex: 1,
    backgroundColor: '#FAF7F0',
    borderRadius: 12,
    padding: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  columnHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 4,
  },
  scrollList: {
    flex: 1,
  },
  itemBtn: {
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 4,
  },
  activeItemBtn: {
    backgroundColor: COLORS.primary,
  },
  itemText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  activeItemText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  confirmBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 15,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelBtnText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
});
