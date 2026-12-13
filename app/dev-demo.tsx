import { useEffect, useState } from 'react';
import { Link, Redirect } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getRuntimeStatus, previewIntake } from '../src/api/client';
import type { RuntimeStatus, WorkflowResult } from '../src/api/schema';

export default function DevelopmentDemoRoute() {
  return __DEV__ ? <DevelopmentDemo /> : <Redirect href="/" />;
}

function DevelopmentDemo() {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState<'en' | 'te'>('en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [runtime, setRuntime] = useState<RuntimeStatus | null>(null);
  const [runtimeLoaded, setRuntimeLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => getRuntimeStatus().then((status) => { if (active) { setRuntime(status); setRuntimeLoaded(true); } }).catch(() => { if (active) { setRuntime(null); setRuntimeLoaded(true); } });
    void refresh();
    const timer = setInterval(refresh, 5000);
    return () => { active = false; clearInterval(timer); };
  }, []);

  async function submit() {
    setLoading(true); setError(''); setResult(null);
    try { setResult(await previewIntake({ text, language })); }
    catch (e) { setError(e instanceof Error && e.name !== 'TypeError' ? e.message : 'The service is unavailable. Please try again shortly.'); }
    finally { setLoading(false); }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>GRP · LOCAL DEMO</Text>
        <Text accessibilityRole="header" style={styles.title}>Describe a local service issue</Text>
        <Text style={styles.help}>This preview uses synthetic text and a deterministic local workflow. It does not register a grievance.</Text>
        <Link href="./signin" style={styles.label}>Open sign-in design</Link>
        <View accessibilityLabel="Runtime status" style={styles.status}>
          <Text>Backend: {runtimeLoaded ? runtime?.api ?? 'unavailable' : 'loading'}</Text>
          <Text>PostgreSQL: {runtimeLoaded ? runtime?.database ?? 'unavailable' : 'loading'}</Text>
          <Text>Liquibase: {runtimeLoaded ? runtime?.liquibase ?? 'unavailable' : 'loading'}</Text>
          <Text>LangGraph: {runtime?.workflow ?? 'unavailable'} · {runtime?.provider ?? 'not reported'}</Text>
        </View>
        <Text style={styles.label}>Language</Text>
        <View style={styles.row}>
          {(['en', 'te'] as const).map((value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: language === value }} onPress={() => setLanguage(value)} style={[styles.choice, language === value && styles.selected]}><Text style={styles.choiceText}>{value === 'en' ? 'English' : 'తెలుగు'}</Text></Pressable>)}
        </View>
        <Text style={styles.label}>Description</Text>
        <TextInput accessibilityLabel="Description" multiline maxLength={5000} value={text} onChangeText={setText} placeholder={language === 'en' ? 'Example: Water supply is interrupted on our street.' : 'ఉదాహరణ: మా వీధిలో నీటి సరఫరా నిలిచిపోయింది.'} style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityLabel="Preview request" disabled={loading || text.trim().length < 3} onPress={submit} style={[styles.button, (loading || text.trim().length < 3) && styles.disabled]}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Preview request</Text>}
        </Pressable>
        {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        {!!result && <View accessibilityLiveRegion="polite" style={styles.result}><Text style={styles.resultTitle}>Needs human review</Text><Text>{result.summary}</Text><Text>Suggested category: {result.category_hint}</Text><Text>Official grievance created: {result.official_grievance_created ? 'Yes' : 'No'}</Text><Text style={styles.help}>Deterministic mock result; no decision was made.</Text></View>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f1f5f9' },
  card: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 28, gap: 14, backgroundColor: 'white', borderRadius: 18 },
  eyebrow: { color: '#16715a', fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#102b3f', fontSize: 28, fontWeight: '700' },
  help: { color: '#526476', lineHeight: 22 },
  status: { gap: 4, padding: 12, backgroundColor: '#f2f7f5', borderRadius: 8 },
  label: { color: '#102b3f', fontWeight: '600', marginTop: 6 },
  row: { flexDirection: 'row', gap: 10 },
  choice: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#b6c4cf' },
  selected: { borderColor: '#16715a', backgroundColor: '#e5f4ef' },
  choiceText: { color: '#102b3f' },
  input: { minHeight: 130, borderWidth: 1, borderColor: '#aab9c4', borderRadius: 8, padding: 12, textAlignVertical: 'top', color: '#102b3f' },
  button: { alignItems: 'center', padding: 14, backgroundColor: '#12664f', borderRadius: 8 },
  disabled: { opacity: 0.55 },
  buttonText: { color: 'white', fontWeight: '700' },
  error: { color: '#9f2735' },
  result: { padding: 16, gap: 8, backgroundColor: '#eff8f4', borderRadius: 8 },
  resultTitle: { color: '#12664f', fontWeight: '700', fontSize: 17 },
});
