import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JapEntry, DependentMember, JapSummaryMetrics } from '../types';
import { useAuth } from './AuthContext';
import { db, isDemoMode } from '../config/firebase';
import { collection, addDoc, doc, setDoc, getDocs, query, where, deleteDoc } from 'firebase/firestore';

interface JapContextType {
  activeProfileId: string; // 'primary' or dependent_id
  activeProfileName: string;
  setActiveProfile: (id: string, name: string) => void;
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  sessionCount: number;
  incrementCount: (amount?: number) => void;
  decrementCount: (amount?: number) => void;
  resetCount: () => void;
  submitArpanCount: () => Promise<boolean>;
  japEntries: JapEntry[];
  dependents: DependentMember[];
  addDependent: (name: string, relationship: string, phone?: string) => Promise<boolean>;
  editDependent: (dependentId: string, name: string, relationship: string, phone?: string) => Promise<boolean>;
  metrics: JapSummaryMetrics;
  editPastEntry: (entryId: string, newCount: number) => Promise<void>;
  deleteJapEntry: (entryId: string) => Promise<boolean>;
  clearAllJapData: () => Promise<boolean>;
  globalCampaignTotal: number;
}

const STORAGE_KEY_ENTRIES = '@naam_dnya_jap_entries';
const STORAGE_KEY_DEPENDENTS = '@naam_dnya_dependents';

const JapContext = createContext<JapContextType>({
  activeProfileId: 'primary',
  activeProfileName: 'स्वतः',
  setActiveProfile: () => { },
  selectedDate: new Date().toISOString().split('T')[0],
  setSelectedDate: () => { },
  sessionCount: 0,
  incrementCount: () => { },
  decrementCount: () => { },
  resetCount: () => { },
  submitArpanCount: async () => false,
  japEntries: [],
  dependents: [],
  addDependent: async () => false,
  editDependent: async () => false,
  metrics: { thisWeekJap: 0, thisMonthJap: 0, totalCumulativeJap: 0, todayJap: 0, selectedDateJap: 0 },
  editPastEntry: async () => { },
  deleteJapEntry: async () => false,
  clearAllJapData: async () => false,
  globalCampaignTotal: 48529100, // Pre-populated 4.85 Crore default towards 15 Crore target
});

