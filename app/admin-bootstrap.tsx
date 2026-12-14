import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { bootstrapFirstAdministrator, getProfile } from '../src/api/client';

export default function AdminBootstrapScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<'en' | 'te'>('en');
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState(false);
  const [bootstrapError, setBootstrapError] = useState(false);
  useEffect(() => {
    let active = true;
    getProfile().then((profile) => { if (active) setLanguage(profile.preferred_language); })
      .catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const te = language === 'te';
  return <ScrollView contentContainerStyle={styles.page}>
    <View style={styles.header}><Text style={styles.brand}>fix<Text style={styles.accent}>z</Text>up.</Text></View>
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>{te ? 'మొదటి నిర్వాహక ఖాతా' : 'Set up the first administrator'}</Text>
      <Text style={styles.copy}>{te
        ? 'స్థానిక అభివృద్ధి వాతావరణంలో మాత్రమే ఈ చర్య అందుబాటులో ఉంటుంది. ఈ ఖాతాకు ధృవీకరించిన మొబైల్ మరియు ఈమెయిల్, అలాగే కొత్త సైన్-ఇన్ సెషన్ అవసరం.'
        : 'This one-time setup is available only in the local development app. Your account needs a verified mobile and email, plus a recent sign-in session.'}</Text>
      {loading && <ActivityIndicator color="#17161C" />}
      {error && <Text accessibilityRole="alert" style={styles.alert}>{te ? 'సెషన్ అందుబాటులో లేదు. మళ్లీ సైన్ ఇన్ చేయండి.' : 'Your session is unavailable. Please sign in again.'}</Text>}
      {bootstrapError && <Text accessibilityRole="alert" style={styles.alert}>{te ? 'సెటప్ కాలేదు. ధృవీకరించిన మొబైల్, ఈమెయిల్‌తో ఇటీవల సైన్ ఇన్ చేసి మళ్లీ ప్రయత్నించండి.' : 'Setup could not be completed. Verify both contacts, sign in again, and retry.'}</Text>}
      <Pressable disabled={loading || working || error} accessibilityRole="button" onPress={() => {
        setWorking(true); setBootstrapError(false);
        void bootstrapFirstAdministrator().then(() => router.replace('/staff'))
          .catch(() => setBootstrapError(true)).finally(() => setWorking(false));
      }} style={[styles.button, (loading || working || error) && styles.disabled]}>
        {working ? <ActivityIndicator color="#17161C" /> : <Text style={styles.buttonText}>{te ? 'నిర్వాహక సెటప్ పూర్తి చేయండి' : 'Complete administrator setup'}</Text>}
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.back}>
        <Text style={styles.backText}>{te ? 'ప్రొఫైల్‌కు తిరిగి వెళ్లండి' : 'Return to your profile'}</Text>
      </Pressable>
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: '#f5f5f7', padding: 18, paddingBottom: 36 },
  header: { width: '100%', maxWidth: 900, alignSelf: 'center', marginBottom: 24 },
  brand: { color: '#17161C', fontSize: 32, fontWeight: '900', letterSpacing: -2 }, accent: { color: '#87b322' },
  card: { width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: '#fff', padding: 24, borderWidth: 1, borderColor: '#dedee2', borderRadius: 20, gap: 16 },
  title: { color: '#17161C', fontSize: 27, fontWeight: '700' }, copy: { color: '#55545e', lineHeight: 24 },
  alert: { color: '#a12630', lineHeight: 22 },
  button: { minHeight: 52, backgroundColor: '#C5FF43', borderColor: '#17161C', borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10, padding: 12 },
  buttonText: { color: '#17161C', fontWeight: '700', textAlign: 'center' }, disabled: { opacity: 0.55 },
  back: { minHeight: 44, alignItems: 'center', justifyContent: 'center' }, backText: { color: '#17161C', textDecorationLine: 'underline' },
});
