import { Platform, Alert, Share } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { collection, getDocs } from 'firebase/firestore';
import { db, isDemoMode } from '../config/firebase';

export interface FirestoreBackupSnapshot {
  backup_version: string;
  timestamp: string;
  project_id: string;
  record_counts: {
    users: number;
    jap_entries: number;
    dependents: number;
    satsang_groups: number;
  };
  collections: {
    users: any[];
    jap_entries: any[];
    dependents: any[];
    satsang_groups: any[];
  };
}

/**
 * Creates a complete JSON backup snapshot of all Cloud Firestore collections (users, jap_entries, dependents, satsang_groups).
 * Slashes, quotes, and UTF-8 characters are safely encoded.
 */
export async function createFirestoreDataBackup(): Promise<boolean> {
  try {
    if (!db || isDemoMode) {
      Alert.alert('त्रुटी', 'लाईन फाईरबेस डेटाबेस जोडणी उपलब्ध नाही.');
      return false;
    }

    // 1. Fetch Users
    const usersSnap = await getDocs(collection(db, 'users'));
    const usersList: any[] = [];
    usersSnap.forEach((docSnap) => {
      usersList.push({ _doc_id: docSnap.id, ...docSnap.data() });
    });

    // 2. Fetch Jap Entries
    const japsSnap = await getDocs(collection(db, 'jap_entries'));
    const japsList: any[] = [];
    japsSnap.forEach((docSnap) => {
      japsList.push({ _doc_id: docSnap.id, ...docSnap.data() });
    });

    // 3. Fetch Dependents
    const depsSnap = await getDocs(collection(db, 'dependents'));
    const depsList: any[] = [];
    depsSnap.forEach((docSnap) => {
      depsList.push({ _doc_id: docSnap.id, ...docSnap.data() });
    });

    // 4. Fetch Satsang Groups
    const groupsSnap = await getDocs(collection(db, 'satsang_groups'));
    const groupsList: any[] = [];
    groupsSnap.forEach((docSnap) => {
      groupsList.push({ _doc_id: docSnap.id, ...docSnap.data() });
    });

    const timestamp = new Date().toISOString();
    const backupSnapshot: FirestoreBackupSnapshot = {
      backup_version: '1.0.0',
      timestamp,
      project_id: 'naamyadyna',
      record_counts: {
        users: usersList.length,
        jap_entries: japsList.length,
        dependents: depsList.length,
        satsang_groups: groupsList.length,
      },
      collections: {
        users: usersList,
        jap_entries: japsList,
        dependents: depsList,
        satsang_groups: groupsList,
      },
    };

    const jsonString = JSON.stringify(backupSnapshot, null, 2);
    const dateStr = timestamp.split('T')[0];
    const filename = `Naamyadyna_Firestore_Backup_${dateStr}.json`;

    // Web platform file download
    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
        const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return true;
      }
    }

    // Native Mobile Save & Share
    const docDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
    if (!docDir) {
      throw new Error('लोकल फाईल डिरेक्टरी उपलब्ध नाही.');
    }

    const fileUri = `${docDir}${filename}`;
    await FileSystem.writeAsStringAsync(fileUri, jsonString, { encoding: FileSystem.EncodingType.UTF8 });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'नामयज्ञ फाईरबेस डेटाबेस बॅकअप JSON फाईल सेव्ह करा / शेअर करा',
        UTI: 'public.json',
      });
      return true;
    } else {
      await Share.share({
        url: fileUri,
        title: filename,
        message: `नामयज्ञ फाईरबेस बॅकअप Snapshot: ${filename}`,
      });
      return true;
    }
  } catch (error: any) {
    if (__DEV__) {
      console.error('Firestore Backup Failed:', error);
    }
    Alert.alert('बॅकअप त्रुटी', `JSON बॅकअप फाईल जनरेट करताना समस्या आली:\n${error?.message || error}`);
    return false;
  }
}
