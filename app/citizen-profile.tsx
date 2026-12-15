import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { beginEmailVerification, finishEmailVerification, getProfile, logout, updateProfile } from '../src/api/client';
import { colors, pageWidth } from '../src/theme';

type Profile = Awaited<ReturnType<typeof getProfile>>;
const copy = {
  en: { title: 'Your profile', back: 'Home', name: 'Name', first: 'First name', last: 'Last name', address: 'Address', line1: 'Address line 1', line2: 'Address line 2 (optional)', postal: 'PIN / postal code', email: 'Email', verified: 'Verified', notVerified: 'Not verified', verifyEmail: 'Verify email', otp: 'Email verification code', send: 'Send code', verify: 'Verify code', save: 'Save changes', cancel: 'Cancel', logout: 'Sign out', saved: 'Your profile was updated.', failed: 'We could not update your profile. Try again.', signIn: 'Sign in again.' },
  te: { title: 'మీ ప్రొఫైల్', back: 'ప్రధాన పేజీ', name: 'పేరు', first: 'మొదటి పేరు', last: 'ఇంటి పేరు', address: 'చిరునామా', line1: 'చిరునామా పంక్తి 1', line2: 'చిరునామా పంక్తి 2 (ఐచ్ఛికం)', postal: 'పిన్ / పోస్టల్ కోడ్', email: 'ఈమెయిల్', verified: 'ధృవీకరించబడింది', notVerified: 'ధృవీకరించలేదు', verifyEmail: 'ఈమెయిల్ ధృవీకరించండి', otp: 'ఈమెయిల్ ధృవీకరణ కోడ్', send: 'కోడ్ పంపండి', verify: 'కోడ్ ధృవీకరించండి', save: 'మార్పులను సేవ్ చేయండి', cancel: 'రద్దు', logout: 'సైన్ అవుట్', saved: 'మీ ప్రొఫైల్ నవీకరించబడింది.', failed: 'ప్రొఫైల్‌ను నవీకరించలేకపోయాం. మళ్లీ ప్రయత్నించండి.', signIn: 'మళ్లీ సైన్ ఇన్ చేయండి.' },
} as const;

