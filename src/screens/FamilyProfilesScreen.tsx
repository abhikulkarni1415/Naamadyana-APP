import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useJap } from '../context/JapContext';
import { useLanguage } from '../context/LanguageContext';
import { DependentMember } from '../types';

export const FamilyProfilesScreen: React.FC = () => {
  const { dependents, addDependent, editDependent } = useJap();
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('आई (Mother)');
  const [phone, setPhone] = useState('');

  // Editing Dependent Member State (Requirement #4)
  const [editingDep, setEditingDep] = useState<DependentMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editRel, setEditRel] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const relationshipsList = [
    'आई (Mother)',
    'वडील (Father)',
    'मुलगा / मुलगी (Child)',
    'पती / पत्नी (Spouse)',
    'आजी / आजोबा (Grandparent)',
    'इतर (Other)',
  ];

  const [nameError, setNameError] = useState('');

  const handleAdd = async () => {
    if (!name.trim()) {
      setNameError('⚠️ हे क्षेत्र भरणे आवश्यक आहे (सदस्याचे नाव)');
      return;
    }
    setNameError('');
    const success = await addDependent(name, relationship, phone);
    if (success) {
      setName('');
      setPhone('');
      Alert.alert('यशस्वी', 'कुटुंब सदस्य यशस्वीपणे जोडला गेला आहे!');
    }
  };

  const handleOpenEdit = (dep: DependentMember) => {
    setEditingDep(dep);
    setEditName(dep.name);
    setEditRel(dep.relationship);
    setEditPhone(dep.phone_number || '');
  };

  const handleSaveEdit = async () => {
    if (!editingDep) return;
    if (!editName.trim()) {
      Alert.alert('त्रुटी', 'कृपया सदस्याचे नाव प्रविष्ट करा.');
      return;
    }

    const success = await editDependent(
      editingDep.dependent_id,
      editName.trim(),
      editRel,
      editPhone.trim() || undefined
    );

    if (success) {
      setEditingDep(null);
      Alert.alert('यशस्वी', 'सदस्याची माहिती यशस्वीपणे अपडेट झाली आहे!');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.screenTitle}>👨‍👩‍👧‍👦 {t('familyTitle')}</Text>
      <Text style={styles.screenDesc}>{t('familyDesc')}</Text>

      {/* Add New Family Member Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>+ {t('addMember')}</Text>

        <Text style={styles.label}>👤 {t('memberName')} *</Text>
        <TextInput
          style={[styles.input, nameError ? { borderColor: COLORS.danger, backgroundColor: '#FFEBEE' } : null]}
          placeholder="उदा. सीताबाई भोसले"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (nameError) setNameError('');
          }}
        />
        {nameError ? <Text style={{ color: COLORS.danger, fontSize: 12, fontWeight: 'bold', marginTop: 4 }}>{nameError}</Text> : null}

        <Text style={styles.label}>🤝 {t('relationship')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.relRow}>
          {relationshipsList.map((rel) => (
            <TouchableOpacity
              key={rel}
              style={[styles.relChip, relationship === rel && styles.activeRelChip]}
              onPress={() => setRelationship(rel)}
            >
              <Text style={[styles.relChipText, relationship === rel && styles.activeRelText]}>
                {rel}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.label}>📱 {t('phoneOptional')}</Text>
        <TextInput
          style={styles.input}
          placeholder="उदा. 9876543210"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>{t('addMember')} ✓</Text>
        </TouchableOpacity>
      </View>

      {/* List of Registered Dependents */}
      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>नोंदणीकृत सदस्य ({dependents.length})</Text>
        {dependents.length === 0 ? (
          <Text style={styles.emptyText}>अद्याप कोणताही कुटुंब सदस्य जोडलेला नाही.</Text>
        ) : (
          dependents.map((dep) => (
            <View key={dep.dependent_id} style={styles.depCard}>
              <View style={styles.depAvatar}>
                <Text style={styles.avatarText}>👤</Text>
              </View>
              <View style={styles.depInfo}>
                <Text style={styles.depName}>{dep.name}</Text>
                <Text style={styles.depRel}>{dep.relationship}</Text>
                {dep.phone_number && <Text style={styles.depPhone}>📞 {dep.phone_number}</Text>}
              </View>
              
              {/* Requirement #4: Edit Family Member Button */}
              <TouchableOpacity style={styles.editMemberBtn} onPress={() => handleOpenEdit(dep)}>
                <Text style={styles.editMemberBtnText}>✏️ संपादित करा</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      {/* EDIT FAMILY MEMBER MODAL */}
      <Modal visible={!!editingDep} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>✏️ कुटुंब सदस्य माहिती अद्ययावत करा</Text>

            <Text style={styles.label}>👤 सदस्याचे नाव *</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
            />

            <Text style={styles.label}>🤝 नाते (Relationship)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.relRow}>
              {relationshipsList.map((rel) => (
                <TouchableOpacity
                  key={rel}
                  style={[styles.relChip, editRel === rel && styles.activeRelChip]}
                  onPress={() => setEditRel(rel)}
                >
                  <Text style={[styles.relChipText, editRel === rel && styles.activeRelText]}>
                    {rel}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>📱 मोबाईल (पर्यायी)</Text>
            <TextInput
              style={styles.input}
              keyboardType="phone-pad"
              value={editPhone}
              onChangeText={setEditPhone}
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveEdit}>
                <Text style={styles.saveModalBtnText}>💾 जतन करा (Save)</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelModalBtn} onPress={() => setEditingDep(null)}>
                <Text style={styles.cancelModalBtnText}>रद्द करा</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  screenDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FAF7F0',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  relRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  relChip: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeRelChip: {
    backgroundColor: COLORS.bgSaffronTint,
    borderColor: COLORS.primary,
  },
  relChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  activeRelText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 18,
    ...SHADOWS.button,
  },
  addBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 15,
  },
  listSection: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  depCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  depAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.bgGoldTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 22,
  },
  depInfo: {
    flex: 1,
  },
  depName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  depRel: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: '600',
    marginTop: 2,
  },
  depPhone: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  editMemberBtn: {
    backgroundColor: COLORS.bgGoldTint,
    borderWidth: 1,
    borderColor: COLORS.goldDark,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  editMemberBtnText: {
    color: COLORS.primaryDark,
    fontSize: 12,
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
    width: '92%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: 16,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  saveModalBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveModalBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 14,
  },
  cancelModalBtn: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelModalBtnText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
});
