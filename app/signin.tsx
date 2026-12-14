import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GeographyPicker, type GeographySelection } from '../src/GeographyPicker';
import { beginLogin, beginRegistration, finishLogin, finishRegistration } from '../src/api/client';
import type { RegistrationRequest } from '../src/api/schema';

type Language = 'en' | 'te';
const copy = {
  en: { signIn: 'Sign in', description: 'Sign in using your verified mobile number or email.', contact: 'Mobile number or email',
    send: 'Send verification code', register: 'New citizen? Register', staffAccount: 'Verify a provisioned staff account', citizenAccount: 'Verify an administrator-created citizen account', back: 'Back to sign in',
    title: 'Citizen registration', first: 'First name', last: 'Last name', mobile: 'Mobile number', email: 'Email (optional)',
    address1: 'Address line 1', address2: 'Address line 2 (optional)', postal: 'PIN / Postal code',
    code: 'Verification code', verify: 'Verify code', registerSend: 'Verify mobile number',
    required: 'Complete all required fields and select your location.',
    failed: 'We could not complete the request. Please try again.', invalidMobile: 'Enter your mobile number with the country code, for example +91 followed by your number.', invalidEmail: 'Enter a valid email address, or leave it blank.', invalidProfile: 'Check the required profile, address and location fields.', retryCode: 'Verification failed or expired. Request a new code to try again.', limited: 'Too many requests. Please try again later.',
    registered: 'Registration complete. Sign in with a new verification code.', change: 'Change details' },
  te: { signIn: 'సైన్ ఇన్', description: 'మీ ధృవీకరించిన మొబైల్ నంబర్ లేదా ఈమెయిల్‌తో సైన్ ఇన్ చేయండి.', contact: 'మొబైల్ నంబర్ లేదా ఈమెయిల్',
    send: 'ధృవీకరణ కోడ్ పంపండి', register: 'కొత్త పౌరులా? నమోదు చేసుకోండి', staffAccount: 'సిబ్బంది ఖాతాను ధృవీకరించండి', citizenAccount: 'నిర్వాహకుడు సృష్టించిన పౌర ఖాతాను ధృవీకరించండి', back: 'సైన్ ఇన్‌కు తిరిగి వెళ్లండి',
    title: 'పౌరుల నమోదు', first: 'మొదటి పేరు', last: 'ఇంటి పేరు', mobile: 'మొబైల్ నంబర్', email: 'ఈమెయిల్ (ఐచ్ఛికం)',
    address1: 'చిరునామా మొదటి పంక్తి', address2: 'చిరునామా రెండవ పంక్తి (ఐచ్ఛికం)', postal: 'పిన్ / పోస్టల్ కోడ్',
    code: 'ధృవీకరణ కోడ్', verify: 'కోడ్‌ను ధృవీకరించండి', registerSend: 'మొబైల్ నంబర్‌ను ధృవీకరించండి',
    required: 'అవసరమైన అన్ని వివరాలు మరియు మీ ప్రాంతాన్ని ఎంచుకోండి.',
    failed: 'అభ్యర్థనను పూర్తి చేయలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.', invalidMobile: 'దేశం కోడ్‌తో మొబైల్ నంబర్ నమోదు చేయండి, ఉదాహరణకు +91 తర్వాత మీ నంబర్.', invalidEmail: 'సరైన ఈమెయిల్ నమోదు చేయండి లేదా ఖాళీగా వదిలేయండి.', invalidProfile: 'అవసరమైన వివరాలు, చిరునామా మరియు ప్రాంతాన్ని తనిఖీ చేయండి.', retryCode: 'ధృవీకరణ విఫలమైంది లేదా గడువు ముగిసింది. మళ్లీ ప్రయత్నించడానికి కొత్త కోడ్‌ను కోరండి.', limited: 'చాలా అభ్యర్థనలు వచ్చాయి. దయచేసి కొంతసేపటి తర్వాత ప్రయత్నించండి.',
    registered: 'నమోదు పూర్తయింది. కొత్త ధృవీకరణ కోడ్‌తో సైన్ ఇన్ చేయండి.', change: 'వివరాలను మార్చండి' },
} as const;

