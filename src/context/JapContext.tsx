import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JapEntry, DependentMember, JapSummaryMetrics } from '../types';
import { useAuth } from './AuthContext';
import { db, isDemoMode } from '../config/firebase';
import { collection, addDoc, doc, setDoc, getDocs, query, where } from 'firebase/firestore';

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
  metrics: { thisWeekJap: 0, thisMonthJap: 0, totalCumulativeJap: 0, todayJap: 0 },
  editPastEntry: async () => { },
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

  useEffect(() => {
    loadLocalData();
  }, [user]);

  const loadLocalData = async () => {
    try {
      const storedEntries = await AsyncStorage.getItem(STORAGE_KEY_ENTRIES);
      if (storedEntries) {
        setJapEntries(JSON.parse(storedEntries));
      } else {
        // Initial sample entries for seamless history preview
        const todayStr = new Date().toISOString().split('T')[0];
        const initialSample: JapEntry[] = [
          {
            entry_id: 'entry_sample_1',
            user_id: user?.user_id || 'demo_user',
            dependent_id: null,
            dependent_name: 'स्वतः',
            entry_date: todayStr,
            session_count: 1008,
            synced_from_offline: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
        ];
        setJapEntries(initialSample);
        await AsyncStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(initialSample));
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

  // Sub-100ms rapid touch response time
  const incrementCount = (amount = 1) => {
    setSessionCount((prev) => prev + amount);
  };

  const decrementCount = (amount = 1) => {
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

    const updatedEntries = [newEntry, ...japEntries];
    setJapEntries(updatedEntries);
    setSessionCount(0); // reset counter after Arpan
    await AsyncStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(updatedEntries));

    // Sync entry to Firestore in background if connected
    if (!isDemoMode && db && user) {
      addDoc(collection(db, 'jap_entries'), newEntry)
        .then(() => console.log('Jap entry synced to Firestore!'))
        .catch((err: any) => console.error('Firestore jap entry sync error:', err?.message || err));
    }

    return true;
  };

  const addDependent = async (name: string, relationship: string, phone?: string): Promise<boolean> => {
    if (!name.trim()) return false;

    const newDep: DependentMember = {
      dependent_id: `dep_${Date.now()}`,
      primary_user_id: user?.user_id || 'user_demo',
      name: name.trim(),
      relationship: relationship || 'Family',
      phone_number: phone,
      created_at: new Date().toISOString(),
    };

    const updatedDeps = [...dependents, newDep];
    setDependents(updatedDeps);
    await AsyncStorage.setItem(STORAGE_KEY_DEPENDENTS, JSON.stringify(updatedDeps));

    if (!isDemoMode && db && user) {
      try {
        await addDoc(collection(db, 'dependents'), newDep);
      } catch (e) {
        console.warn('Firestore dependent save warning', e);
      }
    }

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
      if (item.entry_id === entryId) {
        return { ...item, session_count: newCount, updated_at: new Date().toISOString() };
      }
      return item;
    });
    setJapEntries(updated);
    await AsyncStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(updated));
  };

  // Compute Summary Metrics
  const calculateMetrics = (): JapSummaryMetrics => {
    const todayStr = new Date().toISOString().split('T')[0];
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    let todayJap = 0;
    let thisWeekJap = 0;
    let thisMonthJap = 0;
    let totalCumulativeJap = 0;

    japEntries.forEach((entry) => {
      totalCumulativeJap += entry.session_count;
      if (entry.entry_date === todayStr) {
        todayJap += entry.session_count;
      }
      if (entry.entry_date >= startOfWeek) {
        thisWeekJap += entry.session_count;
      }
      if (entry.entry_date >= startOfMonth) {
        thisMonthJap += entry.session_count;
      }
    });

    return { todayJap, thisWeekJap, thisMonthJap, totalCumulativeJap };
  };

  const metrics = calculateMetrics();
  const globalCampaignTotal = 48529100 + metrics.totalCumulativeJap;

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
        globalCampaignTotal,
      }}
    >
      {children}
    </JapContext.Provider>
  );
};

export const useJap = () => useContext(JapContext);