export default function CitizenProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [draft, setDraft] = useState<Profile | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [challenge, setChallenge] = useState('');
  const [otp, setOtp] = useState('');
  const t = copy[language];

  async function load() {
    setLoading(true);
    try { const value = await getProfile(); setProfile(value); setDraft(value); setLanguage(value.preferred_language); }
    catch { setMessage(t.signIn); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function changeLanguage(next: Language) {
    setLanguage(next);
    if (!profile) return;
    try {
      await updateProfile({ first_name: profile.first_name, last_name: profile.last_name,
        address_line1: profile.address_line1, address_line2: profile.address_line2,
        postal_code: profile.postal_code, language: next });
      setProfile({ ...profile, preferred_language: next });
      setDraft((current) => current ? { ...current, preferred_language: next } : current);
    } catch { setLanguage(profile.preferred_language); }
  }
  function updateField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  }
  async function save() {
    if (!draft) return;
    setSaving(true); setMessage('');
    try {
      await updateProfile({ first_name: draft.first_name, last_name: draft.last_name,
        address_line1: draft.address_line1, address_line2: draft.address_line2,
        postal_code: draft.postal_code, language: draft.preferred_language });
      const value = await getProfile(); setProfile(value); setDraft(value); setMessage(t.saved);
    } catch { setMessage(t.failed); }
    finally { setSaving(false); }
  }
  async function requestEmail() {
    setSaving(true); setMessage('');
    try { setChallenge((await beginEmailVerification()).challenge_id ?? ''); }
    catch { setMessage(t.failed); }
    finally { setSaving(false); }
  }
  async function verifyEmail() {
    setSaving(true); setMessage('');
    try { await finishEmailVerification(challenge, otp); setChallenge(''); setOtp(''); await load(); }
    catch { setChallenge(''); setOtp(''); setMessage(t.failed); }
    finally { setSaving(false); }
  }

  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={<Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.quiet}><Text style={styles.quietText}>{t.back}</Text></Pressable>} />
    <View style={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>{t.title}</Text>
      {loading && <ActivityIndicator color={colors.ink} />}
      {!loading && profile && draft && <>
        <View style={styles.card}>
          <Text style={styles.section}>{t.name}</Text>
          <Text style={styles.label}>{t.first}</Text><TextInput accessibilityLabel={t.first} value={draft.first_name} onChangeText={(value) => updateField('first_name', value)} style={styles.input} />
          <Text style={styles.label}>{t.last}</Text><TextInput accessibilityLabel={t.last} value={draft.last_name} onChangeText={(value) => updateField('last_name', value)} style={styles.input} />
          <Text style={styles.section}>{t.address}</Text>
          <Text style={styles.label}>{t.line1}</Text><TextInput accessibilityLabel={t.line1} value={draft.address_line1} onChangeText={(value) => updateField('address_line1', value)} style={styles.input} />
          <Text style={styles.label}>{t.line2}</Text><TextInput accessibilityLabel={t.line2} value={draft.address_line2 ?? ''} onChangeText={(value) => updateField('address_line2', value || null)} style={styles.input} />
          <Text style={styles.label}>{t.postal}</Text><TextInput accessibilityLabel={t.postal} value={draft.postal_code} onChangeText={(value) => updateField('postal_code', value)} style={styles.input} />
          <Pressable accessibilityRole="button" disabled={saving} onPress={() => void save()} style={styles.primary}><Text style={styles.primaryText}>{t.save}</Text></Pressable>
        </View>
        <View style={styles.card}>
          <Text style={styles.section}>{t.email}</Text>
          <Text style={styles.email}>{profile.email ?? '—'}</Text>
          <Text style={styles.muted}>{profile.email_verified ? t.verified : t.notVerified}</Text>
          {!profile.email_verified && !challenge && <Pressable accessibilityRole="button" disabled={saving} onPress={() => void requestEmail()} style={styles.secondary}><Text style={styles.secondaryText}>{t.verifyEmail}</Text></Pressable>}
          {!!challenge && <><Text style={styles.label}>{t.otp}</Text><TextInput accessibilityLabel={t.otp} value={otp} onChangeText={setOtp} keyboardType="number-pad" secureTextEntry maxLength={9} style={styles.input} />
            <Pressable accessibilityRole="button" disabled={saving || otp.length < 4} onPress={() => void verifyEmail()} style={styles.primary}><Text style={styles.primaryText}>{t.verify}</Text></Pressable></>}
        </View>
        {!!message && <Text accessibilityRole="alert" style={styles.message}>{message}</Text>}
        <Pressable accessibilityRole="button" disabled={saving} onPress={() => void logout().then(() => router.replace('/signin'))} style={styles.signOut}><Text style={styles.signOutText}>{t.logout}</Text></Pressable>
      </>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.paper, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 35 },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', gap: 14 },
  title: { color: colors.ink, fontSize: 30, lineHeight: 38, fontWeight: '700', marginBottom: 5 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 20, gap: 10 },
  section: { color: colors.ink, fontSize: 18, fontWeight: '700', marginTop: 4 }, label: { color: colors.ink, fontSize: 14, fontWeight: '600', marginTop: 4 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#B9B9C2', borderRadius: 10, paddingHorizontal: 12, color: colors.ink, backgroundColor: colors.white },
  primary: { minHeight: 50, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 10, alignItems: 'center', justifyContent: 'center', padding: 12, marginTop: 8 }, primaryText: { color: colors.ink, fontWeight: '700' },
  secondary: { minHeight: 46, borderWidth: 1, borderColor: colors.line, borderRadius: 10, justifyContent: 'center', alignItems: 'center', padding: 11 }, secondaryText: { color: colors.ink, fontWeight: '600' },
  email: { color: colors.ink, fontSize: 16 }, muted: { color: colors.muted }, message: { color: colors.error, backgroundColor: colors.white, borderRadius: 10, padding: 12 },
  quiet: { paddingHorizontal: 12, paddingVertical: 10 }, quietText: { color: colors.white, fontWeight: '600' },
  signOut: { minHeight: 48, justifyContent: 'center', alignItems: 'center' }, signOutText: { color: colors.muted, fontWeight: '600' },
});
