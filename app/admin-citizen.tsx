import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GeographyPicker, type GeographySelection } from '../src/GeographyPicker';
import { getStaffDashboard, provisionCitizen } from '../src/api/client';
import type { RegistrationRequest } from '../src/api/schema';

type Lang = 'en' | 'te';
const words = {
  en: { title: 'Add a citizen', sub: 'The citizen must verify their mobile before signing in.', first: 'First name', last: 'Last name', mobile: 'Mobile number (+country code)', email: 'Email (optional)', address: 'Address line 1', address2: 'Address line 2 (optional)', postal: 'PIN / Postal code', language: 'Preferred language', english: 'English', telugu: 'Telugu', create: 'Create pending account', back: 'Back to dashboard', required: 'Complete the required fields and choose a full location.', failed: 'Could not create the citizen account.', success: 'Pending citizen account created. Ask the citizen to complete mobile verification from the sign-in page.' },
  te: { title: 'పౌరుడిని జోడించండి', sub: 'సైన్ ఇన్ చేయడానికి ముందు పౌరుడు మొబైల్‌ను ధృవీకరించాలి.', first: 'మొదటి పేరు', last: 'ఇంటి పేరు', mobile: 'మొబైల్ నంబర్ (+దేశ కోడ్)', email: 'ఈమెయిల్ (ఐచ్ఛికం)', address: 'చిరునామా మొదటి పంక్తి', address2: 'చిరునామా రెండవ పంక్తి (ఐచ్ఛికం)', postal: 'పిన్ / పోస్టల్ కోడ్', language: 'ఇష్టమైన భాష', english: 'ఆంగ్లం', telugu: 'తెలుగు', create: 'పెండింగ్ ఖాతా సృష్టించండి', back: 'డాష్‌బోర్డ్‌కు తిరిగి', required: 'అవసరమైన వివరాలు పూర్తి చేసి పూర్తి ప్రాంతాన్ని ఎంచుకోండి.', failed: 'పౌరుడి ఖాతాను సృష్టించలేకపోయాం.', success: 'పెండింగ్ పౌర ఖాతా సృష్టించబడింది. సైన్ ఇన్ పేజీలో మొబైల్ ధృవీకరణ పూర్తి చేయాలి.' },
} as const;

