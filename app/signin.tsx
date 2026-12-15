import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { GeographyPicker, type GeographySelection } from '../src/GeographyPicker';
import { beginLogin, beginRegistration, finishLogin, finishRegistration, getCountries } from '../src/api/client';
import type { CountryOption, RegistrationRequest } from '../src/api/schema';

type Language = 'en' | 'te';
const copy = {
  en: { signIn: 'Sign in', description: 'Enter your mobile number to receive a code.', emailDescription: 'Enter your verified email address to receive a code.', contact: 'Mobile number', emailContact: 'Verified email address', country: 'Country',
    seeSaySolve: 'See it. Say it. Solve it.', services: 'AI-powered citizen services', company: 'A product of AA Sys Technologies', useEmail: 'Use verified email instead', useMobile: 'Use mobile number instead',
    contactPlaceholder: '+91 …', emailPlaceholder: 'you@example.com', countryLoading: 'Loading service countries…', countryUnavailable: 'Service country unavailable',
    send: 'Send OTP', register: 'New citizen? Register', otherAccounts: 'Other account options', staffAccount: 'Verify a provisioned staff account', citizenAccount: 'Verify an administrator-created citizen account', back: 'Back to sign in',
    title: 'Citizen registration', first: 'First name', last: 'Last name', mobile: 'Mobile number', email: 'Email (optional)',
    address1: 'Address line 1', address2: 'Address line 2 (optional)', postal: 'PIN / Postal code',
    code: 'Verification code', verify: 'Verify code', registerSend: 'Verify mobile number',
    required: 'Complete all required fields and select your location.',
    failed: 'We could not complete the request. Please try again.', invalidMobile: 'Enter your mobile number with the country code, for example +91 followed by your number.', invalidEmail: 'Enter a valid email address, or leave it blank.', invalidProfile: 'Check the required profile, address and location fields.', retryCode: 'Verification failed or expired. Request a new code to try again.', limited: 'Too many requests. Please try again later.',
    registered: 'Registration complete. Sign in with a new verification code.', change: 'Change details' },
  te: { signIn: 'సైన్ ఇన్', description: 'కోడ్ పొందడానికి మీ మొబైల్ నంబర్ నమోదు చేయండి.', emailDescription: 'కోడ్ పొందడానికి మీ ధృవీకరించిన ఈమెయిల్ నమోదు చేయండి.', contact: 'మొబైల్ నంబర్', emailContact: 'ధృవీకరించిన ఈమెయిల్', country: 'దేశం',
    seeSaySolve: 'చూడండి. చెప్పండి. పరిష్కరించండి.', services: 'AI ఆధారిత పౌర సేవలు', company: 'AA Sys Technologies ఉత్పత్తి', useEmail: 'బదులుగా ధృవీకరించిన ఈమెయిల్ వాడండి', useMobile: 'బదులుగా మొబైల్ నంబర్ వాడండి',
    contactPlaceholder: '+91 …', emailPlaceholder: 'మీరు@example.com', countryLoading: 'సేవా దేశాలను లోడ్ చేస్తోంది…', countryUnavailable: 'సేవా దేశం అందుబాటులో లేదు',
    send: 'ఓటీపీ పంపండి', register: 'కొత్త పౌరులా? నమోదు చేసుకోండి', otherAccounts: '\u0c07\u0c24\u0c30 \u0c16\u0c3e\u0c24\u0c3e \u0c0e\u0c02\u0c2a\u0c3f\u0c15\u0c32\u0c41', staffAccount: 'సిబ్బంది ఖాతాను ధృవీకరించండి', citizenAccount: 'నిర్వాహకుడు సృష్టించిన పౌర ఖాతాను ధృవీకరించండి', back: 'సైన్ ఇన్‌కు తిరిగి వెళ్లండి',
    title: 'పౌరుల నమోదు', first: 'మొదటి పేరు', last: 'ఇంటి పేరు', mobile: 'మొబైల్ నంబర్', email: 'ఈమెయిల్ (ఐచ్ఛికం)',
    address1: 'చిరునామా మొదటి పంక్తి', address2: 'చిరునామా రెండవ పంక్తి (ఐచ్ఛికం)', postal: 'పిన్ / పోస్టల్ కోడ్',
    code: 'ధృవీకరణ కోడ్', verify: 'కోడ్‌ను ధృవీకరించండి', registerSend: 'మొబైల్ నంబర్‌ను ధృవీకరించండి',
    required: 'అవసరమైన అన్ని వివరాలు మరియు మీ ప్రాంతాన్ని ఎంచుకోండి.',
    failed: 'అభ్యర్థనను పూర్తి చేయలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.', invalidMobile: 'దేశం కోడ్‌తో మొబైల్ నంబర్ నమోదు చేయండి, ఉదాహరణకు +91 తర్వాత మీ నంబర్.', invalidEmail: 'సరైన ఈమెయిల్ నమోదు చేయండి లేదా ఖాళీగా వదిలేయండి.', invalidProfile: 'అవసరమైన వివరాలు, చిరునామా మరియు ప్రాంతాన్ని తనిఖీ చేయండి.', retryCode: 'ధృవీకరణ విఫలమైంది లేదా గడువు ముగిసింది. మళ్లీ ప్రయత్నించడానికి కొత్త కోడ్‌ను కోరండి.', limited: 'చాలా అభ్యర్థనలు వచ్చాయి. దయచేసి కొంతసేపటి తర్వాత ప్రయత్నించండి.',
    registered: 'నమోదు పూర్తయింది. కొత్త ధృవీకరణ కోడ్‌తో సైన్ ఇన్ చేయండి.', change: 'వివరాలను మార్చండి' },
} as const;

