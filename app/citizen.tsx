import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { beginEmailVerification, finishEmailVerification, getProfile, logout, updateProfile } from '../src/api/client';

type Profile = Awaited<ReturnType<typeof getProfile>>;
export default function CitizenHome() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [emailChallenge, setEmailChallenge] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [emailPending, setEmailPending] = useState(false);
  const router = useRouter();
  const showLocalBootstrap = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
  useEffect(() => { let active = true; getProfile().then((value) => { if (active) setProfile(value); }).catch(() => { if (active) setError(true); }); return () => { active = false; }; }, []);
  const te = profile?.preferred_language === 'te';
  return <ScrollView contentContainerStyle={styles.page}><View style={styles.card}>
    {!profile && !error && <ActivityIndicator />}
    {error && <><Text accessibilityRole="alert">Session unavailable. Please sign in again. / సెషన్ అందుబాటులో లేదు. మళ్లీ సైన్ ఇన్ చేయండి.</Text><Pressable accessibilityRole="button" onPress={() => router.replace('./signin')}><Text>Sign in / సైన్ ఇన్</Text></Pressable></>}
    {profile && <><View style={styles.header}><Text style={styles.brand}>fixzup.</Text><Pressable accessibilityRole="button" onPress={() => router.push('/my-grievances')} style={styles.nav}><Text style={styles.navText}>{te ? 'నా ఫిర్యాదులు' : 'My grievances'}</Text></Pressable></View>
      <View style={styles.hero}><Text accessibilityRole="header" style={styles.heroTitle}>{te ? 'మేము మీకు ఎలా సహాయం చేయగలం?' : 'How can we help you?'}</Text><Text style={styles.heroText}>{te ? 'మీ సమస్యను మీ మాటల్లో చెప్పండి.' : 'Tell us what needs attention.'}</Text></View>
      <Pressable accessibilityRole="button" onPress={() => router.push('/new-grievance')} style={styles.action}><Text style={styles.actionIcon}>＋</Text><View style={styles.actionCopy}><Text style={styles.actionTitle}>{te ? 'ఫిర్యాదు నమోదు చేయండి' : 'Submit a grievance'}</Text><Text style={styles.actionSub}>{te ? 'మీ సమస్యను వివరించండి' : 'Describe what happened'}</Text></View></Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/my-grievances')} style={styles.action}><Text style={styles.actionIcon}>≡</Text><View style={styles.actionCopy}><Text style={styles.actionTitle}>{te ? 'నా ఫిర్యాదులు' : 'Track my grievances'}</Text><Text style={styles.actionSub}>{te ? 'మీ ఫిర్యాదుల పురోగతిని చూడండి' : 'Check their progress'}</Text></View></Pressable>
      <Text accessibilityRole="header" style={styles.title}>{te ? 'స్వాగతం' : 'Welcome'}, {profile.first_name}</Text>
      <Text style={styles.heading}>{te ? 'మీ వివరాలు' : 'Your profile'}</Text>
      {showLocalBootstrap && <Pressable accessibilityRole="button" onPress={() => router.push('/admin-bootstrap')} style={styles.bootstrap}><Text style={styles.bootstrapText}>{te ? 'మొదటి నిర్వాహక సెటప్' : 'Set up the first administrator'}</Text></Pressable>}
      {!editing && <><Text>{profile.first_name} {profile.last_name}</Text><Text>{profile.address_line1}</Text>{!!profile.address_line2 && <Text>{profile.address_line2}</Text>}<Text>{profile.postal_code}</Text>
        {!!profile.email && <><Text>{profile.email} — {profile.email_verified ? (te ? 'ధృవీకరించబడింది' : 'Verified') : (te ? 'ధృవీకరించబడలేదు' : 'Not verified')}</Text>
          {!profile.email_verified && !emailChallenge && <Pressable disabled={emailPending} accessibilityRole="button" onPress={() => { setEmailPending(true); setEmailError(false); void beginEmailVerification().then((result) => { if (!result.challenge_id) throw new Error('unavailable'); setEmailChallenge(result.challenge_id); }).catch(() => setEmailError(true)).finally(() => setEmailPending(false)); }}><Text>{te ? 'ఈమెయిల్‌ను ధృవీకరించండి' : 'Verify email'}</Text></Pressable>}
          {!!emailChallenge && <><Text>{te ? 'ఈమెయిల్ కోడ్' : 'Email verification code'}</Text><TextInput accessibilityLabel={te ? 'ఈమెయిల్ కోడ్' : 'Email verification code'} value={emailOtp} onChangeText={setEmailOtp} secureTextEntry keyboardType="number-pad" maxLength={9} style={styles.input} /><Pressable disabled={emailPending} accessibilityRole="button" onPress={() => { setEmailPending(true); setEmailError(false); void finishEmailVerification(emailChallenge, emailOtp).then(() => getProfile()).then((value) => { setProfile(value); setEmailChallenge(''); setEmailOtp(''); }).catch(() => { setEmailChallenge(''); setEmailOtp(''); setEmailError(true); }).finally(() => setEmailPending(false)); }}><Text>{te ? 'కోడ్‌ను ధృవీకరించండి' : 'Verify code'}</Text></Pressable></>}
          {emailError && <Text accessibilityRole="alert">{te ? 'ధృవీకరణ విఫలమైంది. మళ్లీ సైన్ ఇన్ చేసి కొత్త కోడ్‌ను కోరండి.' : 'Verification failed. Sign in again and request a new code.'}</Text>}</>}
        <Pressable accessibilityRole="button" onPress={() => { setDraft({ ...profile }); setSaveError(false); setEditing(true); }} style={styles.button}><Text style={styles.buttonText}>{te ? 'వివరాలను మార్చండి' : 'Edit profile'}</Text></Pressable></>}
      {editing && draft && <>
        {([
          ['first_name', te ? 'మొదటి పేరు' : 'First name'],
          ['last_name', te ? 'ఇంటి పేరు' : 'Last name'],
          ['address_line1', te ? 'చిరునామా మొదటి పంక్తి' : 'Address line 1'],
          ['address_line2', te ? 'చిరునామా రెండవ పంక్తి (ఐచ్ఛికం)' : 'Address line 2 (optional)'],
          ['postal_code', te ? 'పిన్ / పోస్టల్ కోడ్' : 'PIN / Postal code'],
        ] as const).map(([key, label]) => <View key={key}><Text>{label}</Text><TextInput accessibilityLabel={label} style={styles.input} value={draft[key] ?? ''} onChangeText={(value) => setDraft({ ...draft, [key]: value })} /></View>)}
        {saveError && <Text accessibilityRole="alert">{te ? 'వివరాలను సేవ్ చేయలేకపోయాం. మళ్లీ ప్రయత్నించండి.' : 'Could not save your profile. Please try again.'}</Text>}
        <Pressable disabled={saving} accessibilityRole="button" style={styles.button} onPress={() => { setSaving(true); setSaveError(false); void updateProfile({ first_name: draft.first_name, last_name: draft.last_name, address_line1: draft.address_line1, address_line2: draft.address_line2 || null, postal_code: draft.postal_code, language: draft.preferred_language }).then(() => getProfile()).then((value) => { setProfile(value); setEditing(false); }).catch(() => setSaveError(true)).finally(() => setSaving(false)); }}><Text style={styles.buttonText}>{te ? 'సేవ్ చేయండి' : 'Save'}</Text></Pressable>
        <Pressable disabled={saving} accessibilityRole="button" onPress={() => setEditing(false)}><Text>{te ? 'రద్దు చేయండి' : 'Cancel'}</Text></Pressable>
      </>}
      <Pressable accessibilityRole="button" onPress={() => void logout().then(() => router.replace('./signin')).catch(() => setError(true))} style={styles.button}><Text style={{ color: '#fff' }}>{te ? 'సైన్ అవుట్' : 'Sign out'}</Text></Pressable></>}
  </View></ScrollView>;
}
const styles = StyleSheet.create({
  page: { flexGrow: 1, padding: 18, backgroundColor: '#f5f5f7', paddingBottom: 36 },
  card: { width: '100%', maxWidth: 760, alignSelf: 'center', backgroundColor: '#fff', padding: 24, borderWidth: 1, borderColor: '#dedee2', borderRadius: 20, gap: 13 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  brand: { color: '#17161C', fontSize: 30, fontWeight: '900', letterSpacing: -2 }, nav: { padding: 11, borderWidth: 1, borderColor: '#dedee2', borderRadius: 9 }, navText: { color: '#17161C', fontWeight: '600' },
  hero: { backgroundColor: '#17161C', borderRadius: 19, padding: 23, gap: 6 }, heroTitle: { color: '#C5FF43', fontSize: 26, fontWeight: '700' }, heroText: { color: '#C5C5C8', fontSize: 16, lineHeight: 24 },
  action: { minHeight: 88, borderWidth: 1, borderColor: '#dedee2', borderRadius: 15, padding: 17, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff' }, actionIcon: { color: '#17161C', backgroundColor: '#eaffb5', borderRadius: 12, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 7, fontSize: 25 }, actionCopy: { flex: 1, gap: 4 }, actionTitle: { color: '#17161C', fontSize: 18, fontWeight: '700' }, actionSub: { color: '#62616b' },
  bootstrap: { minHeight: 44, justifyContent: 'center', alignItems: 'flex-start' }, bootstrapText: { color: '#55545e', textDecorationLine: 'underline' },
  title: { fontSize: 25, fontWeight: '700', color: '#17161C', marginTop: 14 }, heading: { fontSize: 18, fontWeight: '600', color: '#17161C' }, button: { backgroundColor: '#17161C', padding: 14, alignItems: 'center', borderRadius: 10 }, buttonText: { color: '#fff' }, input: { minHeight: 48, borderWidth: 1, borderColor: '#c6c6cd', borderRadius: 8, padding: 10 },
});
