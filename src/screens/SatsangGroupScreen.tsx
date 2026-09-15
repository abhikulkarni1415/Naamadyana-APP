import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { SatsangGroup } from '../types';

export const SatsangGroupScreen: React.FC = () => {
  const { t } = useLanguage();

  const [eventName, setEventName] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [eventType, setEventType] = useState<'Satsang' | 'Navratri' | 'Akhand Jap' | 'Special Event'>('Satsang');
  const [frequency, setFrequency] = useState<'Daily' | 'Weekly' | 'One-time'>('Daily');
  const [organizerName, setOrganizerName] = useState('');
  const [organizerPhone, setOrganizerPhone] = useState('');

  // Point 12: WhatsApp link and Google Map location link fields
  const [whatsappLink, setWhatsappLink] = useState('');
  const [locationMapLink, setLocationMapLink] = useState('');

  // Point 11: Validation errors state
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Point 8: Joined events tracking state
  const [joinedEventIds, setJoinedEventIds] = useState<string[]>(['group_1']);

  const [events, setEvents] = useState<SatsangGroup[]>([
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
      created_at: new Date().toISOString(),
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
      created_at: new Date().toISOString(),
    },
  ]);

  const handleCreateEvent = () => {
    const newErrors: { [key: string]: string } = {};

    if (!eventName.trim()) {
      newErrors.eventName = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (कार्यक्रमाचे नाव)';
    }
    if (!organizerName.trim()) {
      newErrors.organizerName = '⚠️ हे क्षेत्र भरणे आवश्यक आहे (आयोजकाचे नाव)';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const newGroup: SatsangGroup = {
      group_id: `grp_${Date.now()}`,
      name: eventName.trim(),
      is_public: isPublic,
      event_type: eventType,
      frequency,
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      organizer_name: organizerName.trim(),
      organizer_phone: organizerPhone || '9876543210',
      show_phone_privacy: true,
      total_jap_count: 0,
      participant_count: 1,
      whatsapp_link: whatsappLink.trim() || undefined,
      location_map_link: locationMapLink.trim() || undefined,
      created_at: new Date().toISOString(),
    };

    setEvents([newGroup, ...events]);
    setJoinedEventIds([...joinedEventIds, newGroup.group_id]);

    setEventName('');
    setOrganizerName('');
    setOrganizerPhone('');
    setWhatsappLink('');
    setLocationMapLink('');

    Alert.alert('यशस्वी', 'सत्संग कार्यक्रम यशस्वीपणे तयार झाला व तुम्ही त्यात सामील झालात!');
  };

  // Point 8: Toggle Join / Leave Event
  const handleToggleJoin = (groupId: string) => {
    const isJoined = joinedEventIds.includes(groupId);

    if (isJoined) {
      setJoinedEventIds(joinedEventIds.filter((id) => id !== groupId));
      setEvents(
        events.map((ev) =>
          ev.group_id === groupId
            ? { ...ev, participant_count: Math.max(0, ev.participant_count - 1) }
            : ev
        )
      );
      Alert.alert('माहिती', 'तुम्ही या सत्संग कार्यक्रमातून बाहेर पडला आहात.');
    } else {
      setJoinedEventIds([...joinedEventIds, groupId]);
      setEvents(
        events.map((ev) =>
          ev.group_id === groupId
            ? { ...ev, participant_count: ev.participant_count + 1 }
            : ev
        )
      );
      Alert.alert('जय श्री राम', 'तुम्ही या सत्संग जपात यशस्वीपणे सामील झालात! 🚩');
    }
  };

  // Helper to safely open URLs
  const handleOpenUrl = async (url?: string) => {
    if (!url) return;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(url);
      }
    } catch (e) {
      Alert.alert('त्रुटी', `लिंक उघडता आली नाही: ${url}`);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.screenTitle}>📿 {t('satsangTitle')}</Text>

      {/* Create New Group Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>+ {t('createEvent')}</Text>

        <Text style={styles.label}>🚩 {t('eventName')} *</Text>
        <TextInput
          style={[styles.input, errors.eventName ? styles.inputError : null]}
          placeholder="उदा. नवरात्री श्री राम नाम जप महोत्सव"
          placeholderTextColor="#757575"
          value={eventName}
          onChangeText={(text) => {
            setEventName(text);
            if (errors.eventName) setErrors({ ...errors, eventName: '' });
          }}
        />
        {errors.eventName ? <Text style={styles.errorText}>{errors.eventName}</Text> : null}

        <View style={styles.switchRow}>
          <Text style={styles.label}>🌐 सार्वजनिक कार्यक्रम (Public Event)</Text>
          <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ true: COLORS.primary }} />
        </View>

        <Text style={styles.label}>🏷️ {t('eventType')}</Text>
        <View style={styles.chipGroup}>
          {(['Satsang', 'Navratri', 'Akhand Jap', 'Special Event'] as const).map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.chip, eventType === type && styles.activeChip]}
              onPress={() => setEventType(type)}
            >
              <Text style={[styles.chipText, eventType === type && styles.activeChipText]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>🔁 {t('frequency')}</Text>
        <View style={styles.chipGroup}>
          {(['Daily', 'Weekly', 'One-time'] as const).map((freq) => (
            <TouchableOpacity
              key={freq}
              style={[styles.chip, frequency === freq && styles.activeChip]}
              onPress={() => setFrequency(freq)}
            >
              <Text style={[styles.chipText, frequency === freq && styles.activeChipText]}>
                {freq}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>👤 {t('organizer')} (नाव) *</Text>
        <TextInput
          style={[styles.input, errors.organizerName ? styles.inputError : null]}
          placeholder="उदा. राम भक्त मंडळ"
          placeholderTextColor="#757575"
          value={organizerName}
          onChangeText={(text) => {
            setOrganizerName(text);
            if (errors.organizerName) setErrors({ ...errors, organizerName: '' });
          }}
        />
        {errors.organizerName ? <Text style={styles.errorText}>{errors.organizerName}</Text> : null}

        <Text style={styles.label}>📞 आयोजक मोबाईल (Phone)</Text>
        <TextInput
          style={styles.input}
          placeholder="आयोजक मोबाईल नंबर"
          placeholderTextColor="#757575"
          keyboardType="phone-pad"
          value={organizerPhone}
          onChangeText={setOrganizerPhone}
        />

        {/* Point 12: WhatsApp Group Link Input */}
        <Text style={styles.label}>💬 व्हॉट्सॲप ग्रुप लिंक (WhatsApp Group Link)</Text>
        <TextInput
          style={styles.input}
          placeholder="उदा. https://chat.whatsapp.com/..."
          placeholderTextColor="#757575"
          value={whatsappLink}
          onChangeText={setWhatsappLink}
          autoCapitalize="none"
        />

        {/* Point 12: Google Maps Location Link Input */}
        <Text style={styles.label}>📍 गूगल मॅप लोकेशन लिंक (Google Maps Link)</Text>
        <TextInput
          style={styles.input}
          placeholder="उदा. https://maps.google.com/?q=..."
          placeholderTextColor="#757575"
          value={locationMapLink}
          onChangeText={setLocationMapLink}
          autoCapitalize="none"
        />

        <TouchableOpacity style={styles.createBtn} onPress={handleCreateEvent}>
          <Text style={styles.createBtnText}>{t('createEvent')} 🚩</Text>
        </TouchableOpacity>
      </View>

      {/* Active Events List */}
      <View style={styles.eventsSection}>
        <Text style={styles.sectionTitle}>उपलब्ध सत्संग कार्यक्रम ({events.length})</Text>
        {events.map((item) => {
          const isJoined = joinedEventIds.includes(item.group_id);

          return (
            <View key={item.group_id} style={styles.eventCard}>
              <View style={styles.eventTop}>
                <Text style={styles.eventBadge}>{item.event_type}</Text>
                <Text style={styles.countBadge}>{item.total_jap_count.toLocaleString()} जप</Text>
              </View>
              <Text style={styles.eventTitle}>{item.name}</Text>
              <Text style={styles.eventSub}>
                आयोजक: {item.organizer_name} | सहभागी: {item.participant_count} भक्त
              </Text>

              {/* Point 12 Action Buttons for Links */}
              <View style={styles.linksRow}>
                {item.whatsapp_link ? (
                  <TouchableOpacity
                    style={styles.whatsappBtn}
                    onPress={() => handleOpenUrl(item.whatsapp_link)}
                  >
                    <Text style={styles.whatsappBtnText}>💬 WhatsApp ग्रुप</Text>
                  </TouchableOpacity>
                ) : null}

                {item.location_map_link ? (
                  <TouchableOpacity
                    style={styles.mapsBtn}
                    onPress={() => handleOpenUrl(item.location_map_link)}
                  >
                    <Text style={styles.mapsBtnText}>📍 मॅप लोकेशन</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* Point 8: Working Join/Leave Event Button */}
              <TouchableOpacity
                style={[styles.joinBtn, isJoined && styles.joinedBtn]}
                onPress={() => handleToggleJoin(item.group_id)}
              >
                <Text style={[styles.joinBtnText, isJoined && styles.joinedBtnText]}>
                  {isJoined ? '✓ तुम्ही सामील आहात (Joined - सोडायचे का?)' : 'सामील व्हा (Join Event)'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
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
    marginBottom: 14,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
    marginBottom: 24,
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
    fontSize: 14,
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: '#FFEBEE',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 4,
  },
  chip: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeChip: {
    backgroundColor: COLORS.bgSaffronTint,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  activeChipText: {
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  createBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 18,
    ...SHADOWS.button,
  },
  createBtnText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
    fontSize: 15,
  },
  eventsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginBottom: 12,
  },
  eventCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  eventTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  eventBadge: {
    backgroundColor: COLORS.bgGoldTint,
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: 'bold',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  countBadge: {
    backgroundColor: COLORS.successBg,
    color: COLORS.success,
    fontSize: 11,
    fontWeight: 'bold',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  eventSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 10,
  },
  linksRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  whatsappBtn: {
    flex: 1,
    backgroundColor: '#25D366',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  whatsappBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  mapsBtn: {
    flex: 1,
    backgroundColor: '#4285F4',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  mapsBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  joinBtn: {
    backgroundColor: COLORS.gold,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  joinedBtn: {
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  joinBtnText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    fontSize: 13,
  },
  joinedBtnText: {
    color: COLORS.success,
    fontWeight: 'bold',
  },
});
