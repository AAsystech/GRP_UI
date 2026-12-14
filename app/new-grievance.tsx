import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GeographyPicker, type GeographySelection } from '../src/GeographyPicker';
import { getProfile, submitGrievance, understandIntake } from '../src/api/client';
import { Platform } from 'react-native';

type Language = 'en' | 'te';
const copy = {
  en: { brand: 'fixzup.', title: 'Submit a grievance', intro: 'Describe what happened in your own words. Review your details before submitting.',
    subject: 'Short title', description: 'What happened?', subjectHint: 'A few words about the issue', descriptionHint: 'Include what happened and where. Do not include passwords or sensitive identity numbers.',
    location: 'Incident location', submit: 'Submit grievance', ai: 'Help me understand this with AI', aiNote: 'AI suggestions may be wrong. Your text is sent to the configured AI service only when you choose this action. Review suggestions; they do not decide or submit your grievance.',
    aiSummary: 'Suggested summary', clarification: 'Suggested clarification', uncertainty: 'Needs human review', correction: 'Review and correct the suggestion before continuing.',
    required: 'Add a title, describe the issue, and choose an incident location.', success: 'Grievance registered', reference: 'Reference number', back: 'Back to home', list: 'My grievances',
    aiError: 'AI assistance is unavailable. You can still submit your own description.', limited: 'AI request limit reached. Try again later.',
    submitError: 'We could not submit this grievance. Please retry.', conflict: 'This draft key was already used for different content. Start a new draft.', session: 'Your session expired. Sign in again.' },
  te: { brand: 'fixzup.', title: 'ఫిర్యాదు నమోదు చేయండి', intro: 'ఏం జరిగిందో మీ మాటల్లో వివరించండి. సమర్పించే ముందు వివరాలను పరిశీలించండి.',
    subject: 'సంక్షిప్త శీర్షిక', description: 'ఏం జరిగింది?', subjectHint: 'సమస్య గురించి కొన్ని పదాలు', descriptionHint: 'ఏం జరిగింది, ఎక్కడ జరిగిందో వివరించండి. పాస్‌వర్డ్‌లు లేదా సున్నితమైన గుర్తింపు సంఖ్యలను చేర్చవద్దు.',
    location: 'సమస్య జరిగిన ప్రదేశం', submit: 'ఫిర్యాదు సమర్పించండి', ai: 'AIతో వివరాలను అర్థం చేసుకోండి', aiNote: 'AI సూచనలు తప్పుగా ఉండవచ్చు. మీరు ఈ చర్యను ఎంచుకున్నప్పుడు మాత్రమే మీ వచనం కాన్ఫిగర్ చేసిన AI సేవకు పంపబడుతుంది. సూచనలను పరిశీలించండి; అవి ఫిర్యాదును నిర్ణయించవు లేదా సమర్పించవు.',
    aiSummary: 'సూచించిన సారాంశం', clarification: 'సూచించిన వివరణ ప్రశ్న', uncertainty: 'మానవ పరిశీలన అవసరం', correction: 'కొనసాగించే ముందు సూచనను పరిశీలించి సరిచేయండి.',
    required: 'శీర్షిక, సమస్య వివరణ, జరిగిన ప్రదేశాన్ని ఎంచుకోండి.', success: 'ఫిర్యాదు నమోదు అయింది', reference: 'రిఫరెన్స్ నంబర్', back: 'ప్రధాన పేజీకి తిరిగి వెళ్ళండి', list: 'నా ఫిర్యాదులు',
    aiError: 'AI సహాయం అందుబాటులో లేదు. మీరు మీ వివరణను సమర్పించవచ్చు.', limited: 'AI అభ్యర్థన పరిమితి చేరింది. తర్వాత ప్రయత్నించండి.',
    submitError: 'ఫిర్యాదును సమర్పించలేకపోయాం. మళ్లీ ప్రయత్నించండి.', conflict: 'ఈ డ్రాఫ్ట్ కీ వేరే వివరాలకు ఉపయోగించబడింది. కొత్త డ్రాఫ్ట్ ప్రారంభించండి.', session: 'మీ సెషన్ ముగిసింది. మళ్లీ సైన్ ఇన్ చేయండి.' },
} as const;

function newKey() {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (value) => {
    const random = Math.floor(Math.random() * 16);
    return (value === 'x' ? random : (random & 3) | 8).toString(16);
  });
}

