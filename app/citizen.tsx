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
  useEffect(() => { let active = true; getProfile().then((value) => { if (active) setProfile(value); }).catch(() => { if (active) setError(true); }); return () => { active = false; }; }, []);
  const te = profile?.preferred_language === 'te';
  return <ScrollView contentContainerStyle={styles.page}><View style={styles.card}>
    {!profile && !error && <ActivityIndicator />}
    {error && <><Text accessibilityRole="alert">Session unavailable. Please sign in again. / సెషన్ అందుబాటులో లేదు. మళ్లీ సైన్ ఇన్ చేయండి.</Text><Pressable accessibilityRole="button" onPress={() => router.replace('./signin')}><Text>Sign in / సైన్ ఇన్</Text></Pressable></>}
    {profile && <><Text accessibilityRole="header" style={styles.title}>{te ? 'స్వాగతం' : 'Welcome'}, {profile.first_name}</Text>
      <Text style={styles.heading}>{te ? 'మీ వివరాలు' : 'Your profile'}</Text>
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
const styles = StyleSheet.create({ page: { flexGrow: 1, padding: 24, backgroundColor: '#f7faf8' }, card: { width: '100%', maxWidth: 680, alignSelf: 'center', backgroundColor: '#fff', padding: 24, borderRadius: 16, gap: 12 }, title: { fontSize: 28, fontWeight: '700', color: '#183b36' }, heading: { fontSize: 18, fontWeight: '600', color: '#183b36' }, button: { backgroundColor: '#176b64', padding: 14, alignItems: 'center', borderRadius: 8 }, buttonText: { color: '#fff' }, input: { minHeight: 48, borderWidth: 1, borderColor: '#c6d2df', borderRadius: 8, padding: 10 } });