export default function SignInScreen() {
  const [language, setLanguage] = useState<Language>('en');
  const [registration, setRegistration] = useState(false);
  const [values, setValues] = useState({ contact: '', first: '', last: '', mobile: '', email: '', address1: '', address2: '', postal: '' });
  const [geo, setGeo] = useState<GeographySelection>(null);
  const [challenge, setChallenge] = useState('');
  const [pendingProfile, setPendingProfile] = useState<RegistrationRequest | null>(null);
  const [otp, setOtp] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();
  const t = copy[language];
  function profile(): RegistrationRequest | null {
    const find = (kind: string) => geo?.areas.find((item) => item.kind === kind)?.id;
    const state = find('STATE'), district = find('DISTRICT'), sub = find('SUB_DISTRICT'), local = find('LOCAL_BODY');
    const settlement = find('CITY') ?? find('VILLAGE');
    if (!geo || !state || !district || !sub || !local || !settlement || !values.first.trim() || !values.last.trim() || !values.mobile.trim() || !values.address1.trim() || !values.postal.trim()) return null;
    return { first_name: values.first.trim(), last_name: values.last.trim(), mobile: values.mobile.trim(),
      email: values.email.trim() || null, country_id: geo.countryId, state_area_id: state,
      district_area_id: district, sub_district_area_id: sub, local_body_area_id: local,
      city_area_id: settlement, address_line1: values.address1.trim(), address_line2: values.address2.trim() || null,
      postal_code: values.postal.trim(), language };
  }
  async function submit() {
    const data = registration ? (challenge ? pendingProfile : profile()) : null;
    if ((registration && !data) || (!registration && !values.contact.trim())) { setMessage(t.required); return; }
    setPending(true); setMessage('');
    try {
      if (!challenge) {
        const result = registration ? await beginRegistration(data!) : await beginLogin(values.contact.trim());
        if (!result.challenge_id) throw new Error('identity_unavailable');
        if (registration) setPendingProfile(data);
        setChallenge(result.challenge_id);
      } else if (registration) {
        await finishRegistration(challenge, data!, otp);
        setOtp(''); setChallenge(''); setPendingProfile(null); setRegistration(false); setGeo(null); setMessage(t.registered);
      } else {
        const result = await finishLogin(challenge, values.contact.trim(), otp);
        if (result.landing !== 'citizen' && !['administrator', 'officer', 'supervisor'].includes(result.landing)) {
          throw new Error('identity_unavailable');
        }
        setOtp(''); setChallenge('');
        router.replace(result.landing === 'citizen' ? './citizen' : './staff');
      }
    } catch (error) {
      const limited = error instanceof Error && error.message === 'rate_limit';
      if (challenge) { setChallenge(''); setPendingProfile(null); setOtp(''); if (registration) setGeo(null); }
      const code = error instanceof Error ? error.message : '';
      setMessage(limited ? t.limited : challenge ? t.retryCode : code === 'invalid_mobile' ? t.invalidMobile : code === 'invalid_email' ? t.invalidEmail : code === 'invalid_profile' ? t.invalidProfile : t.failed);
    }
    finally { setPending(false); }
  }
  const field = (key: keyof typeof values, label: string) => (
    <View key={key} style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholder={key === 'mobile' ? '+91…' : undefined} autoCapitalize={['first', 'last', 'address1', 'address2'].includes(key) ? 'words' : 'none'} value={values[key]}
        onChangeText={(value) => setValues((current) => ({ ...current, [key]: value }))} style={styles.input} />
    </View>
  );
  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.header}><Text style={styles.brand}>fix<Text style={styles.brandAccent}>z</Text>up.</Text><View style={styles.row}>
      {(['en', 'te'] as const).map((item) => <Pressable key={item} accessibilityRole="button"
        accessibilityState={{ selected: item === language }} onPress={() => setLanguage(item)} style={[styles.language, item === language && styles.selected]}>
        <Text style={item === language ? styles.selectedText : styles.text}>{item === 'en' ? 'English' : 'తెలుగు'}</Text>
      </Pressable>)}
    </View></View>
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>{registration ? t.title : t.signIn}</Text>
      {!registration && <Text style={styles.text}>{t.description}</Text>}
      {!challenge && (registration ? <>{field('first', t.first)}{field('last', t.last)}{field('mobile', t.mobile)}{field('email', t.email)}<GeographyPicker language={language} onChange={setGeo} />{field('address1', t.address1)}{field('address2', t.address2)}{field('postal', t.postal)}</> : field('contact', t.contact))}
      {!!challenge && <View style={styles.field}><Text style={styles.label}>{t.code}</Text><TextInput accessibilityLabel={t.code} keyboardType="number-pad" secureTextEntry value={otp} onChangeText={setOtp} maxLength={9} style={styles.input} /></View>}
      {!!message && <Text accessibilityRole="alert" style={styles.notice}>{message}</Text>}
      <Pressable disabled={pending} accessibilityRole="button" onPress={() => void submit()} style={[styles.disabled, pending && styles.pending]}>
        {pending ? <ActivityIndicator color="#17161C" /> : <Text style={styles.primaryText}>{challenge ? t.verify : registration ? t.registerSend : t.send}</Text>}
      </Pressable>
      <Pressable accessibilityRole="button" disabled={pending} onPress={() => { setOtp(''); setMessage(''); if (challenge) { setChallenge(''); setPendingProfile(null); if (registration) setGeo(null); } else { setRegistration(!registration); setGeo(null); } }} style={styles.link}><Text style={styles.linkText}>{challenge ? t.change : registration ? t.back : t.register}</Text></Pressable>
      {!registration && !challenge && <Pressable accessibilityRole="button" onPress={() => router.push('/staff-enroll')} style={styles.link}><Text style={styles.linkText}>{t.staffAccount}</Text></Pressable>}
      {!registration && !challenge && <Pressable accessibilityRole="button" onPress={() => router.push('/citizen-enroll')} style={styles.link}><Text style={styles.linkText}>{t.citizenAccount}</Text></Pressable>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: '#f5f5f7', padding: 18, paddingBottom: 34 },
  header: { width: '100%', maxWidth: 1000, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26 },
  brand: { color: '#17161C', fontSize: 34, fontWeight: '900', letterSpacing: -2.5 }, brandAccent: { color: '#87b322' }, row: { flexDirection: 'row', borderWidth: 1, borderColor: '#777780', borderRadius: 11, overflow: 'hidden', backgroundColor: '#fff' },
  language: { paddingHorizontal: 13, paddingVertical: 10, borderWidth: 0, minHeight: 44, justifyContent: 'center' }, selected: { backgroundColor: '#C5FF43' },
  selectedText: { color: '#17161C', fontWeight: '700' }, text: { color: '#17161C', lineHeight: 22 }, primaryText: { color: '#17161C', fontWeight: '700' },
  card: { width: '100%', maxWidth: 540, alignSelf: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#dedee2', borderRadius: 22, padding: 24, gap: 14 },
  title: { fontSize: 29, fontWeight: '700', color: '#17161C', letterSpacing: -0.7 }, field: { gap: 6 }, label: { fontWeight: '600', color: '#17161C' },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, padding: 11, color: '#17161C', backgroundColor: '#fff' },
  notice: { lineHeight: 21, color: '#664b16', backgroundColor: '#fff5dd', padding: 12, borderRadius: 9 },
  disabled: { minHeight: 52, backgroundColor: '#C5FF43', borderColor: '#17161C', borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10, marginTop: 4 }, pending: { opacity: 0.55 },
  link: { minHeight: 44, justifyContent: 'center' }, linkText: { color: '#17161C', textDecorationLine: 'underline', textAlign: 'center' },
});
