import { useEffect, useState } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { getProfile, logout, updateProfile } from '../src/api/client';
import { colors, pageWidth } from '../src/theme';

const copy = {
  en: { help: 'How can we help?', intro: 'Tell us what needs attention.', submit: 'Submit grievance', submitHint: 'Describe what happened in your own words', mine: 'My grievances', mineHint: 'See updates and progress', profile: 'Profile', messages: 'Messages', signOut: 'Sign out', error: 'Your session is unavailable. Please sign in again.' },
  te: { help: 'మేము మీకు ఎలా సహాయం చేయగలం?', intro: 'శ్రద్ధ అవసరమైన విషయాన్ని మాకు చెప్పండి.', submit: 'ఫిర్యాదు సమర్పించండి', submitHint: 'ఏం జరిగిందో మీ మాటల్లో వివరించండి', mine: 'నా ఫిర్యాదులు', mineHint: 'తాజా సమాచారం, పురోగతిని చూడండి', profile: 'ప్రొఫైల్', messages: 'సందేశాలు', signOut: 'సైన్ అవుట్', error: 'మీ సెషన్ అందుబాటులో లేదు. మళ్లీ సైన్ ఇన్ చేయండి.' },
} as const;

type Profile = Awaited<ReturnType<typeof getProfile>>;

export default function CitizenHome() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [error, setError] = useState(false);
  const [savingLanguage, setSavingLanguage] = useState(false);
  const t = copy[language];

  useEffect(() => {
    let active = true;
    getProfile().then((value) => { if (active) { setProfile(value); setLanguage(value.preferred_language); } })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);

  async function changeLanguage(next: Language) {
    setLanguage(next);
    if (!profile || savingLanguage || next === profile.preferred_language) return;
    setSavingLanguage(true);
    try {
      await updateProfile({ first_name: profile.first_name, last_name: profile.last_name,
        address_line1: profile.address_line1, address_line2: profile.address_line2,
        postal_code: profile.postal_code, language: next });
      setProfile({ ...profile, preferred_language: next });
    } catch { setLanguage(profile.preferred_language); }
    finally { setSavingLanguage(false); }
  }

  return <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={<>
      <Pressable accessibilityRole="button" accessibilityLabel={t.messages} onPress={() => router.push('/messages')} style={styles.quietLink}><Text style={styles.linkText}>{t.messages}</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t.profile} onPress={() => router.push('/citizen-profile')} style={styles.iconButton}><Text style={styles.userIcon}>●</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t.signOut} onPress={() => void logout().then(() => router.replace('/signin')).catch(() => setError(true))} style={styles.signOut}><Text style={styles.linkText}>{t.signOut}</Text></Pressable>
    </>} />
    {error ? <View style={styles.errorBox}><Text accessibilityRole="alert" style={styles.errorText}>{t.error}</Text>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/signin')} style={styles.darkButton}><Text style={styles.darkText}>{language === 'te' ? 'సైన్ ఇన్' : 'Sign in'}</Text></Pressable></View>
      : profile && <>
        <ImageBackground source={require('../assets/fixzup-art.webp')} imageStyle={styles.artImage} style={styles.hero}>
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <Text accessibilityRole="header" style={styles.heroTitle}>{t.help}</Text>
            <Text style={styles.heroIntro}>{t.intro}</Text>
          </View>
        </ImageBackground>
        <View style={styles.actionList}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/new-grievance')} style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}>
            <View style={styles.actionIcon}><Text style={styles.plus}>＋</Text></View>
            <View style={styles.actionCopy}><Text style={styles.actionTitle}>{t.submit}</Text><Text style={styles.actionHint}>{t.submitHint}</Text></View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/my-grievances')} style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}>
            <View style={styles.actionIcon}><Text style={styles.listIcon}>≡</Text></View>
            <View style={styles.actionCopy}><Text style={styles.actionTitle}>{t.mine}</Text><Text style={styles.actionHint}>{t.mineHint}</Text></View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>
      </>}
    <View style={styles.footer}><Text style={styles.footerText}>© FixZup</Text><Text style={styles.footerText}>{language === 'te' ? 'ప్రభుత్వ సేవల కోసం' : 'Civic services'}</Text></View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  pageContent: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 20 },
  hero: { width: '100%', maxWidth: pageWidth, minHeight: 260, alignSelf: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 22, backgroundColor: colors.ink },
  artImage: { borderRadius: 22, resizeMode: 'cover' },
  heroOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(18,17,22,0.58)' },
  heroContent: { padding: 28, gap: 8 },
  heroTitle: { color: colors.lime, fontSize: 30, lineHeight: 38, fontWeight: '700' },
  heroIntro: { color: colors.white, fontSize: 16, lineHeight: 24 },
  actionList: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', gap: 12, marginTop: 18 },
  actionCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 15, minHeight: 86, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  pressed: { backgroundColor: '#FAFAFB', transform: [{ scale: 0.995 }] },
  actionIcon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.softLime },
  plus: { fontSize: 28, lineHeight: 32, color: colors.ink }, listIcon: { fontSize: 30, lineHeight: 31, color: colors.ink },
  actionCopy: { flex: 1, gap: 4 }, actionTitle: { color: colors.ink, fontSize: 18, fontWeight: '700' }, actionHint: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  chevron: { color: colors.muted, fontSize: 30, paddingHorizontal: 4 },
  footer: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', marginTop: 'auto', paddingTop: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerText: { color: colors.muted, fontSize: 12 },
  quietLink: { paddingHorizontal: 8, paddingVertical: 9 }, linkText: { color: colors.white, fontWeight: '600' },
  iconButton: { width: 38, height: 38, borderRadius: 20, backgroundColor: colors.softLime, alignItems: 'center', justifyContent: 'center' }, userIcon: { color: colors.ink, fontSize: 16 },
  signOut: { paddingHorizontal: 9, paddingVertical: 9 },
  errorBox: { width: '100%', maxWidth: 650, alignSelf: 'center', padding: 24, borderRadius: 18, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, gap: 16 },
  errorText: { color: colors.error, lineHeight: 22 }, darkButton: { minHeight: 48, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', borderRadius: 10 }, darkText: { color: colors.lime, fontWeight: '700' },
});
