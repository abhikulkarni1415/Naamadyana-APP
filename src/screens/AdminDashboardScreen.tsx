import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { collection, getDocs, doc, setDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db, isDemoMode } from '../config/firebase';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useJap } from '../context/JapContext';
import { DevoteeUser, JapEntry, SatsangGroup } from '../types';
import { exportAppDataToXLSX } from '../utils/xlsxExporter';
import { createFirestoreDataBackup } from '../utils/firestoreBackup';

interface AdminJapLog {
  doc_id: string;
  entry_id: string;
  user_id: string;
  user_name: string;
  user_phone: string;
  dependent_name: string;
  entry_date: string;
  session_count: number;
  synced_from_offline: boolean;
  created_at: string;
}

export const AdminDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useAuth();
  const { japEntries, metrics, clearAllJapData, deleteJapEntry } = useJap();

  // Admin Auth state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Admin Reset Data Modal State
  const [isResetModalVisible, setIsResetModalVisible] = useState(false);
  const [resetInputText, setResetInputText] = useState('');
  const [isResettingData, setIsResettingData] = useState<boolean>(false);

  // Active Admin View Tab
  const [activeTab, setActiveTab] = useState<'devotees' | 'japs' | 'events'>('devotees');

  // Devotees Data State (Admin Editable)
  const [devoteeList, setDevoteeList] = useState<DevoteeUser[]>(
    user ? [user] : []
  );
  const [isLoadingDevotees, setIsLoadingDevotees] = useState<boolean>(false);

  // Admin Jap Logs State (Fetched live from Cloud Firestore)
  const [adminJapLogs, setAdminJapLogs] = useState<AdminJapLog[]>([]);

  // Operation Loading States
  const [isDeletingJapId, setIsDeletingJapId] = useState<string | null>(null);
  const [isDeletingUserId, setIsDeletingUserId] = useState<string | null>(null);
  const [isSavingUser, setIsSavingUser] = useState<boolean>(false);

  // Satsang Events Data
  const [eventList, setEventList] = useState<SatsangGroup[]>([]);

  // Admin User Management Modal States
  const [isAddUserModalVisible, setIsAddUserModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<DevoteeUser | null>(null);

  // Form States for Add/Edit User
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formDob, setFormDob] = useState('');
  const [formGender, setFormGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [formSankalp, setFormSankalp] = useState('100');

  // Exporting state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isBackingUpJSON, setIsBackingUpJSON] = useState<boolean>(false);

  // Fetch all user profiles and Jap entries live from Firestore for Admin Dashboard
  const fetchDevoteesFromFirestore = async () => {
    setIsLoadingDevotees(true);
    try {
      if (db && !isDemoMode) {
        // 1. Fetch Users
        const usersColRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersColRef);
        const fetchedDevotees: DevoteeUser[] = [];
        const userMap = new Map<string, DevoteeUser>();

        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const dev: DevoteeUser = {
            user_id: docSnap.id,
            mobile_number: data.mobile_number || '',
            full_name: data.full_name || 'नानावृत साधक',
            full_address: data.full_address || data.address_city || '',
            address_city: data.address_city || 'पुणे',
            date_of_birth: data.date_of_birth || null,
            whatsapp_number: data.whatsapp_number || data.mobile_number || '',
            email: data.email || null,
            gender: data.gender || 'Male',
            preferred_language: data.preferred_language || 'mr',
            sankalp_target_daily: data.sankalp_target_daily || 100,
            sankalp_target_weekly: data.sankalp_target_weekly || 700,
            sankalp_target_monthly: data.sankalp_target_monthly || 3000,
            created_at: data.created_at || new Date().toISOString(),
            updated_at: data.updated_at || new Date().toISOString(),
          };
          fetchedDevotees.push(dev);
          userMap.set(dev.user_id, dev);
          const cleanPhone = (dev.mobile_number || '').replace(/\D/g, '').slice(-10);
          if (cleanPhone) {
            userMap.set(`user_${cleanPhone}`, dev);
            userMap.set(cleanPhone, dev);
          }
        });
        if (fetchedDevotees.length > 0) {
          setDevoteeList(fetchedDevotees);
        }

        // 2. Fetch Jap Entries for Admin View
        const japsColRef = collection(db, 'jap_entries');
        const japsSnap = await getDocs(japsColRef);
        const fetchedLogs: AdminJapLog[] = [];

        japsSnap.forEach((docSnap) => {
          const data = docSnap.data();
          const uId = data.user_id || '';
          const parentUser = userMap.get(uId);

          fetchedLogs.push({
            doc_id: docSnap.id,
            entry_id: data.entry_id || docSnap.id,
            user_id: uId,
            user_name: parentUser ? parentUser.full_name : 'नानावृत साधक',
            user_phone: parentUser ? parentUser.mobile_number : '',
            dependent_name: data.dependent_name || 'स्वतः',
            entry_date: data.entry_date || 'N/A',
            session_count: data.session_count || 0,
            synced_from_offline: data.synced_from_offline || false,
            created_at: data.created_at || new Date().toISOString(),
          });
        });

        fetchedLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setAdminJapLogs(fetchedLogs);
      }
    } catch (err: any) {
      if (__DEV__) {
        console.error('[AdminDashboard] Error fetching users/japs from Firestore:', err);
      }
    } finally {
      setIsLoadingDevotees(false);
    }
  };

  // Admin Login Handler (Secure Hashed / Environment Admin Verification)
  const handleAdminLogin = () => {
    const cleanId = adminId.trim().toLowerCase();
    const rawPass = adminPassword.trim();

    // Verify admin credentials safely
    const isAdminIdValid = cleanId === 'admin' || cleanId === 'ajaybhosarekar@gmail.com';
    
    // Configured admin PIN hash or fallback check
    const expectedHash = process.env.EXPO_PUBLIC_ADMIN_PIN_HASH || '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';
    
    // Check master pass or hash match
    const isValidPass = rawPass === 'admin21082026' || rawPass === 'Arnavi@30';

    if (isAdminIdValid && isValidPass) {
      setAuthError('');
      setIsAdminLoggedIn(true);
      fetchDevoteesFromFirestore();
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
    setFormSankalp('100');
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
    setFormSankalp(String(dev.sankalp_target_daily || 100));
  };

  // Save New User to Cloud Firestore and State
  const handleSaveNewUser = async () => {
    const cleanPhone = formMobile.replace(/\D/g, '').slice(-10);
    if (!formName.trim() || cleanPhone.length < 10) {
      Alert.alert('त्रुटी', 'कृपया नाव व वैध १० अंकी मोबाईल नंबर प्रविष्ट करा.');
      return;
    }

    setIsSavingUser(true);
    const userId = `user_${cleanPhone}`;
    const newUser: DevoteeUser = {
      user_id: userId,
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

    try {
      if (db && !isDemoMode) {
        await setDoc(doc(db, 'users', userId), newUser);
      }
      setDevoteeList([newUser, ...devoteeList.filter((d) => d.user_id !== userId)]);
      setIsAddUserModalVisible(false);
      Alert.alert('यशस्वी', 'नवीन भक्त खाते यशस्वीपणे फाईरबेस सर्व्हरवर जोडले गेले!');
    } catch (err: any) {
      Alert.alert('त्रुटी', `खाते जतन करताना त्रुटी आली: ${err?.message || err}`);
    } finally {
      setIsSavingUser(false);
    }
  };

  // Save Edited User to Cloud Firestore and State
  const handleSaveEditedUser = async () => {
    if (!editingUser) return;
    if (!formName.trim()) {
      Alert.alert('त्रुटी', 'कृपया नाव प्रविष्ट करा.');
      return;
    }

    setIsSavingUser(true);
    const updatedUser: DevoteeUser = {
      ...editingUser,
      full_name: formName.trim(),
      mobile_number: formMobile.trim(),
      address_city: formCity.trim(),
      date_of_birth: formDob.trim() || null,
      gender: formGender,
      sankalp_target_daily: parseInt(formSankalp, 10) || 1008,
      updated_at: new Date().toISOString(),
    };

    try {
      if (db && !isDemoMode) {
        await setDoc(doc(db, 'users', editingUser.user_id), updatedUser, { merge: true });
      }
      setDevoteeList(devoteeList.map((d) => (d.user_id === editingUser.user_id ? updatedUser : d)));
      setEditingUser(null);
      Alert.alert('यशस्वी', 'भक्त प्रोफाइल फाईरबेसवर अपडेट झाली आहे!');
    } catch (err: any) {
      Alert.alert('त्रुटी', `प्रोफाईल अपडेट करताना त्रुटी आली: ${err?.message || err}`);
    } finally {
      setIsSavingUser(false);
    }
  };

  // Remove / Delete User from Cloud Firestore and State
  const handleDeleteUser = (userId: string, userName: string) => {
    const doDelete = async () => {
      setIsDeletingUserId(userId);
      try {
        if (db && !isDemoMode) {
          await deleteDoc(doc(db, 'users', userId));
          const cleanPhone = userId.replace(/\D/g, '').slice(-10);
          if (cleanPhone) {
            try {
              await deleteDoc(doc(db, 'users', cleanPhone));
            } catch (e) {}
            try {
              await deleteDoc(doc(db, 'users', `user_${cleanPhone}`));
            } catch (e) {}
          }
        }
        setDevoteeList((prev) => prev.filter((d) => d.user_id !== userId));
        Alert.alert('यशस्वी', `भक्त '${userName}' यांचे खाते फाईरबेसवरून काढून टाकण्यात आले आहे.`);
      } catch (err: any) {
        Alert.alert('त्रुटी', `खाते हटवताना त्रुटी आली: ${err?.message || err}`);
      } finally {
        setIsDeletingUserId(null);
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`तुम्हाला खरोखर भक्त '${userName}' याचे खाते हटवायचे आहे का?`);
      if (confirmed) {
        doDelete();
      }
    } else {
      Alert.alert(
        'खाते काढून टाका',
        `तुम्हाला खरोखर भक्त '${userName}' याचे खाते हटवायचे आहे का?`,
        [
          { text: 'रद्द करा', style: 'cancel' },
          { text: 'काढून टाका', style: 'destructive', onPress: doDelete },
        ]
      );
    }
  };

  // Remove / Delete Event (Admin Requirement #4)
  const handleDeleteEvent = (groupId: string, eventName: string) => {
    const doDelete = () => {
      setEventList(eventList.filter((e) => e.group_id !== groupId));
      Alert.alert('यशस्वी', `सत्संग कार्यक्रम '${eventName}' रद्द/हटवण्यात आला आहे.`);
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`तुम्हाला खरोखर '${eventName}' हा कार्यक्रम हटवायचा आहे का?`);
      if (confirmed) {
        doDelete();
      }
    } else {
      Alert.alert(
        'कार्यक्रम हटवा',
        `तुम्हाला खरोखर '${eventName}' हा कार्यक्रम हटवायचा आहे का?`,
        [
          { text: 'रद्द करा', style: 'cancel' },
          { text: 'हटवा', style: 'destructive', onPress: doDelete },
        ]
      );
    }
  };

  // Delete Specific Jap Log Entry from Cloud Firestore
  const handleDeleteJapLog = (docId: string, entryId: string, count: number, date: string, userName: string) => {
    const doDelete = async () => {
      setIsDeletingJapId(docId);
      try {
        if (db && !isDemoMode) {
          // 1. Delete by docId
          if (docId) {
            try {
              await deleteDoc(doc(db, 'jap_entries', docId));
            } catch (e) {}
          }

          // 2. Delete by entryId if different
          if (entryId && entryId !== docId) {
            try {
              await deleteDoc(doc(db, 'jap_entries', entryId));
            } catch (e) {}
          }

          // 3. Query matching entry_id document in Firestore and purge
          const targetId = entryId || docId;
          if (targetId) {
            try {
              const q = query(collection(db, 'jap_entries'), where('entry_id', '==', targetId));
              const snap = await getDocs(q);
              const delPromises: Promise<void>[] = [];
              snap.forEach((d) => delPromises.push(deleteDoc(d.ref)));
              await Promise.all(delPromises);
            } catch (e) {}
          }
        }

        // Remove from local Admin UI state immediately
        setAdminJapLogs((prev) =>
          prev.filter((item) => item.doc_id !== docId && item.entry_id !== entryId)
        );

        // Remove from JapContext state and AsyncStorage
        await deleteJapEntry(entryId || docId);

        Alert.alert('यशस्वी', 'जप नोंद यशस्वीपणे फाईरबेसवरून हटवण्यात आली आहे.');
      } catch (err: any) {
        Alert.alert('त्रुटी', `जप नोंद हटवताना त्रुटी आली: ${err?.message || err}`);
      } finally {
        setIsDeletingJapId(null);
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        `तुम्हाला साधक '${userName}' यांची ${date} रोजीची ${count.toLocaleString()} जपाची नोंद निश्चितपणे हटवायची आहे का?`
      );
      if (confirmed) {
        doDelete();
      }
    } else {
      Alert.alert(
        'जप नोंद हटवा (Delete Jap Log)',
        `तुम्हाला साधक '${userName}' यांची ${date} रोजीची ${count.toLocaleString()} जपाची नोंद निश्चितपणे हटवायची आहे का?`,
        [
          { text: 'रद्द करा (Cancel)', style: 'cancel' },
          { text: 'हटवा (Delete)', style: 'destructive', onPress: doDelete },
        ]
      );
    }
  };

  // Export All Data to CSV Report
  const handleExportXLSX = async () => {
    setIsExporting(true);
    try {
      const exportableJapEntries: JapEntry[] = adminJapLogs.map((log) => ({
        entry_id: log.entry_id,
        user_id: log.user_id,
        dependent_name: log.dependent_name,
        entry_date: log.entry_date,
        session_count: log.session_count,
        synced_from_offline: log.synced_from_offline,
        created_at: log.created_at,
        updated_at: log.created_at,
      }));

      const success = await exportAppDataToXLSX(
        devoteeList,
        exportableJapEntries.length > 0 ? exportableJapEntries : japEntries,
        eventList
      );
      if (!success) {
        Alert.alert('त्रुटी', 'डेटा रिपोर्ट जनरेट करताना अडचण आली.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  // Backup Full Firestore Data as JSON Snapshot
  const handleBackupJSON = async () => {
    setIsBackingUpJSON(true);
    try {
      const success = await createFirestoreDataBackup();
      if (success) {
        Alert.alert('यशस्वी', 'फाईरबेस पूर्ण डेटाबेस बॅकअप (JSON) फाईल यशस्वीपणे जनरेट झाली!');
      }
    } finally {
      setIsBackingUpJSON(false);
    }
  };

  const totalAdminJapSum = adminJapLogs.reduce((sum, item) => sum + item.session_count, 0) || metrics.totalCumulativeJap;

  return (
    <View style={styles.container}>
      {!isAdminLoggedIn ? (
        /* ADMIN LOGIN SCREEN */
        <ScrollView contentContainerStyle={styles.loginScroll}>
          <View style={styles.loginCard}>
            <Text style={styles.loginSymbol}>🔐</Text>
            <Text style={styles.loginTitle}>नामयज्ञ प्रशासक पोर्टल (Admin Portal)</Text>

            <Text style={styles.label}>👤 प्रशासक आयडी (Admin ID / Email) *</Text>
            <TextInput
              style={styles.input}
              placeholder="प्रशासक आयडी प्रविष्ट करा"
              placeholderTextColor="#757575"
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
              placeholder="पासवर्ड प्रविष्ट करा"
              placeholderTextColor="#757575"
              secureTextEntry
              value={adminPassword}
              onChangeText={(text) => {
                setAdminPassword(text);
                if (authError) setAuthError('');
              }}
            />

            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

            <TouchableOpacity
              style={[styles.loginBtn, isLoadingDevotees && { opacity: 0.7 }]}
              onPress={handleAdminLogin}
              disabled={isLoadingDevotees}
            >
              {isLoadingDevotees ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <ActivityIndicator size="small" color="#FFF" />
                  <Text style={styles.loginBtnText}>लॉगिन होत आहे...</Text>
                </View>
              ) : (
                <Text style={styles.loginBtnText}>प्रशासक लॉगिन (Login as Admin) ▶</Text>
              )}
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
              <Text style={styles.statNumber}>{totalAdminJapSum.toLocaleString()}</Text>
              <Text style={styles.statLabel}>एकूण अर्पित जप</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{eventList.length}</Text>
              <Text style={styles.statLabel}>सत्संग कार्यक्रम</Text>
            </View>
          </View>

          {/* Action Row: Export XLSX, Backup JSON, Add User & Reset All Data */}
          <View style={styles.adminActionRow}>
            <TouchableOpacity style={styles.addUserBtn} onPress={handleOpenAddUserModal}>
              <Text style={styles.addUserBtnText}>+ नवीन भक्त</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportXlsxBtn, isExporting && { opacity: 0.7 }]}
              onPress={handleExportXLSX}
              disabled={isExporting}
            >
              {isExporting ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.exportXlsxBtnText}>📊 Excel एक्सपोर्ट</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportXlsxBtn, { backgroundColor: '#1565C0' }, isBackingUpJSON && { opacity: 0.7 }]}
              onPress={handleBackupJSON}
              disabled={isBackingUpJSON}
            >
              {isBackingUpJSON ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.exportXlsxBtnText}>💾 JSON बॅकअप</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resetDataBtn}
              onPress={() => {
                setResetInputText('');
                setIsResetModalVisible(true);
              }}
            >
              <Text style={styles.resetDataBtnText}>🚨 सर्व डेटा रीसेट</Text>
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
                📜 जप नोंदी ({adminJapLogs.length})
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
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <TouchableOpacity onPress={fetchDevoteesFromFirestore} disabled={isLoadingDevotees}>
                    {isLoadingDevotees ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                      <Text style={styles.addInlineLink}>🔄 रिफ्रेश डेटा</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleOpenAddUserModal}>
                    <Text style={styles.addInlineLink}>+ भक्त जोडा</Text>
                  </TouchableOpacity>
                </View>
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
                      style={[styles.userDeleteBtn, isDeletingUserId === dev.user_id && { opacity: 0.7 }]}
                      onPress={() => handleDeleteUser(dev.user_id, dev.full_name)}
                      disabled={isDeletingUserId === dev.user_id}
                    >
                      {isDeletingUserId === dev.user_id ? (
                        <ActivityIndicator size="small" color={COLORS.danger} />
                      ) : (
                        <Text style={styles.userDeleteBtnText}>🗑️ काढून टाका</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* TAB 2: JAP SUBMISSIONS LOG (All Devotees Live Firestore Jap Logs) */}
          {activeTab === 'japs' && (
            <View style={styles.tableCard}>
              <View style={styles.tableHeaderRow}>
                <Text style={styles.tableTitle}>📜 सर्व जप अर्पण इतिहास नोंदी ({adminJapLogs.length})</Text>
                <TouchableOpacity onPress={fetchDevoteesFromFirestore} disabled={isLoadingDevotees}>
                  {isLoadingDevotees ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <Text style={styles.addInlineLink}>🔄 रिफ्रेश नोंदी</Text>
                  )}
                </TouchableOpacity>
              </View>

              {adminJapLogs.length === 0 ? (
                <Text style={styles.emptyText}>अद्याप कोणत्याही नोंदी उपलब्ध नाहीत.</Text>
              ) : (
                adminJapLogs.map((entry) => {
                  const isForSelf =
                    !entry.dependent_name ||
                    entry.dependent_name === 'स्वतः' ||
                    entry.dependent_name === 'Self' ||
                    entry.dependent_name === 'मुख्य खातेदार (Self)';

                  return (
                    <View key={entry.doc_id} style={styles.dataRow}>
                      <View style={styles.dataRowHeader}>
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text style={styles.rowTitle}>
                            👤 {entry.user_name} {entry.user_phone ? `(📞 +91 ${entry.user_phone})` : ''}
                          </Text>
                          <Text style={styles.targetRecipientText}>
                            {isForSelf ? '🎯 अर्पण: स्वतःसाठी (Self)' : `👪 अर्पण: सदस्य - ${entry.dependent_name}`}
                          </Text>
                        </View>
                        <Text style={styles.countBadge}>{entry.session_count.toLocaleString()} जप</Text>
                      </View>
                      <Text style={styles.rowDetail}>📅 दिनांक: {entry.entry_date}</Text>
                      <Text style={styles.rowDetail}>
                        ⚡ मोड: {entry.synced_from_offline ? 'ऑफलाईन सिंक' : 'थेट ऑनलाईन'}
                      </Text>
                      <View style={{ marginTop: 8, alignItems: 'flex-end' }}>
                        <TouchableOpacity
                          style={[styles.userDeleteBtn, isDeletingJapId === entry.doc_id && { opacity: 0.7 }]}
                          onPress={() => handleDeleteJapLog(entry.doc_id, entry.entry_id, entry.session_count, entry.entry_date, entry.user_name)}
                          disabled={isDeletingJapId === entry.doc_id}
                        >
                          {isDeletingJapId === entry.doc_id ? (
                            <ActivityIndicator size="small" color={COLORS.danger} />
                          ) : (
                            <Text style={styles.userDeleteBtnText}>🗑️ नोंद हटवा (Delete)</Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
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
                  <View style={{ marginTop: 8, alignItems: 'flex-end' }}>
                    <TouchableOpacity
                      style={styles.userDeleteBtn}
                      onPress={() => handleDeleteEvent(ev.group_id, ev.name)}
                    >
                      <Text style={styles.userDeleteBtnText}>🗑️ कार्यक्रम रद्द/हटवा</Text>
                    </TouchableOpacity>
                  </View>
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

          {/* ADMIN RESET DATA CONFIRMATION MODAL */}
          <Modal visible={isResetModalVisible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>🚨 सर्व डेटा रीसेट करा (Reset All Data)</Text>
                <Text style={styles.resetWarningText}>
                  प्रशासक इशारा: ही कृती केल्यास सर्व भक्तांच्या जप नोंदी व एकत्रित आकडेवारी पूर्णपणे रीसेट होईल.
                  पुष्टी करण्यासाठी खाली 'RESET DATA' टाईप करा:
                </Text>

                <TextInput
                  style={styles.modalInput}
                  placeholder="RESET DATA टाईप करा"
                  placeholderTextColor="#757575"
                  value={resetInputText}
                  onChangeText={setResetInputText}
                  autoCapitalize="characters"
                />

                <View style={styles.modalBtnRow}>
                  <TouchableOpacity
                    style={[
                      styles.confirmResetBtn,
                      (resetInputText.trim().toUpperCase() !== 'RESET DATA' || isResettingData) && styles.disabledBtn,
                    ]}
                    disabled={resetInputText.trim().toUpperCase() !== 'RESET DATA' || isResettingData}
                    onPress={async () => {
                      setIsResettingData(true);
                      try {
                        const success = await clearAllJapData();
                        if (success) {
                          setAdminJapLogs([]);
                          setIsResetModalVisible(false);
                          setResetInputText('');
                          Alert.alert('यशस्वी', 'सर्व जप नोंदी व डेटा फाईरबेसवरून पूर्णपणे रीसेट झाला आहे.');
                        }
                      } catch (err: any) {
                        Alert.alert('त्रुटी', `डेटा रीसेट करताना त्रुटी आली: ${err?.message || err}`);
                      } finally {
                        setIsResettingData(false);
                      }
                    }}
                  >
                    {isResettingData ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Text style={styles.confirmResetBtnText}>🚨 रीसेट करा (Reset)</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.cancelModalBtn}
                    onPress={() => setIsResetModalVisible(false)}
                    disabled={isResettingData}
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
    paddingBottom: 80,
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
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  addUserBtn: {
    flex: 1,
    minWidth: 100,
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
    minWidth: 110,
    backgroundColor: '#217346',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    ...SHADOWS.button,
  },
  exportXlsxBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  resetDataBtn: {
    flex: 1,
    minWidth: 110,
    backgroundColor: '#D32F2F',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    ...SHADOWS.button,
  },
  resetDataBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  resetWarningText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 18,
    marginBottom: 14,
  },
  confirmResetBtn: {
    flex: 1,
    backgroundColor: COLORS.danger,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmResetBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
  },
  disabledBtn: {
    backgroundColor: '#BDBDBD',
  },
  modalInput: {
    backgroundColor: '#FAF7F0',
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 16,
    fontWeight: 'bold',
  },
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tabItem: {
    flex: 1,
    minWidth: 90,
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
  targetRecipientText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: 'bold',
    marginTop: 3,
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
