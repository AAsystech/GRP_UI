import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { getCitizenMessages, getProfile, type CitizenMessage } from '../src/api/client';
import { colors, pageWidth } from '../src/theme';

const copy = {
  en: { title: 'Messages', home: 'Home', grievances: 'My grievances', loading: 'Loading messages…', empty: 'There are no messages yet.', retry: 'Try again', error: 'Messages are unavailable. Please sign in again or retry.' },
  te: { title: 'సందేశాలు', home: 'ప్రధాన పేజీ', grievances: 'నా ఫిర్యాదులు', loading: 'సందేశాలను లోడ్ చేస్తోంది…', empty: 'ఇంకా సందేశాలు లేవు.', retry: 'మళ్లీ ప్రయత్నించండి', error: 'సందేశాలు అందుబాటులో లేవు. మళ్లీ సైన్ ఇన్ చేయండి లేదా ప్రయత్నించండి.' },
} as const;

export default function MessagesScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [messages, setMessages] = useState<CitizenMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const t = copy[language];
  async function refresh() {
    setLoading(true); setError(false);
    try { setMessages(await getCitizenMessages()); }
    catch { setError(true); }
    finally { setLoading(false); }
  }
  useEffect(() => { void getProfile().then((profile) => setLanguage(profile.preferred_language)).finally(() => void refresh()); }, []);
  async function changeLanguage(next: Language) {
    setLanguage(next);
    try {
      const profile = await getProfile();
      const { updateProfile } = await import('../src/api/client');
      await updateProfile({ first_name: profile.first_name, last_name: profile.last_name,
        address_line1: profile.address_line1, address_line2: profile.address_line2,
        postal_code: profile.postal_code, language: next });
    } catch { /* Current page keeps the selected language for this session. */ }
  }
  return <ScrollView contentContainerStyle={styles.page}>
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={<>
      <Pressable accessibilityRole="button" onPress={() => router.push('/my-grievances')} style={styles.nav}><Text style={styles.navText}>{t.grievances}</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.nav}><Text style={styles.navText}>{t.home}</Text></Pressable>
    </>} />
    <View style={styles.content}><Text accessibilityRole="header" style={styles.title}>{t.title}</Text>
      {loading && <View style={styles.state}><ActivityIndicator color={colors.ink} /><Text style={styles.muted}>{t.loading}</Text></View>}
      {error && <View style={styles.state}><Text accessibilityRole="alert" style={styles.error}>{t.error}</Text><Pressable accessibilityRole="button" onPress={() => void refresh()} style={styles.primary}><Text style={styles.primaryText}>{t.retry}</Text></Pressable></View>}
      {!loading && !error && !messages.length && <View style={styles.state}><Text style={styles.muted}>{t.empty}</Text></View>}
      {!loading && !error && messages.map((message, index) => <Pressable key={`${message.ticket_id}-${message.created_at}-${index}`} accessibilityRole="button" onPress={() => router.push('/my-grievances')} style={styles.card}>
        <View style={styles.row}><Text style={styles.reference}>{message.ticket_number}</Text><Text style={styles.date}>{new Date(message.created_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text></View>
        <Text style={styles.body}>{message.comment_text}</Text>
      </Pressable>)}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.paper, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 40 },
  content: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', gap: 14 }, title: { color: colors.ink, fontSize: 29, fontWeight: '700' },
  state: { alignItems: 'center', gap: 13, padding: 25 }, muted: { color: colors.muted, lineHeight: 22 }, error: { color: colors.error, textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 15, padding: 16, gap: 10 }, row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }, reference: { color: colors.ink, fontWeight: '700' }, date: { color: colors.muted, fontSize: 12 }, body: { color: colors.ink, lineHeight: 23 },
  primary: { minHeight: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 10, padding: 12 }, primaryText: { color: colors.ink, fontWeight: '700' },
  nav: { paddingHorizontal: 8, paddingVertical: 9 }, navText: { color: colors.white, fontWeight: '600' },
});