export const JapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activeProfileId, setActiveProfileId] = useState<string>('primary');
  const [activeProfileName, setActiveProfileName] = useState<string>('स्वतः');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [sessionCount, setSessionCount] = useState<number>(0);
  const [japEntries, setJapEntries] = useState<JapEntry[]>([]);
  const [dependents, setDependents] = useState<DependentMember[]>([]);
  const [globalCampaignTotal, setGlobalCampaignTotal] = useState<number>(48529100);

  useEffect(() => {
    loadLocalData();
    if (db && !isDemoMode) {
      syncFirestoreJapEntries();
    }
  }, [user]);

  const syncFirestoreJapEntries = async () => {
    try {
      if (!db || isDemoMode) return;

      // 1. Fetch user's own Jap entries from Cloud Firestore
      const cleanDigits = user?.mobile_number ? user.mobile_number.replace(/\D/g, '').slice(-10) : '';
      const userId = user?.user_id || (cleanDigits ? `user_${cleanDigits}` : null);

      if (userId) {
        const q = query(collection(db, 'jap_entries'), where('user_id', '==', userId));
        const querySnapshot = await getDocs(q);
        const fetchedUserEntries: JapEntry[] = [];
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          fetchedUserEntries.push({
            entry_id: docSnap.id || data.entry_id,
            user_id: data.user_id,
            dependent_id: data.dependent_id || null,
            dependent_name: data.dependent_name || 'स्वतः',
            entry_date: data.entry_date,
            session_count: data.session_count || 0,
            synced_from_offline: false,
            created_at: data.created_at || new Date().toISOString(),
            updated_at: data.updated_at || new Date().toISOString(),
          });
        });

        if (fetchedUserEntries.length > 0) {
          setJapEntries((prev) => {
            const map = new Map<string, JapEntry>();
            prev.forEach((e) => map.set(e.entry_id, e));
            fetchedUserEntries.forEach((e) => map.set(e.entry_id, e));
            const merged = Array.from(map.values()).sort(
              (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            );
            AsyncStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(merged));
            return merged;
          });
        }
      }

      // 2. Fetch global cumulative Jap sum across ALL users from Firestore
      const allEntriesSnap = await getDocs(collection(db, 'jap_entries'));
      let globalSum = 0;
      allEntriesSnap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.session_count && typeof data.session_count === 'number') {
          globalSum += data.session_count;
        }
      });
      if (globalSum > 0) {
        setGlobalCampaignTotal(globalSum);
      }
    } catch (err) {
      if (__DEV__) {
        console.warn('[JapContext] Firestore Jap sync warning:', err);
      }
    }
  };

  const loadLocalData = async () => {
    try {
      const storedEntries = await AsyncStorage.getItem(STORAGE_KEY_ENTRIES);
      if (storedEntries) {
        const parsed = JSON.parse(storedEntries) as JapEntry[];
        const cleanEntries = parsed.filter((e) => e.entry_id !== 'entry_sample_1');
        setJapEntries(cleanEntries);
      } else {
        setJapEntries([]);
      }

      const storedDependents = await AsyncStorage.getItem(STORAGE_KEY_DEPENDENTS);
      if (storedDependents) {
        setDependents(JSON.parse(storedDependents));
      }
    } catch (e) {
      console.error('Error loading Jap context data', e);
    }
  };

  const setActiveProfile = (id: string, name: string) => {
    setActiveProfileId(id);
    setActiveProfileName(name);
  };

  // Sub-100ms rapid touch response time (Default 100 = 1 Japmala)
  const incrementCount = (amount = 100) => {
    setSessionCount((prev) => prev + amount);
  };

  const decrementCount = (amount = 100) => {
    setSessionCount((prev) => Math.max(0, prev - amount));
  };

  const resetCount = () => {
    setSessionCount(0);
  };

  const submitArpanCount = async (): Promise<boolean> => {
    if (sessionCount <= 0) return false;

    const newEntry: JapEntry = {
      entry_id: `entry_${Date.now()}`,
      user_id: user?.user_id || 'user_demo',
      dependent_id: activeProfileId === 'primary' ? null : activeProfileId,
      dependent_name: activeProfileName,
      entry_date: selectedDate,
      session_count: sessionCount,
      synced_from_offline: isDemoMode,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Strict Firebase Firestore sync FIRST
    if (!isDemoMode && db) {
      try {
        const cleanPayload: Record<string, any> = {};
        Object.keys(newEntry).forEach((key) => {
          const val = (newEntry as any)[key];
          cleanPayload[key] = val !== undefined ? val : null;
        });

        await setDoc(doc(db, 'jap_entries', newEntry.entry_id), cleanPayload);
        console.log('[Firebase Sync] Jap entry successfully saved to Firestore with ID:', newEntry.entry_id);
      } catch (err: any) {
        console.error('[Firebase Sync Error]', err);
        Alert.alert(
          'Firebase जोडणी त्रुटी',
          `फाईरबेस सर्व्हरशी जोडणी झाली नाही / डेटा सेव्ह होऊ शकला नाही:\n${err?.message || err}\n\nजप नोंद जतन करण्यात आली नाही.`
        );
        return false; // Do not save locally if Firebase write fails
      }
    }

    const updatedEntries = [newEntry, ...japEntries];
    setJapEntries(updatedEntries);
    setSessionCount(0); // reset counter after Arpan
    await AsyncStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(updatedEntries));
    return true;
  };

  const addDependent = async (name: string, relationship: string, phone?: string): Promise<boolean> => {
    if (!name.trim()) return false;

    const newDep: DependentMember = {
      dependent_id: `dep_${Date.now()}`,
      primary_user_id: user?.user_id || 'user_demo',
      name: name.trim(),
      relationship: relationship || 'Family',
      phone_number: phone || undefined,
      created_at: new Date().toISOString(),
    };

    // Strict Firebase Firestore sync FIRST
    if (!isDemoMode && db) {
      try {
        const cleanPayload: Record<string, any> = {};
        Object.keys(newDep).forEach((key) => {
          const val = (newDep as any)[key];
          cleanPayload[key] = val !== undefined ? val : null;
        });

        await addDoc(collection(db, 'dependents'), cleanPayload);
        console.log('[Firebase Sync] Dependent member successfully saved to Firestore!');
      } catch (err: any) {
        console.error('[Firebase Sync Error]', err);
        Alert.alert(
          'Firebase जोडणी त्रुटी',
          `कुटुंब सदस्य फाईरबेस सर्व्हरवर सेव्ह होऊ शकला नाही:\n${err?.message || err}\n\nडेटा जतन करण्यात आला नाही.`
        );
        return false; // Do not save locally if Firebase write fails
      }
    }

    const updatedDeps = [...dependents, newDep];
    setDependents(updatedDeps);
    await AsyncStorage.setItem(STORAGE_KEY_DEPENDENTS, JSON.stringify(updatedDeps));
    return true;
  };

  const editDependent = async (
    dependentId: string,
    name: string,
    relationship: string,
    phone?: string
  ): Promise<boolean> => {
    if (!name.trim()) return false;

    const updatedDeps = dependents.map((dep) => {
      if (dep.dependent_id === dependentId) {
        return {
          ...dep,
          name: name.trim(),
          relationship: relationship || dep.relationship,
          phone_number: phone,
        };
      }
      return dep;
    });

    setDependents(updatedDeps);
    await AsyncStorage.setItem(STORAGE_KEY_DEPENDENTS, JSON.stringify(updatedDeps));

    // Update active profile name if current active profile is being edited
    if (activeProfileId === dependentId) {
      setActiveProfileName(`${name.trim()} (${relationship || 'Family'})`);
    }

    return true;
  };

  const editPastEntry = async (entryId: string, newCount: number) => {
    const updated = japEntries.map((item) => {
      if (item.entry_id === entryId || (item as any).doc_id === entryId) {
        return { ...item, session_count: newCount, updated_at: new Date().toISOString() };
      }
      return item;
    });
    setJapEntries(updated);
    await AsyncStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(updated));

    if (!isDemoMode && db) {
      try {
        await setDoc(
          doc(db, 'jap_entries', entryId),
          { session_count: newCount, updated_at: new Date().toISOString() },
          { merge: true }
        );
      } catch (e) {}

      try {
        const q = query(collection(db, 'jap_entries'), where('entry_id', '==', entryId));
        const snap = await getDocs(q);
        snap.forEach((docSnap) => {
          setDoc(
            docSnap.ref,
            { session_count: newCount, updated_at: new Date().toISOString() },
            { merge: true }
          ).catch(() => {});
        });
      } catch (e) {}
    }
  };

  const deleteJapEntry = async (entryId: string): Promise<boolean> => {
    try {
      const updated = japEntries.filter(
        (item) => item.entry_id !== entryId && (item as any).doc_id !== entryId
      );
      setJapEntries(updated);
      await AsyncStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(updated));

      if (!isDemoMode && db) {
        try {
          await deleteDoc(doc(db, 'jap_entries', entryId));
        } catch (err) {}

        try {
          const q = query(collection(db, 'jap_entries'), where('entry_id', '==', entryId));
          const snap = await getDocs(q);
          const delPromises: Promise<void>[] = [];
          snap.forEach((docSnap) => delPromises.push(deleteDoc(docSnap.ref)));
          await Promise.all(delPromises);
        } catch (err) {}
      }
      return true;
    } catch (e) {
      console.error('Failed to delete jap entry', e);
      return false;
    }
  };

  // Compute Summary Metrics
  const calculateMetrics = (): JapSummaryMetrics => {
    const todayStr = new Date().toISOString().split('T')[0];
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    let todayJap = 0;
    let selectedDateJap = 0;
    let thisWeekJap = 0;
    let thisMonthJap = 0;
    let totalCumulativeJap = 0;

    japEntries.forEach((entry) => {
      // Filter entries matching the currently selected profile (Primary vs Family Member)
      const isForActiveProfile =
        activeProfileId === 'primary'
          ? (!entry.dependent_id || entry.dependent_id === 'primary')
          : entry.dependent_id === activeProfileId;

      if (isForActiveProfile) {
        totalCumulativeJap += entry.session_count;
        if (entry.entry_date === todayStr) {
          todayJap += entry.session_count;
        }
        if (entry.entry_date === selectedDate) {
          selectedDateJap += entry.session_count;
        }
        if (entry.entry_date >= startOfWeek) {
          thisWeekJap += entry.session_count;
        }
        if (entry.entry_date >= startOfMonth) {
          thisMonthJap += entry.session_count;
        }
      }
    });

    return { todayJap, selectedDateJap, thisWeekJap, thisMonthJap, totalCumulativeJap };
  };

  const clearAllJapData = async (): Promise<boolean> => {
    try {
      setJapEntries([]);
      setSessionCount(0);
      setGlobalCampaignTotal(0);
      setDependents([]);
      await AsyncStorage.removeItem(STORAGE_KEY_ENTRIES);
      await AsyncStorage.removeItem(STORAGE_KEY_DEPENDENTS);

      if (!isDemoMode && db) {
        try {
          // 1. Delete all jap_entries from Firestore
          const japsSnap = await getDocs(collection(db, 'jap_entries'));
          const deleteJapPromises: Promise<void>[] = [];
          japsSnap.forEach((docSnap) => {
            deleteJapPromises.push(deleteDoc(docSnap.ref));
          });
          await Promise.all(deleteJapPromises);

          // 2. Delete all dependents from Firestore
          const depsSnap = await getDocs(collection(db, 'dependents'));
          const deleteDepPromises: Promise<void>[] = [];
          depsSnap.forEach((docSnap) => {
            deleteDepPromises.push(deleteDoc(docSnap.ref));
          });
          await Promise.all(deleteDepPromises);

          console.log('[Firebase Sync] All jap entries & dependents deleted from Firestore');
        } catch (err) {
          console.error('Error clearing Firestore jap entries:', err);
        }
      }
      return true;
    } catch (e) {
      console.error('Failed to clear jap data', e);
      return false;
    }
  };

  const metrics = calculateMetrics();
  const globalCampaignTotalDisplay = globalCampaignTotal > 0 ? globalCampaignTotal : metrics.totalCumulativeJap;

  return (
    <JapContext.Provider
      value={{
        activeProfileId,
        activeProfileName,
        setActiveProfile,
        selectedDate,
        setSelectedDate,
        sessionCount,
        incrementCount,
        decrementCount,
        resetCount,
        submitArpanCount,
        japEntries,
        dependents,
        addDependent,
        editDependent,
        metrics,
        editPastEntry,
        deleteJapEntry,
        clearAllJapData,
        globalCampaignTotal: globalCampaignTotalDisplay,
      }}
    >
      {children}
    </JapContext.Provider>
  );
};

export const useJap = () => useContext(JapContext);