export default function SignInScreen() {
  const { width, height } = useWindowDimensions();
  const wide = width > 700;
  const [language, setLanguage] = useState<Language>('en');
  const [registration, setRegistration] = useState(false);
  const [emailLogin, setEmailLogin] = useState(false);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countryId, setCountryId] = useState<number | null>(null);
  const [showCountries, setShowCountries] = useState(false);
  const [countriesReady, setCountriesReady] = useState(false);
  const [values, setValues] = useState({ contact: '', first: '', last: '', mobile: '', email: '', address1: '', address2: '', postal: '' });
  const [geo, setGeo] = useState<GeographySelection>(null);
  const [challenge, setChallenge] = useState('');
  const [pendingProfile, setPendingProfile] = useState<RegistrationRequest | null>(null);
  const [otp, setOtp] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [showOtherAccounts, setShowOtherAccounts] = useState(false);
  const router = useRouter();
  const t = copy[language];
  const serviceCountry = countries.find((country) => country.id === countryId) ?? countries[0];
  useEffect(() => {
    let active = true;
    void getCountries().then((items) => { if (active) { setCountries(items); setCountryId(items[0]?.id ?? null); setCountriesReady(true); } })
      .catch(() => { if (active) setCountriesReady(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const cropStyle = document.createElement('style');
    const artPosition = wide ? '100% 50%' : '100% 0%';
    const shade = wide
      ? 'linear-gradient(90deg,rgba(18,18,18,.42),transparent 65%)'
      : 'linear-gradient(180deg,#17161c44 0,#17161c22 150px,#24231e 340px)';
    cropStyle.textContent = `#fixzup-hero-art { width:100% !important; height:100% !important; }
      #fixzup-hero-art img, img[src*="fixzup-art.webp"] { width:100% !important; height:100% !important; object-fit:cover !important; object-position:${artPosition} !important; }
      #fixzup-hero-shade { background:${shade} !important; }
      #fixzup-brand-intro { ${wide ? '' : 'background:linear-gradient(90deg,#17161caa,transparent) !important;'} }`;
    document.head.appendChild(cropStyle);
    return () => cropStyle.remove();
  }, [wide]);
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
        router.replace(result.landing === 'citizen' ? '/citizen' : result.landing === 'administrator' ? '/admin' : '/staff');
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
  return <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled">
      <View style={[styles.header, !wide && styles.headerMobile]}>
      <View style={styles.headerBrand}>
        <Image accessibilityLabel="FixZup" source={require('../assets/fixzup-logo.png')} style={[styles.headerLogo, !wide && styles.headerLogoMobile]} resizeMode="contain" />
        <Text style={[styles.headerWordmark, !wide && styles.headerWordmarkMobile]}>FixZup</Text>
        {wide && <View style={styles.headerCaption}><Text style={styles.headerCaptionText}>{t.services}</Text><Text style={styles.headerCaptionSmall}>Citizen services</Text></View>}
      </View>
      <View style={styles.languageGroup}>
        {(['en', 'te'] as const).map((item) => <Pressable key={item} accessibilityRole="button"
          accessibilityState={{ selected: item === language }} onPress={() => setLanguage(item)} style={[styles.language, item === language && styles.selected]}>
          <Text style={[styles.languageText, item === language && styles.selectedText]}>{item === 'en' ? 'English' : 'తెలుగు'}</Text>
        </Pressable>)}
      </View>
    </View>
    <View style={[styles.hero, wide && { minHeight: Math.max(height - 76, 680) }]}>
      <ImageBackground nativeID="fixzup-hero-art" accessibilityIgnoresInvertColors source={require('../assets/fixzup-art.webp')} style={[styles.heroArt, wide ? styles.heroArtWide : styles.heroArtMobile]} resizeMode="cover" />
      <View nativeID="fixzup-hero-shade" pointerEvents="none" style={[styles.heroShade, wide ? styles.heroShadeWide : styles.heroShadeMobile]} />
      <View style={[styles.heroContent, wide ? styles.heroContentWide : styles.heroContentMobile]}>
        <View nativeID="fixzup-brand-intro" style={[styles.intro, !wide && styles.introMobile]}>
          <View style={[styles.heroWordmark, !wide && styles.heroWordmarkMobile]}>
            <Image accessibilityLabel="FixZup" source={require('../assets/fixzup-logo.png')} style={[styles.heroLogo, !wide && styles.heroLogoMobile]} resizeMode="contain" />
            <Text style={[styles.wordmark, !wide && styles.wordmarkMobile]}>Fix<Text style={styles.wordmarkAccent}>Z</Text>up</Text>
          </View>
          <Text style={styles.tagline}>{t.seeSaySolve}</Text>
          <Text style={styles.serviceLine}>{t.services}</Text>
          <Text style={styles.companyLine}>{t.company}</Text>
        </View>
        <View style={[styles.card, !wide && styles.cardMobile]}>
          <Text accessibilityRole="header" style={styles.title}>{registration ? t.title : t.signIn}</Text>
          {!registration && !challenge && <Text style={styles.description}>{emailLogin ? t.emailDescription : t.description}</Text>}
          {!challenge && (registration ? <>{field('first', t.first)}{field('last', t.last)}{field('mobile', t.mobile)}{field('email', t.email)}<GeographyPicker language={language} onChange={setGeo} />{field('address1', t.address1)}{field('address2', t.address2)}{field('postal', t.postal)}</> : <>
            {!emailLogin && <View style={styles.field}>
              <Text style={styles.label}>{t.country}</Text>
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: countries.length < 2 }} disabled={countries.length < 2} onPress={() => setShowCountries(!showCountries)} style={styles.countrySelect}>
                <Text style={styles.countryText}>{serviceCountry?.label ?? (countriesReady ? t.countryUnavailable : t.countryLoading)}</Text><Text style={styles.countryArrow}>⌄</Text>
              </Pressable>
              {showCountries && countries.map((country) => <Pressable key={country.id} accessibilityRole="button" onPress={() => { setCountryId(country.id); setShowCountries(false); }} style={styles.countryOption}><Text style={styles.countryText}>{country.label}</Text></Pressable>)}
            </View>}
            <View style={styles.field}><Text style={styles.label}>{emailLogin ? t.emailContact : t.contact}</Text>
              <TextInput accessibilityLabel={emailLogin ? t.emailContact : t.contact} keyboardType={emailLogin ? 'email-address' : 'phone-pad'} autoCapitalize="none" autoCorrect={false} placeholder={emailLogin ? t.emailPlaceholder : t.contactPlaceholder} value={values.contact} onChangeText={(value) => setValues((current) => ({ ...current, contact: value }))} style={styles.input} />
            </View>
          </>)}
          {!!challenge && <View style={styles.field}><Text style={styles.label}>{t.code}</Text><TextInput accessibilityLabel={t.code} keyboardType="number-pad" secureTextEntry value={otp} onChangeText={setOtp} maxLength={9} style={styles.input} /></View>}
          {!!message && <Text accessibilityRole="alert" style={styles.notice}>{message}</Text>}
          <Pressable disabled={pending} accessibilityRole="button" onPress={() => void submit()} style={[styles.primaryButton, pending && styles.pending]}>
            {pending ? <ActivityIndicator color="#17161C" /> : <Text style={styles.primaryText}>{challenge ? t.verify : registration ? t.registerSend : t.send}</Text>}
          </Pressable>
          {!registration && !challenge && <Pressable accessibilityRole="button" onPress={() => { setEmailLogin(!emailLogin); setValues((current) => ({ ...current, contact: '' })); setMessage(''); }} style={styles.link}><Text style={styles.linkText}>{emailLogin ? t.useMobile : t.useEmail}</Text></Pressable>}
          <Pressable accessibilityRole="button" disabled={pending} onPress={() => { setOtp(''); setMessage(''); if (challenge) { setChallenge(''); setPendingProfile(null); if (registration) setGeo(null); } else { setRegistration(!registration); setGeo(null); setEmailLogin(false); } }} style={styles.link}><Text style={styles.linkText}>{challenge ? t.change : registration ? t.back : t.register}</Text></Pressable>
          {!registration && !challenge && <>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: showOtherAccounts }} onPress={() => setShowOtherAccounts(!showOtherAccounts)} style={styles.otherAccountToggle}>
              <Text style={styles.otherAccountText}>{showOtherAccounts ? '▾' : '▸'} {t.otherAccounts}</Text>
            </Pressable>
            {showOtherAccounts && <>
              <Pressable accessibilityRole="button" onPress={() => router.push('/staff-enroll')} style={styles.extraLink}><Text style={styles.extraLinkText}>{t.staffAccount}</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => router.push('/citizen-enroll')} style={styles.extraLink}><Text style={styles.extraLinkText}>{t.citizenAccount}</Text></Pressable>
            </>}
          </>}
        </View>
      </View>
    </View>
    <View style={styles.footer}>
      <Text style={styles.footerText}>FixZup · Citizen services</Text>
      <Text style={styles.footerBrand}>A product of AA Sys Technologies</Text>
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#24231e' }, pageContent: { flexGrow: 1 },
  header: { minHeight: 76, paddingHorizontal: 24, paddingVertical: 10, backgroundColor: '#17161C', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  headerMobile: { minHeight: 65, paddingHorizontal: 16, paddingVertical: 8 },
  headerBrand: { flexDirection: 'row', alignItems: 'center', gap: 9 }, headerLogo: { width: 38, height: 38 }, headerWordmark: { color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: -1 },
  headerLogoMobile: { width: 32, height: 32 }, headerWordmarkMobile: { fontSize: 21 },
  headerCaption: { marginLeft: 8, borderLeftWidth: 1, borderLeftColor: '#777780', paddingLeft: 12 }, headerCaptionText: { color: '#fff', fontSize: 13 }, headerCaptionSmall: { color: '#C5C5C8', fontSize: 11, marginTop: 2 },
  languageGroup: { flexDirection: 'row', borderWidth: 1, borderColor: '#777780', borderRadius: 11, overflow: 'hidden', backgroundColor: '#fff' },
  language: { paddingHorizontal: 13, paddingVertical: 9, minHeight: 44, justifyContent: 'center', backgroundColor: '#fff' }, selected: { backgroundColor: '#C5FF43' },
  languageText: { color: '#17161C', fontWeight: '600' }, selectedText: { color: '#17161C', fontWeight: '700' },
  hero: { flexGrow: 1, backgroundColor: '#24231e', position: 'relative' }, heroArt: { position: 'absolute', left: 0, right: 0, top: 0 },
  heroArtWide: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, width: '100%', height: '100%' }, heroArtMobile: { height: 340, width: '100%' },
  heroShade: { position: 'absolute', left: 0, right: 0, top: 0 }, heroShadeWide: { left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(23,22,28,0.20)' },
  heroShadeMobile: { height: 340, backgroundColor: 'rgba(23,22,28,0.30)' },
  heroContent: { width: '100%', maxWidth: 1400, alignSelf: 'center', gap: 16 }, heroContentWide: { flexGrow: 1, justifyContent: 'center', alignItems: 'flex-start', paddingHorizontal: 81, paddingVertical: 32 },
  heroContentMobile: { paddingHorizontal: 16, paddingTop: 29, paddingBottom: 28, alignItems: 'center' },
  footer: { minHeight: 58, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#f2f2f4', alignItems: 'center', justifyContent: 'center', gap: 3 },
  footerText: { color: '#62616b', fontSize: 12 }, footerBrand: { color: '#62616b', fontSize: 12, fontWeight: '600' },
  intro: { width: '100%', maxWidth: 480, gap: 4 }, introMobile: { minHeight: 235, justifyContent: 'flex-end', paddingHorizontal: 14, paddingBottom: 10 },
  heroWordmarkMobile: { gap: 8 }, heroLogoMobile: { width: 44, height: 44 }, wordmarkMobile: { fontSize: 39, letterSpacing: -2 },
  heroWordmark: { flexDirection: 'row', alignItems: 'center', gap: 12 }, heroLogo: { width: 60, height: 60 }, wordmark: { color: '#fff', fontSize: 62, fontWeight: '900', letterSpacing: -4, textShadowColor: '#0008', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 }, wordmarkAccent: { color: '#C5FF43' },
  tagline: { color: '#C5FF43', fontSize: 23, fontWeight: '800', marginTop: 8 }, serviceLine: { color: '#f1f1f2', fontSize: 16, marginTop: 2 }, companyLine: { color: '#dedee2', fontSize: 13, marginTop: 5 },
  card: { width: '100%', maxWidth: 480, alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: '#dedee2', borderRadius: 24, padding: 27, gap: 14 },
  cardMobile: { padding: 20 },
  title: { fontSize: 28, fontWeight: '700', color: '#17161C', letterSpacing: -0.7 }, description: { color: '#62616b', lineHeight: 22 }, field: { gap: 6 }, label: { fontWeight: '600', color: '#17161C', fontSize: 13 },
  countrySelect: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff' }, countryText: { color: '#17161C' }, countryArrow: { color: '#17161C', fontSize: 18 }, countryOption: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: '#dedee2', borderRadius: 9 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, padding: 11, color: '#17161C', backgroundColor: '#fff' },
  notice: { lineHeight: 21, color: '#664b16', backgroundColor: '#fff5dd', padding: 12, borderRadius: 9 },
  primaryButton: { minHeight: 52, backgroundColor: '#C5FF43', borderColor: '#17161C', borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10, marginTop: 4 }, pending: { opacity: 0.55 }, primaryText: { color: '#17161C', fontWeight: '700' },
  link: { minHeight: 42, justifyContent: 'center' }, linkText: { color: '#354b00', textDecorationLine: 'underline', textAlign: 'center' }, otherAccountToggle: { marginTop: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#dedee2', minHeight: 34, justifyContent: 'center' }, otherAccountText: { color: '#62616b', fontSize: 12 }, extraLink: { minHeight: 34, justifyContent: 'center' }, extraLinkText: { color: '#62616b', textDecorationLine: 'underline', textAlign: 'center', fontSize: 13 },
});