export default function AdminCitizenScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Lang>('en');
  const [geo, setGeo] = useState<GeographySelection>(null);
  const [values, setValues] = useState({ first_name: '', last_name: '', mobile: '', email: '', address_line1: '', address_line2: '', postal_code: '' });
  const [prefLanguage, setPrefLanguage] = useState<Lang>('en');
  const [working, setWorking] = useState(false);
  const [state, setState] = useState<'idle' | 'required' | 'failed' | 'success'>('idle');
  useEffect(() => { getStaffDashboard().then((data) => setLanguage(data.preferred_language ?? 'en')).catch(() => undefined); }, []);
  const t = words[language];
  const input = (key: keyof typeof values, label: string, keyboardType: 'default' | 'email-address' | 'phone-pad' = 'default') => <View style={styles.field} key={key}><Text style={styles.label}>{label}</Text><TextInput accessibilityLabel={label} style={styles.input} value={values[key]} onChangeText={(value) => setValues((old) => ({ ...old, [key]: value }))} keyboardType={keyboardType} autoCapitalize={keyboardType === 'default' ? 'words' : 'none'} /></View>;
  async function submit() {
    const find = (kind: string) => geo?.areas.find((item) => item.kind === kind)?.id;
    const stateId = find('STATE'), district = find('DISTRICT'), sub = find('SUB_DISTRICT'), local = find('LOCAL_BODY');
    const settlement = find('CITY') ?? find('VILLAGE');
    if (!stateId || !district || !sub || !local || !settlement || !values.first_name.trim() || !values.last_name.trim() || !values.mobile.trim() || !values.address_line1.trim() || !values.postal_code.trim()) { setState('required'); return; }
    const profile: RegistrationRequest = { first_name: values.first_name.trim(), last_name: values.last_name.trim(), mobile: values.mobile.trim(), email: values.email.trim() || null,
      country_id: geo!.countryId, state_area_id: stateId, district_area_id: district, sub_district_area_id: sub, local_body_area_id: local, city_area_id: settlement,
      address_line1: values.address_line1.trim(), address_line2: values.address_line2.trim() || null, postal_code: values.postal_code.trim(), language: prefLanguage };
    setWorking(true); setState('idle');
    try { await provisionCitizen(profile); setState('success'); setValues({ first_name: '', last_name: '', mobile: '', email: '', address_line1: '', address_line2: '', postal_code: '' }); setGeo(null); }
    catch { setState('failed'); } finally { setWorking(false); }
  }
  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled"><View style={styles.header}><Text style={styles.brand}>fix<Text style={styles.accent}>z</Text>up.</Text><Pressable onPress={() => router.replace('/admin')}><Text style={styles.link}>{t.back}</Text></Pressable></View><View style={styles.card}>
    <Text accessibilityRole="header" style={styles.title}>{t.title}</Text><Text style={styles.sub}>{t.sub}</Text>
    {input('first_name', t.first)}{input('last_name', t.last)}{input('mobile', t.mobile, 'phone-pad')}{input('email', t.email, 'email-address')}
    <View style={styles.field}><Text style={styles.label}>{t.language}</Text><View style={styles.row}>{(['en','te'] as const).map((item) => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: prefLanguage === item }} onPress={() => setPrefLanguage(item)} style={[styles.choice, prefLanguage === item && styles.selected]}><Text>{item === 'en' ? t.english : t.telugu}</Text></Pressable>)}</View></View>
    <Text style={styles.label}>{language === 'te' ? 'చిరునామా స్థానం' : 'Address location'}</Text><GeographyPicker language={language} onChange={setGeo}/>
    {input('address_line1', t.address)}{input('address_line2', t.address2)}{input('postal_code', t.postal)}
    {state !== 'idle' && <Text accessibilityRole="alert" style={state === 'success' ? styles.success : styles.error}>{t[state]}</Text>}
    <Pressable disabled={working} accessibilityRole="button" onPress={() => void submit()} style={[styles.primary, working && styles.disabled]}>{working ? <ActivityIndicator color="#17161C"/> : <Text style={styles.primaryText}>{t.create}</Text>}</Pressable>
  </View></ScrollView>;
}

const styles = StyleSheet.create({ page: { flexGrow: 1, padding: 18, backgroundColor: '#f5f5f7', paddingBottom: 36 }, header: { width: '100%', maxWidth: 760, alignSelf: 'center', marginBottom: 22, flexDirection: 'row', justifyContent: 'space-between' }, brand: { color: '#17161C', fontSize: 31, fontWeight: '900', letterSpacing: -2 }, accent: { color: '#87b322' }, link: { padding: 10, color: '#17161C', textDecorationLine: 'underline' }, card: { width: '100%', maxWidth: 760, alignSelf: 'center', backgroundColor: '#fff', padding: 24, borderWidth: 1, borderColor: '#dedee2', borderRadius: 20, gap: 14 }, title: { color: '#17161C', fontSize: 28, fontWeight: '700' }, sub: { color: '#62616b', lineHeight: 22 }, field: { gap: 6 }, label: { color: '#17161C', fontWeight: '600' }, input: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, padding: 11, color: '#17161C', backgroundColor: '#fff' }, row: { flexDirection: 'row', gap: 10 }, choice: { minHeight: 44, flex: 1, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10 }, selected: { backgroundColor: '#eaffb5', borderColor: '#17161C' }, primary: { minHeight: 52, backgroundColor: '#C5FF43', borderColor: '#17161C', borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10 }, primaryText: { color: '#17161C', fontWeight: '700' }, disabled: { opacity: 0.55 }, error: { color: '#7a2c20', padding: 12, backgroundColor: '#fff5dd', borderRadius: 9 }, success: { color: '#215622', padding: 12, backgroundColor: '#eff9e8', borderRadius: 9 } });
