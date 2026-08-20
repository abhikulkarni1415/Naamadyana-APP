import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { StatCard } from '../components/StatCard';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';
import { JapEntry } from '../types';

export const HistoryTrackingScreen: React.FC = () => {
  const { japEntries, metrics, editPastEntry } = useJap();
  const { t } = useLanguage();

  const [editingEntry, setEditingEntry] = useState<JapEntry | null>(null);
  const [newCountText, setNewCountText] = useState('');

  const handleOpenEdit = (entry: JapEntry) => {
    setEditingEntry(entry);
    setNewCountText(entry.session_count.toString());
  };

  const handleSaveEdit = async () => {
    if (!editingEntry) return;
    const num = parseInt(newCountText, 10);
    if (isNaN(num) || num < 0) {
      Alert.alert('त्रुटी / Error', 'Invalid count');
      return;
    }
    await editPastEntry(editingEntry.entry_id, num);
    setEditingEntry(null);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.screenTitle}>📿 {t('historyTitle')}</Text>

        {/* Top Summary Metric Cards */}
        <View style={styles.statsRow}>
          <StatCard title={t('thisWeek')} value={metrics.thisWeekJap} icon="📅" />
          <StatCard title={t('thisMonth')} value={metrics.thisMonthJap} icon="🗓️" />
          <StatCard
            title={t('totalCumulative')}
            value={metrics.totalCumulativeJap}
            icon="🚩"
            bgColor={COLORS.bgGoldTint}
          />
        </View>

        {/* Tabular Log Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 1.2 }]}>{t('date')}</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>{t('profile')}</Text>
          <Text style={[styles.th, { flex: 1 }]}>{t('count')}</Text>
          <Text style={[styles.th, { flex: 0.8, textAlign: 'center' }]}>{t('action')}</Text>
        </View>

        {/* Tabular Rows */}
        {japEntries.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>अद्याप कोणतीही नोंद आढळली नाही</Text>
          </View>
        ) : (
          japEntries.map((item) => (
            <View key={item.entry_id} style={styles.tableRow}>
              <Text style={[styles.td, { flex: 1.2 }]} numberOfLines={1}>
                {item.entry_date}
              </Text>
              <Text style={[styles.td, { flex: 1.5, fontWeight: '600' }]} numberOfLines={1}>
                {item.dependent_name || t('myself')}
              </Text>
              <Text style={[styles.td, { flex: 1, color: COLORS.primaryDark, fontWeight: 'bold' }]}>
                {item.session_count}
              </Text>
              <TouchableOpacity
                style={{ flex: 0.8, alignItems: 'center' }}
                onPress={() => handleOpenEdit(item)}
              >
                <Text style={styles.editBtn}>✏️ {t('edit')}</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Edit Entry Modal */}
      <Modal visible={!!editingEntry} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('editEntry')}</Text>
            <Text style={styles.modalSub}>
              {editingEntry?.entry_date} - {editingEntry?.dependent_name || t('myself')}
            </Text>

            <TextInput
              style={styles.editInput}
              keyboardType="number-pad"
              value={newCountText}
              onChangeText={setNewCountText}
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditingEntry(null)}>
                <Text style={styles.cancelBtnText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit}>
                <Text style={styles.saveBtnText}>{t('save')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
  },
  scrollContent: {
    padding: 16,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  th: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 13,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    alignItems: 'center',
  },
  td: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  editBtn: {
    fontSize: 12,
    color: COLORS.info,
    fontWeight: 'bold',
  },
  emptyBox: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '85%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  modalSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginVertical: 6,
  },
  editInput: {
    width: '100%',
    backgroundColor: '#FAF7F0',
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    borderRadius: 12,
    padding: 12,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 14,
    color: COLORS.primaryDark,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#E0E0E0',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
  },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
});
