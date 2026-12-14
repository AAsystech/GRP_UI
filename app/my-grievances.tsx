import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { getGrievances, getProfile, type GrievanceRecord } from '../src/api/client';

type Language = 'en' | 'te';
const statuses: Record<string, [string, string]> = {
  OPEN: ['Open', 'తెరిచి ఉంది'], UNDER_REVIEW: ['Under review', 'సమీక్షలో ఉంది'],
  IN_PROGRESS: ['In progress', 'పనిలో ఉంది'], ON_HOLD: ['On hold', 'నిలిపివేయబడింది'],
  RESOLVED: ['Resolved', 'పరిష్కరించబడింది'], CLOSED: ['Closed', 'మూసివేయబడింది'],
  REOPENED: ['Reopened', 'మళ్లీ తెరవబడింది'],
};
const copy = {
  en: { brand: 'fixzup.', title: 'My grievances', back: 'Back to home', refresh: 'Refresh', loading: 'Loading your grievances…',
    empty: 'You have not submitted any grievances yet.', new: 'Submit a grievance', number: 'Reference', location: 'Location',
    status: 'Status', details: 'Details', error: 'We could not load your grievances. Please sign in again or retry.', retry: 'Try again', open: 'Open' },
  te: { brand: 'fixzup.', title: 'నా ఫిర్యాదులు', back: 'ప్రధాన పేజీకి తిరిగి వెళ్ళండి', refresh: 'రిఫ్రెష్', loading: 'మీ ఫిర్యాదులు లోడ్ అవుతున్నాయి…',
    empty: 'మీరు ఇంకా ఫిర్యాదులు సమర్పించలేదు.', new: 'ఫిర్యాదు నమోదు చేయండి', number: 'రిఫరెన్స్', location: 'ప్రాంతం',
    status: 'స్థితి', details: 'వివరాలు', error: 'ఫిర్యాదులను లోడ్ చేయలేకపోయాం. మళ్లీ సైన్ ఇన్ చేయండి లేదా ప్రయత్నించండి.', retry: 'మళ్లీ ప్రయత్నించండి', open: 'తెరువు' },
} as const;

export default function MyGrievancesScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [records, setRecords] = useState<GrievanceRecord[]>([]);
  const [selected, setSelected] = useState<GrievanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const t = copy[language];
  async function refresh(lang = language) {
    setLoading(true); setError(false);
    try { setRecords(await getGrievances(lang)); }
    catch { setError(true); }
    finally { setLoading(false); }
  }
  useEffect(() => { void getProfile().then((profile) => { setLanguage(profile.preferred_language); void refresh(profile.preferred_language); }).catch(() => void refresh()); }, []);

  return <ScrollView contentContainerStyle={styles.page}>
    <View style={styles.header}><Text style={styles.brand}>{t.brand}</Text><Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')}><Text style={styles.back}>← {t.back}</Text></Pressable></View>
    <View style={styles.content}><View style={styles.titleRow}><Text accessibilityRole="header" style={styles.title}>{t.title}</Text>
      <Pressable accessibilityRole="button" onPress={() => void refresh()} style={styles.refresh}><Text style={styles.refreshText}>{t.refresh}</Text></Pressable></View>
      {loading && <View style={styles.state}><ActivityIndicator color="#17161C" /><Text style={styles.muted}>{t.loading}</Text></View>}
      {error && <View style={styles.state}><Text accessibilityRole="alert" style={styles.error}>{t.error}</Text><Pressable onPress={() => void refresh()} style={styles.primary}><Text style={styles.primaryText}>{t.retry}</Text></Pressable></View>}
      {!loading && !error && records.length === 0 && <View style={styles.state}><Text style={styles.muted}>{t.empty}</Text><Pressable onPress={() => router.push('/new-grievance')} style={styles.primary}><Text style={styles.primaryText}>{t.new}</Text></Pressable></View>}
      {!loading && !error && records.map((record) => <Pressable key={record.ticket_id} accessibilityRole="button"
        accessibilityLabel={`${record.ticket_number}, ${record.title}, ${t.status}: ${statuses[record.current_status]?.[language === 'te' ? 1 : 0] ?? record.current_status}`}
        onPress={() => setSelected(selected?.ticket_id === record.ticket_id ? null : record)} style={styles.card}>
        <View style={styles.recordHead}><Text style={styles.ref}>{record.ticket_number}</Text><Text style={styles.tag}>{t.status}: {statuses[record.current_status]?.[language === 'te' ? 1 : 0] ?? record.current_status}</Text></View>
        <Text style={styles.recordTitle}>{record.title}</Text><Text style={styles.muted}>{t.location}: {record.area_label}</Text>
        {!!selected && selected.ticket_id === record.ticket_id && <View style={styles.details}>
          <Text style={styles.label}>{t.details}</Text><Text style={styles.body}>{record.description}</Text>
          <Text style={styles.muted}>{new Date(record.created_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text>
        </View>}
      </Pressable>)}
      {!loading && !error && records.length > 0 && <Pressable onPress={() => router.push('/new-grievance')} style={styles.primary}><Text style={styles.primaryText}>{t.new}</Text></Pressable>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: '#f5f5f7', padding: 18, paddingBottom: 36 },
  header: { width: '100%', maxWidth: 760, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  brand: { color: '#17161C', fontSize: 31, fontWeight: '900', letterSpacing: -2 }, back: { color: '#17161C', fontWeight: '600', padding: 10 },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', gap: 13 }, titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  title: { color: '#17161C', fontSize: 29, fontWeight: '700' }, refresh: { padding: 10, borderWidth: 1, borderColor: '#dedee2', borderRadius: 9 }, refreshText: { color: '#17161C' },
  state: { alignItems: 'center', gap: 13, padding: 25 }, muted: { color: '#62616b', lineHeight: 22 }, error: { color: '#a12630', textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dedee2', borderRadius: 15, padding: 17, gap: 8 }, recordHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  ref: { color: '#17161C', fontSize: 16, fontWeight: '700' }, tag: { color: '#17161C', backgroundColor: '#eaffb5', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: '600' },
  recordTitle: { color: '#17161C', fontSize: 18, fontWeight: '600' }, details: { borderTopWidth: 1, borderColor: '#dedee2', paddingTop: 12, gap: 7 }, label: { color: '#17161C', fontWeight: '600' }, body: { color: '#17161C', lineHeight: 23 },
  primary: { minHeight: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: '#C5FF43', borderWidth: 1, borderColor: '#17161C', borderRadius: 10, padding: 12 }, primaryText: { color: '#17161C', fontWeight: '700' },
});