export default function NewGrievanceScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<GeographySelection>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(newKey);
  const [aiResult, setAiResult] = useState<Awaited<ReturnType<typeof understandIntake>> | null>(null);
  const [busy, setBusy] = useState<'ai' | 'submit' | null>(null);
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');
  const t = copy[language];

  useEffect(() => { void getProfile().then((value) => setLanguage(value.preferred_language)).catch(() => undefined); }, []);
  const selectedArea = location?.areas.at(-1);
  async function askAI() {
    if (!description.trim()) { setMessage(t.required); return; }
    setBusy('ai'); setMessage('');
    try {
      const result = await understandIntake(description, language);
      setAiResult(result);
      if (!title.trim()) setTitle(result.subject);
    } catch (error) {
      setMessage(error instanceof Error && error.message === 'rate_limit' ? t.limited : t.aiError);
    } finally { setBusy(null); }
  }
  async function submit() {
    if (!title.trim() || !description.trim() || !selectedArea) { setMessage(t.required); return; }
    setBusy('submit'); setMessage('');
    try {
      const result = await submitGrievance({ idempotency_key: idempotencyKey, title: title.trim(),
        description: description.trim(), language, incident_area_id: selectedArea.id,
        source_channel: Platform.OS === 'web' ? 'WEB' : 'MOBILE' });
      setReference(result.ticket_number);
      setIdempotencyKey(newKey());
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      setMessage(code === 'session_expired' ? t.session : code === 'submission_conflict' ? t.conflict : t.submitError);
    } finally { setBusy(null); }
  }

  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.header}><Text style={styles.brand}>{t.brand}</Text><Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')}><Text style={styles.back}>← {t.back}</Text></Pressable></View>
    <View style={styles.card}>
      {!reference ? <>
        <Text accessibilityRole="header" style={styles.title}>{t.title}</Text><Text style={styles.muted}>{t.intro}</Text>
        <Text style={styles.label}>{t.subject} *</Text>
        <TextInput accessibilityLabel={t.subject} value={title} onChangeText={setTitle} maxLength={200} style={styles.input} />
        <Text style={styles.label}>{t.description} *</Text>
        <TextInput accessibilityLabel={t.description} value={description} onChangeText={(value) => { setDescription(value); setAiResult(null); }}
          multiline maxLength={5000} textAlignVertical="top" placeholder={t.descriptionHint} style={[styles.input, styles.textarea]} />
        <Pressable accessibilityRole="button" disabled={busy !== null} onPress={() => void askAI()} style={styles.secondary}>
          {busy === 'ai' ? <ActivityIndicator color="#17161C" /> : <Text style={styles.secondaryText}>{t.ai}</Text>}
        </Pressable>
        <Text style={styles.note}>{t.aiNote}</Text>
        {aiResult && <View style={styles.suggestion}>
          <Text style={styles.label}>{t.aiSummary}</Text><Text style={styles.body}>{aiResult.summary}</Text>
          {!!aiResult.clarification_question && <><Text style={styles.label}>{t.clarification}</Text><Text style={styles.body}>{aiResult.clarification_question}</Text></>}
          {!!aiResult.uncertainty && <><Text style={styles.label}>{t.uncertainty}</Text><Text style={styles.body}>{aiResult.uncertainty}</Text></>}
          <Text style={styles.muted}>{t.correction}</Text>
        </View>}
        <Text style={styles.locationTitle}>{t.location} *</Text>
        <GeographyPicker language={language} onChange={setLocation} />
        {!!message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
        <Pressable accessibilityRole="button" disabled={busy !== null} onPress={() => void submit()} style={styles.primary}>
          {busy === 'submit' ? <ActivityIndicator color="#17161C" /> : <Text style={styles.primaryText}>{t.submit}</Text>}
        </Pressable>
      </> : <View style={styles.success}>
        <Text style={styles.successIcon}>✓</Text><Text accessibilityRole="header" style={styles.title}>{t.success}</Text>
        <Text style={styles.muted}>{t.reference}</Text><Text accessibilityLabel={t.reference} style={styles.reference}>{reference}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/my-grievances')} style={styles.primary}><Text style={styles.primaryText}>{t.list}</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.secondary}><Text style={styles.secondaryText}>{t.back}</Text></Pressable>
      </View>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: '#f5f5f7', padding: 18, paddingBottom: 36 },
  header: { width: '100%', maxWidth: 760, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  brand: { color: '#17161C', fontSize: 31, fontWeight: '900', letterSpacing: -2 }, back: { color: '#17161C', fontWeight: '600', padding: 10 },
  card: { width: '100%', maxWidth: 760, alignSelf: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#dedee2', borderRadius: 22, padding: 24, gap: 10 },
  title: { color: '#17161C', fontSize: 28, lineHeight: 36, fontWeight: '700' }, muted: { color: '#62616b', lineHeight: 22 }, label: { color: '#17161C', fontWeight: '600', marginTop: 6 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, padding: 12, color: '#17161C', backgroundColor: '#fff' },
  textarea: { minHeight: 150, paddingTop: 13 }, secondary: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, alignItems: 'center', justifyContent: 'center', padding: 11, backgroundColor: '#f0f0f3' },
  secondaryText: { color: '#17161C', fontWeight: '600', textAlign: 'center' }, note: { color: '#62616b', backgroundColor: '#f0f0f3', padding: 12, borderRadius: 9, fontSize: 13, lineHeight: 20 },
  suggestion: { backgroundColor: '#f7f9f0', borderWidth: 1, borderColor: '#dce8bd', borderRadius: 12, padding: 14, gap: 5 }, body: { color: '#17161C', lineHeight: 22 }, locationTitle: { color: '#17161C', fontSize: 18, fontWeight: '700', marginTop: 10 },
  primary: { minHeight: 52, backgroundColor: '#C5FF43', borderWidth: 1, borderColor: '#17161C', borderRadius: 10, alignItems: 'center', justifyContent: 'center', padding: 12, marginTop: 8 }, primaryText: { color: '#17161C', fontWeight: '700' },
  error: { color: '#a12630', backgroundColor: '#fff1f1', padding: 12, borderRadius: 9 }, success: { alignItems: 'center', gap: 12, paddingVertical: 20 }, successIcon: { color: '#17161C', backgroundColor: '#eaffb5', overflow: 'hidden', borderRadius: 40, padding: 18, fontSize: 30 }, reference: { fontSize: 24, fontWeight: '700', color: '#17161C' },
});
