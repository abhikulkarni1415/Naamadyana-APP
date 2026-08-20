import { Platform } from 'react-native';
import { DevoteeUser, JapEntry, SatsangGroup } from '../types';

export function exportAppDataToXLSX(
  devotees: DevoteeUser[],
  japEntries: JapEntry[],
  events: SatsangGroup[]
) {
  try {
    const XLSX = require('xlsx');
    // 1. Prepare Devotee Profiles Sheet Data
    const devoteeSheetData = devotees.map((user, idx) => ({
      'क्र. (Sr)': idx + 1,
      'आयडी (User ID)': user.user_id,
      'पूर्ण नाव (Full Name)': user.full_name,
      'मोबाईल (Mobile)': user.mobile_number,
      'गाव/शहर (City)': user.address_city,
      'जन्मतारीख (DOB)': user.date_of_birth || 'नमुद नाही',
      'लिंग (Gender)': user.gender === 'Male' ? 'पुरुष' : user.gender === 'Female' ? 'स्त्री' : 'इतर',
      'दैनिक संकल्प (Daily Target)': user.sankalp_target_daily,
      'भाषा (Language)': user.preferred_language,
      'नोंदणी दिनांक (Registered At)': user.created_at ? user.created_at.split('T')[0] : '',
    }));

    // 2. Prepare Jap Submissions Log Sheet Data
    const japSheetData = japEntries.map((entry, idx) => ({
      'क्र. (Sr)': idx + 1,
      'प्रविष्टी आयडी (Entry ID)': entry.entry_id,
      'भक्त नाव (Devotee Name)': entry.dependent_name || 'मुख्य खातेदार (Self)',
      'दिनांक (Date)': entry.entry_date,
      'जप संख्या (Jap Count)': entry.session_count,
      'ऑफलाईन (Offline Sync)': entry.synced_from_offline ? 'होय (Yes)' : 'नाही (Online)',
      'वेळ (Timestamp)': entry.created_at ? entry.created_at.split('T')[0] : '',
    }));

    // 3. Prepare Satsang Events Sheet Data
    const eventSheetData = events.map((event, idx) => ({
      'क्र. (Sr)': idx + 1,
      'आयडी (Group ID)': event.group_id,
      'कार्यक्रमाचे नाव (Event Title)': event.name,
      'प्रकार (Type)': event.event_type,
      'वारंवारता (Frequency)': event.frequency,
      'आयोजक (Organizer)': event.organizer_name,
      'मोबाईल (Phone)': event.organizer_phone,
      'सहभागी (Participants)': event.participant_count,
      'एकूण जप (Total Jap)': event.total_jap_count,
      'WhatsApp लिंक': event.whatsapp_link || 'नाही',
      'Google Maps लिंक': event.location_map_link || 'नाही',
    }));

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Create worksheets
    const wsDevotees = XLSX.utils.json_to_sheet(devoteeSheetData);
    const wsJap = XLSX.utils.json_to_sheet(japSheetData);
    const wsEvents = XLSX.utils.json_to_sheet(eventSheetData);

    // Append sheets
    XLSX.utils.book_append_sheet(workbook, wsDevotees, 'भक्त प्रोफाइल (Devotees)');
    XLSX.utils.book_append_sheet(workbook, wsJap, 'जप नोंदी (Jap Submissions)');
    XLSX.utils.book_append_sheet(workbook, wsEvents, 'सत्संग कार्यक्रम (Events)');

    const filename = `NaamYajna_All_Data_${new Date().toISOString().split('T')[0]}.xlsx`;

    // Download for Web
    if (Platform.OS === 'web' || typeof window !== 'undefined') {
      XLSX.writeFile(workbook, filename);
      return true;
    } else {
      // Mobile handling via binary write
      const wbout = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' });
      console.log('XLSX generated successfully (base64 size):', wbout.length);
      return true;
    }
  } catch (error) {
    console.error('Error exporting XLSX data:', error);
    return false;
  }
}
