import { Platform, Alert, Share } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { DevoteeUser, JapEntry, SatsangGroup } from '../types';

/**
 * Escapes fields for CSV format safely (handles quotes, commas, and line breaks)
 */
function escapeCSV(field: any): string {
  if (field === null || field === undefined) return '""';
  const str = String(field).replace(/"/g, '""');
  return `"${str}"`;
}

/**
 * Exports application data as clean UTF-8 encoded CSV files (Excel compatible)
 * Zero-dependency implementation supporting all 12+ Sadhak registration and Jap columns.
 */
export async function exportAppDataToXLSX(
  devotees: DevoteeUser[],
  japEntries: JapEntry[],
  events: SatsangGroup[]
): Promise<boolean> {
  try {
    // 1. Devotee Profiles CSV Headers (All Sadhak Registration Fields)
    const devoteeHeaders = [
      'क्र. (Sr No)',
      'भक्त आयडी (User ID)',
      'पूर्ण नाव (Full Name)',
      'मोबाईल नंबर (Mobile)',
      'व्हॉट्सॲप नंबर (WhatsApp)',
      'पूर्ण पत्ता (Full Address)',
      'गाव/शहर (City/Village)',
      'जन्मतारीख (DOB)',
      'ईमेल आयडी (Email ID)',
      'लिंग (Gender)',
      'दैनिक संकल्प (Daily Jap Target)',
      'साप्ताहिक संकल्प (Weekly Jap Target)',
      'मासिक संकल्प (Monthly Jap Target)',
      'भाषा (Language)',
      'नोंदणी दिनांक (Registration Date)',
      'अंतिम अपडेट (Last Updated)'
    ];

    const devoteeRows = devotees.map((user, idx) => [
      idx + 1,
      user.user_id || 'N/A',
      user.full_name || 'नमुद नाही',
      user.mobile_number || 'नमुद नाही',
      user.whatsapp_number || user.mobile_number || 'नमुद नाही',
      user.full_address || 'नमुद नाही',
      user.address_city || 'पुणे',
      user.date_of_birth || 'नमुद नाही',
      user.email || 'नमुद नाही',
      user.gender === 'Male' ? 'पुरुष' : user.gender === 'Female' ? 'स्त्री' : 'इतर',
      user.sankalp_target_daily || 1000,
      user.sankalp_target_weekly || (user.sankalp_target_daily ? user.sankalp_target_daily * 7 : 7000),
      user.sankalp_target_monthly || (user.sankalp_target_daily ? user.sankalp_target_daily * 30 : 30000),
      user.preferred_language || 'mr',
      user.created_at ? user.created_at.split('T')[0] : '',
      user.updated_at ? user.updated_at.split('T')[0] : ''
    ]);

    // User lookup map for Jap entries
    const userMap = new Map<string, DevoteeUser>();
    devotees.forEach((u) => {
      if (u.user_id) userMap.set(u.user_id, u);
    });

    // 2. Jap Submissions Log CSV Headers
    const japHeaders = [
      'क्र. (Sr No)',
      'भक्त नाव (Devotee Name)',
      'मोबाईल नंबर (Mobile)',
      'दिनांक (Date)',
      'जप संख्या (Jap Count)',
      'माला संख्या (Mala Count)',
      'ऑफलाईन (Offline Sync)',
      'नोंद वेळ (Created Date)'
    ];

    const japRows: any[][] = japEntries.map((entry, idx) => {
      const parentUser = userMap.get(entry.user_id);
      const isSelf =
        !entry.dependent_name ||
        entry.dependent_name === 'स्वतः' ||
        entry.dependent_name === 'Self' ||
        entry.dependent_id === 'primary' ||
        !entry.dependent_id;

      let devoteeDisplayName = parentUser?.full_name || 'भक्त';
      if (!isSelf && entry.dependent_name) {
        devoteeDisplayName = parentUser?.full_name
          ? `${parentUser.full_name} (${entry.dependent_name})`
          : entry.dependent_name;
      }

      const count = entry.session_count || 0;
      const malas = (count / 100).toFixed(1); // 1 Maal = 100 Jap

      return [
        idx + 1,
        devoteeDisplayName,
        parentUser?.mobile_number || 'N/A',
        entry.entry_date,
        count,
        `${malas} माळ`,
        entry.synced_from_offline ? 'होय (Yes)' : 'नाही (Online)',
        entry.created_at ? entry.created_at.split('T')[0] : ''
      ];
    });

    // Total Summary Row
    const totalJapCount = japEntries.reduce((sum, entry) => sum + (entry.session_count || 0), 0);
    const totalMalas = (totalJapCount / 100).toFixed(1);

    japRows.push([
      'एकूण (Total)',
      `एकूण नोंदी: ${japEntries.length}`,
      '',
      'एकूण जप संख्या (Total Jap):',
      totalJapCount,
      `एकूण माळा: ${totalMalas}`,
      '',
      ''
    ]);

    // Build CSV content with UTF-8 BOM (\uFEFF) for Excel Marathi/Hindi character support
    const UTF8_BOM = '\uFEFF';
    
    let csvContent = UTF8_BOM;
    csvContent += '=== नाम जप भिक्षा यज्ञ - भक्त प्रोफाइल यादी (DEVOTEE PROFILES) ===\n';
    csvContent += devoteeHeaders.map(escapeCSV).join(',') + '\n';
    devoteeRows.forEach((row) => {
      csvContent += row.map(escapeCSV).join(',') + '\n';
    });

    csvContent += '\n=== नाम जप अर्पण नोंदी (JAP SUBMISSIONS LOG) ===\n';
    csvContent += japHeaders.map(escapeCSV).join(',') + '\n';
    japRows.forEach((row) => {
      csvContent += row.map(escapeCSV).join(',') + '\n';
    });

    if (events && events.length > 0) {
      const eventHeaders = [
        'क्र. (Sr No)',
        'कार्यक्रम नाव (Event Title)',
        'प्रकार (Type)',
        'आयोजक (Organizer)',
        'मोबाईल (Phone)',
        'सहभागी (Participants)',
        'एकूण जप (Total Jap)'
      ];
      csvContent += '\n=== सत्संग कार्यक्रम यादी (SATSANG EVENTS) ===\n';
      csvContent += eventHeaders.map(escapeCSV).join(',') + '\n';
      events.forEach((evt, idx) => {
        csvContent += [idx + 1, evt.name, evt.event_type, evt.organizer_name, evt.organizer_phone, evt.participant_count, evt.total_jap_count].map(escapeCSV).join(',') + '\n';
      });
    }

    const filename = `Naamyadnya_All_Devotees_Data_${new Date().toISOString().split('T')[0]}.csv`;

    // Web download trigger
    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return true;
      }
    }

    // Native mobile save & share trigger (Android & iOS)
    const docDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
    if (!docDir) {
      throw new Error('लोकल फाईल डिरेक्टरी उपलब्ध नाही.');
    }

    const fileUri = `${docDir}${filename}`;
    await FileSystem.writeAsStringAsync(fileUri, csvContent, { encoding: FileSystem.EncodingType.UTF8 });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'नामयज्ञ सर्व डेटा रिपोर्ट फाईल सेव्ह करा / शेअर करा',
        UTI: 'public.comma-separated-values-text',
      });
      return true;
    } else {
      await Share.share({
        url: fileUri,
        title: filename,
        message: `नामयज्ञ सर्व भक्त व जप नोंदी रिपोर्ट: ${filename}`,
      });
      return true;
    }
  } catch (error: any) {
    if (__DEV__) {
      console.error('CSV Export Failed:', error);
    }
    Alert.alert('एक्सपोर्ट त्रुटी', `रिपोर्ट जनरेट करताना समस्या आली:\n${error?.message || error}`);
    return false;
  }
}
