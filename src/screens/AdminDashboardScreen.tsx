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
import { useAuth } from '../context/AuthContext';
import { useJap } from '../context/JapContext';
import { DevoteeUser, SatsangGroup } from '../types';
import { exportAppDataToXLSX } from '../utils/xlsxExporter';

export const AdminDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const { japEntries, metrics } = useJap();

  // Admin Auth state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Active Admin View Tab
  const [activeTab, setActiveTab] = useState<'devotees' | 'japs' | 'events'>('devotees');

  // Devotees Data State (Admin Editable)
  const [devoteeList, setDevoteeList] = useState<DevoteeUser[]>([
    {
      user_id: user?.user_id || 'user_9876543210',
      mobile_number: user?.mobile_number || '9876543210',
      full_name: user?.full_name || 'अजय भोसले (मुख्य)',
      address_city: user?.address_city || 'पुणे',
      date_of_birth: user?.date_of_birth || '1990-05-15',
      gender: user?.gender || 'Male',
      preferred_language: user?.preferred_language || 'mr',
      sankalp_target_daily: user?.sankalp_target_daily || 1008,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      user_id: 'user_9123456789',
      mobile_number: '9123456789',
      full_name: 'सुरेश पाटील',
      address_city: 'नाशिक',
      date_of_birth: '1985-08-20',
      gender: 'Male',
      preferred_language: 'mr',
      sankalp_target_daily: 2100,
      created_at: '2026-01-10T10:00:00.000Z',
      updated_at: '2026-01-10T10:00:00.000Z',
    },
    {
      user_id: 'user_9988776655',
      mobile_number: '9988776655',
      full_name: 'सुनिता देशपांडे',
      address_city: 'मुंबई',
      date_of_birth: '1992-12-05',
      gender: 'Female',
      preferred_language: 'mr',
      sankalp_target_daily: 5000,
      created_at: '2026-02-01T12:00:00.000Z',
      updated_at: '2026-02-01T12:00:00.000Z',
    },
  ]);

  // Sample Events Data
  const [eventList] = useState<SatsangGroup[]>([
    {
      group_id: 'group_1',
      name: 'राम नवमी अखंड श्री राम जय राम जय जय राम जप',
      is_public: true,
      event_type: 'Akhand Jap',
      frequency: 'One-time',
      start_date: '2026-04-01',
      end_date: '2026-04-02',
      organizer_name: 'पुणे राम सेवा मंडळ',
      organizer_phone: '9876543210',
      show_phone_privacy: true,
      total_jap_count: 510000,
      participant_count: 241,
      whatsapp_link: 'https://chat.whatsapp.com/ExampleRamJapGroup',
      location_map_link: 'https://maps.google.com/?q=Ram+Mandir+Pune',
      created_at: '2026-03-01T00:00:00.000Z',
    },
    {
      group_id: 'group_2',
      name: 'दैनिक संध्याकाळ सत्संग जप',
      is_public: true,
      event_type: 'Satsang',
      frequency: 'Daily',
      start_date: '2026-01-01',
      end_date: '2026-12-31',
      organizer_name: 'नाशिक भक्त समाज',
      organizer_phone: '9123456789',
      show_phone_privacy: false,
      total_jap_count: 1250000,
      participant_count: 580,
      whatsapp_link: 'https://chat.whatsapp.com/ExampleNashikSatsang',
      location_map_link: 'https://maps.google.com/?q=Nashik+Satsang+Hall',
      created_at: '2026-01-01T00:00:00.000Z',
    },
  ]);

  // Admin User Management Modal States
  const [isAddUserModalVisible, setIsAddUserModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<DevoteeUser | null>(null);

  // Form States for Add/Edit User
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formDob, setFormDob] = useState('');
  const [formGender, setFormGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [formSankalp, setFormSankalp] = useState('1008');

  // Admin Login Handler
  const handleAdminLogin = () => {
    const cleanId = adminId.trim().toLowerCase();
    const cleanPass = adminPassword.trim();

    if (
      (cleanId === 'admin' || cleanId === '9999999999' || cleanId === 'admin@naamyajna.org') &&
      (cleanPass === 'admin' || cleanPass === 'admin123' || cleanPass === '999999')
    ) {
      setAuthError('');
      setIsAdminLoggedIn(true);
    } else {
      setAuthError('⚠️ अवैध प्रशासक आयडी किंवा पासवर्ड (Invalid Admin Credentials)');
    }
  };

  // Open Add User Modal
  const handleOpenAddUserModal = () => {
    setFormName('');
    setFormMobile('');
    setFormCity('');
    setFormDob('');
    setFormGender('Male');
    setFormSankalp('1008');
    setIsAddUserModalVisible(true);
  };

  // Open Edit User Modal
  const handleOpenEditUserModal = (dev: DevoteeUser) => {
    setEditingUser(dev);
    setFormName(dev.full_name);
    setFormMobile(dev.mobile_number);
    setFormCity(dev.address_city);
    setFormDob(dev.date_of_birth || '');
    setFormGender(dev.gender || 'Male');
    setFormSankalp(String(dev.sankalp_target_daily || 1008));
  };

  // Save New User (Admin Requirement #2)
  const handleSaveNewUser = () => {
    if (!formName.trim() || !formMobile.trim()) {
      Alert.alert('त्रुटी', 'कृपया नाव व मोबाईल नंबर प्रविष्ट करा.');
      return;
    }

    const newUser: DevoteeUser = {
      user_id: `user_${Date.now()}`,
      mobile_number: formMobile.trim(),
      full_name: formName.trim(),
      address_city: formCity.trim() || 'पुणे',
      date_of_birth: formDob.trim() || null,
      gender: formGender,
      preferred_language: 'mr',
      sankalp_target_daily: parseInt(formSankalp, 10) || 1008,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setDevoteeList([newUser, ...devoteeList]);
    setIsAddUserModalVisible(false);
    Alert.alert('यशस्वी', 'नवीन भक्त खाते यशस्वीपणे जोडले गेले!');
  };

  // Save Edited User (Admin Requirement #2)
  const handleSaveEditedUser = () => {
    if (!editingUser) return;
    if (!formName.trim()) {
      Alert.alert('त्रुटी', 'कृपया नाव प्रविष्ट करा.');
      return;
    }

    const updated = devoteeList.map((d) => {
      if (d.user_id === editingUser.user_id) {
        return {
          ...d,
          full_name: formName.trim(),
          mobile_number: formMobile.trim(),
          address_city: formCity.trim(),
          date_of_birth: formDob.trim() || null,
          gender: formGender,
          sankalp_target_daily: parseInt(formSankalp, 10) || 1008,
          updated_at: new Date().toISOString(),
        };
      }
      return d;
    });

    setDevoteeList(updated);
    setEditingUser(null);
    Alert.alert('यशस्वी', 'भक्त प्रोफाइल अपडेट झाली आहे!');
  };

  // Remove / Delete User (Admin Requirement #2)
  const handleDeleteUser = (userId: string, userName: string) => {
    const confirmDelete = () => {
      setDevoteeList(devoteeList.filter((d) => d.user_id !== userId));
      Alert.alert('यशस्वी', `भक्त '${userName}' खाते काढून टाकण्यात आले आहे.`);
    };

    Alert.alert(
      'खाते काढून टाका',
      `तुम्हाला खरोखर भक्त '${userName}' याचे खाते हटवायचे आहे का?`,
      [
        { text: 'रद्द करा', style: 'cancel' },
        { text: 'काढून टाका', style: 'destructive', onPress: confirmDelete },
      ]
    );
  };

  // Export All Data to XLSX
  const handleExportXLSX = () => {
    const success = exportAppDataToXLSX(devoteeList, japEntries, eventList);
    if (success) {
      Alert.alert(
        '📊 एक्सेल एक्सपोर्ट यशस्वी',
        'सर्व भक्त डेटा, जप नोंदी व सत्संग कार्यक्रमांचे रिपोर्ट्स एक्सेल (.xlsx) फाईलमध्ये जनरेट झाले आहेत!'
      );
    } else {
      Alert.alert('त्रुटी', 'एक्सेल फाईल जनरेट करताना अडचण आली.');
    }
  };

  return (
    <View style={styles.container}>
      {!isAdminLoggedIn ? (
        /* ADMIN LOGIN SCREEN */
        <ScrollView contentContainerStyle={styles.loginScroll}>
          <View style={styles.loginCard}>
            <Text style={styles.loginSymbol}>🔐</Text>
            <Text style={styles.loginTitle}>नामयज्ञ प्रशासक पोर्टल (Admin Portal)</Text>
            <Text style={styles.loginSubtitle}>
              डिफॉल्ट आयडी: `admin` | पासवर्ड: `admin123`
            </Text>

            <Text style={styles.label}>👤 प्रशासक आयडी (Admin ID / Phone) *</Text>
            <TextInput
              style={styles.input}
              placeholder="admin किंवा 9999999999"
              value={adminId}
              onChangeText={(text) => {
                setAdminId(text);
                if (authError) setAuthError('');
              }}
              autoCapitalize="none"
            />

            <Text style={styles.label}>🔑 पासवर्ड (Password) *</Text>
            <TextInput
              style={styles.input}
              placeholder="admin123"
              secureTextEntry
              value={adminPassword}
              onChangeText={(text) => {
                setAdminPassword(text);
                if (authError) setAuthError('');
              }}
            />

            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

            <TouchableOpacity style={styles.loginBtn} onPress={handleAdminLogin}>
              <Text style={styles.loginBtnText}>प्रशासक लॉगिन (Login as Admin) ▶</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backBtnText}>← मुख्य ॲपवर परत जा</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        /* ADMIN DASHBOARD PANEL */
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Top Admin Header Bar */}
          <View style={styles.adminHeader}>
            <View>
              <Text style={styles.adminHeaderTitle}>🚩 नामयज्ञ - प्रशासक डॅशबोर्ड</Text>
              <Text style={styles.adminHeaderSub}>सर्व भक्त डेटा व्यवस्थापन व नियंत्रण</Text>
            </View>
            <TouchableOpacity
              style={styles.adminLogoutBtn}
              onPress={() => setIsAdminLoggedIn(false)}
            >
              <Text style={styles.adminLogoutText}>बाहेर पडा</Text>
            </TouchableOpacity>
          </View>

          {/* Metrics Summary Cards */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{devoteeList.length}</Text>
              <Text style={styles.statLabel}>एकूण भक्त</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{metrics.totalCumulativeJap.toLocaleString()}</Text>
              <Text style={styles.statLabel}>एकूण अर्पित जप</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{eventList.length}</Text>
              <Text style={styles.statLabel}>सत्संग कार्यक्रम</Text>
            </View>
          </View>

          {/* Action Row: Export XLSX & Add User */}
          <View style={styles.adminActionRow}>
            <TouchableOpacity style={styles.addUserBtn} onPress={handleOpenAddUserModal}>
              <Text style={styles.addUserBtnText}>+ नवीन भक्त जोडा</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.exportXlsxBtn} onPress={handleExportXLSX}>
              <Text style={styles.exportXlsxBtnText}>📊 Excel (.xlsx) एक्सपोर्ट</Text>
            </TouchableOpacity>
          </View>

          {/* Tab Switcher */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'devotees' && styles.activeTabItem]}
              onPress={() => setActiveTab('devotees')}
            >
              <Text style={[styles.tabText, activeTab === 'devotees' && styles.activeTabText]}>
                👥 भक्त ({devoteeList.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'japs' && styles.activeTabItem]}
              onPress={() => setActiveTab('japs')}
            >
              <Text style={[styles.tabText, activeTab === 'japs' && styles.activeTabText]}>
                📜 जप नोंदी ({japEntries.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'events' && styles.activeTabItem]}
              onPress={() => setActiveTab('events')}
            >
              <Text style={[styles.tabText, activeTab === 'events' && styles.activeTabText]}>
                🚩 कार्यक्रम ({eventList.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* TAB 1: DEVOTEES MANAGEMENT TABLE (Add / Edit / Delete User) */}
          {activeTab === 'devotees' && (
            <View style={styles.tableCard}>
              <View style={styles.tableHeaderRow}>
                <Text style={styles.tableTitle}>👥 नोंदणीकृत भक्त यादी</Text>
                <TouchableOpacity onPress={handleOpenAddUserModal}>
                  <Text style={styles.addInlineLink}>+ भक्त जोडा</Text>
                </TouchableOpacity>
              </View>

              {devoteeList.map((dev) => (
                <View key={dev.user_id} style={styles.dataRow}>
                  <View style={styles.dataRowHeader}>
                    <Text style={styles.rowTitle}>{dev.full_name}</Text>
                    <Text style={styles.rowBadge}>{dev.sankalp_target_daily} जप/दिवस</Text>
                  </View>
                  <Text style={styles.rowDetail}>📱 मोबाईल: +91 {dev.mobile_number}</Text>
                  <Text style={styles.rowDetail}>
                    🏙️ शहर: {dev.address_city} | 📅 जन्मतारीख: {dev.date_of_birth || 'नमुद नाही'}
                  </Text>
                  <Text style={styles.rowDetail}>
                    🚻 लिंग: {dev.gender} | 🌐 भाषा: {dev.preferred_language}
                  </Text>

                  {/* Admin User Action Buttons (Edit & Delete) */}
                  <View style={styles.userManagementBtnRow}>
                    <TouchableOpacity
                      style={styles.userEditBtn}
                      onPress={() => handleOpenEditUserModal(dev)}
                    >
                      <Text style={styles.userEditBtnText}>✏️ संपादित करा</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.userDeleteBtn}
                      onPress={() => handleDeleteUser(dev.user_id, dev.full_name)}
                    >
                      <Text style={styles.userDeleteBtnText}>🗑️ काढून टाका</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* TAB 2: JAP SUBMISSIONS LOG */}
          {activeTab === 'japs' && (
            <View style={styles.tableCard}>
              <Text style={styles.tableTitle}>📜 सर्व जप अर्पण इतिहास नोंदी</Text>
              {japEntries.length === 0 ? (
                <Text style={styles.emptyText}>अद्याप कोणत्याही नोंदी उपलब्ध नाहीत.</Text>
              ) : (
                japEntries.map((entry) => (
                  <View key={entry.entry_id} style={styles.dataRow}>
                    <View style={styles.dataRowHeader}>
                      <Text style={styles.rowTitle}>
                        {entry.dependent_name || 'मुख्य खातेदार (Self)'}
                      </Text>
                      <Text style={styles.countBadge}>{entry.session_count.toLocaleString()} जप</Text>
                    </View>
                    <Text style={styles.rowDetail}>📅 दिनांक: {entry.entry_date}</Text>
                    <Text style={styles.rowDetail}>
                      ⚡ मोड: {entry.synced_from_offline ? 'ऑफलाईन सिंग्क' : 'थेट ऑनलाईन'}
                    </Text>
                  </View>
                ))
              )}
            </View>
          )}

          {/* TAB 3: SATSANG EVENTS TABLE */}
          {activeTab === 'events' && (
            <View style={styles.tableCard}>
              <Text style={styles.tableTitle}>🚩 सर्व सत्संग व समूह जप कार्यक्रम</Text>
              {eventList.map((ev) => (
                <View key={ev.group_id} style={styles.dataRow}>
                  <View style={styles.dataRowHeader}>
                    <Text style={styles.rowTitle}>{ev.name}</Text>
                    <Text style={styles.rowBadge}>{ev.event_type}</Text>
                  </View>
                  <Text style={styles.rowDetail}>
                    आयोजक: {ev.organizer_name} (📞 {ev.organizer_phone})
                  </Text>
                  <Text style={styles.rowDetail}>
                    सहभागी भक्त: {ev.participant_count} | एकूण जप: {ev.total_jap_count.toLocaleString()}
                  </Text>
                  {ev.whatsapp_link && (
                    <Text style={styles.rowLinkText}>💬 WhatsApp: {ev.whatsapp_link}</Text>
                  )}
                  {ev.location_map_link && (
                    <Text style={styles.rowLinkText}>📍 Location: {ev.location_map_link}</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* ADD USER MODAL */}
          <Modal visible={isAddUserModalVisible} transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>+ नवीन भक्त खाते जोडा (Add User)</Text>

                <Text style={styles.label}>👤 पूर्ण नाव *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="उदा. अमित पाटील"
                  value={formName}
                  onChangeText={setFormName}
                />

                <Text style={styles.label}>📱 मोबाईल नंबर *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="10 अंकी मोबाईल नंबर"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={formMobile}
                  onChangeText={setFormMobile}
                />

                <Text style={styles.label}>🏙️ गाव/शहर</Text>
                <TextInput
                  style={styles.input}
                  placeholder="उदा. पुणे"
                  value={formCity}
                  onChangeText={setFormCity}
                />

                <Text style={styles.label}>📅 जन्मतारीख (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="उदा. 1995-05-15"
                  value={formDob}
                  onChangeText={setFormDob}
                />

                <Text style={styles.label}>🎯 दैनिक संकल्प जपसंख्या</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1008"
                  keyboardType="number-pad"
                  value={formSankalp}
                  onChangeText={setFormSankalp}
                />

                <View style={styles.modalBtnRow}>
                  <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveNewUser}>
                    <Text style={styles.saveModalBtnText}>जतन करा (Save)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelModalBtn}
                    onPress={() => setIsAddUserModalVisible(false)}
                  >
                    <Text style={styles.cancelModalBtnText}>रद्द करा</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* EDIT USER MODAL */}
          <Modal visible={!!editingUser} transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>✏️ भक्त खाते संपादित करा (Edit User)</Text>

                <Text style={styles.label}>👤 पूर्ण नाव *</Text>
                <TextInput
                  style={styles.input}
                  value={formName}
                  onChangeText={setFormName}
                />

                <Text style={styles.label}>📱 मोबाईल नंबर</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="phone-pad"
                  value={formMobile}
                  onChangeText={setFormMobile}
                />

                <Text style={styles.label}>🏙️ गाव/शहर</Text>
                <TextInput
                  style={styles.input}
                  value={formCity}
                  onChangeText={setFormCity}
                />

                <Text style={styles.label}>📅 जन्मतारीख (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={formDob}
                  onChangeText={setFormDob}
                />

                <Text style={styles.label}>🎯 दैनिक संकल्प जपसंख्या</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  value={formSankalp}
                  onChangeText={setFormSankalp}
                />

                <View style={styles.modalBtnRow}>
                  <TouchableOpacity style={styles.saveModalBtn} onPress={handleSaveEditedUser}>
                    <Text style={styles.saveModalBtnText}>💾 बदल जतन करा</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelModalBtn}
                    onPress={() => setEditingUser(null)}
                  >
                    <Text style={styles.cancelModalBtnText}>रद्द करा</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDevotional,
  },
  loginScroll: {
    padding: 20,
    paddingTop: 40,
  },
  loginCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    ...SHADOWS.card,
  },
  loginSymbol: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 8,
  },
  loginTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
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
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
  },
  loginBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 24,
    ...SHADOWS.button,
  },
  loginBtnText: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: 'bold',
  },
  backBtn: {
    marginTop: 16,
    alignItems: 'center',
  },
  backBtnText: {
    color: COLORS.primaryDark,
    fontSize: 14,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  adminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 18,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  adminHeaderTitle: {
    color: COLORS.textWhite,
    fontSize: 18,
    fontWeight: 'bold',
  },
  adminHeaderSub: {
    color: COLORS.bgGoldTint,
    fontSize: 12,
    marginTop: 2,
  },
  adminLogoutBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  adminLogoutText: {
    color: COLORS.textWhite,
    fontSize: 12,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    padding: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  adminActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  addUserBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    ...SHADOWS.button,
  },
  addUserBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 13,
  },
  exportXlsxBtn: {
    flex: 1,
    backgroundColor: '#217346',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    ...SHADOWS.button,
  },
  exportXlsxBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tabItem: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeTabItem: {
    backgroundColor: COLORS.bgGoldTint,
    borderColor: COLORS.goldDark,
  },
  tabText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  activeTabText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  tableCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  tableTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  addInlineLink: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  dataRow: {
    backgroundColor: '#FAF7F0',
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dataRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  rowBadge: {
    backgroundColor: COLORS.bgSaffronTint,
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: 'bold',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  countBadge: {
    backgroundColor: COLORS.successBg,
    color: COLORS.success,
    fontSize: 11,
    fontWeight: 'bold',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  rowDetail: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rowLinkText: {
    fontSize: 11,
    color: COLORS.primaryDark,
    marginTop: 3,
  },
  userManagementBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  userEditBtn: {
    backgroundColor: COLORS.bgGoldTint,
    borderWidth: 1,
    borderColor: COLORS.goldDark,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  userEditBtnText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: 'bold',
  },
  userDeleteBtn: {
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#FFCDD2',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  userDeleteBtnText: {
    color: COLORS.danger,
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
    maxHeight: '85%',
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
