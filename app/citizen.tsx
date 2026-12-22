import { useEffect, useState } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { getProfile, logout, updateProfile } from '../src/api/client';
import { colors } from '../src/theme';

const copy = {
  en: { help: 'How can we help you?', intro: 'Tell us your problem in your own words.', submit: 'Submit grievance', submitHint: 'Speak or type your problem', mine: 'My grievances', mineHint: 'Check your complaint status', profile: 'My profile', messages: 'Messages', signOut: 'Sign out', error: 'Your session is unavailable. Please sign in again.' },
  te: { help: 'మేము మీకు ఎలా సహాయం చేయగలం?', intro: 'మీ సమస్యను మీ మాటల్లో చెప్పండి.', submit: 'ఫిర్యాదు నమోదు చేయండి', submitHint: 'మీ సమస్యను మాట్లాడి లేదా టైప్ చేసి చెప్పండి', mine: 'నా ఫిర్యాదులు', mineHint: 'మీ ఫిర్యాదు స్థితిని చూడండి', profile: 'నా వివరాలు', messages: 'సందేశాలు', signOut: 'సైన్ అవుట్', error: 'మీ సెషన్ అందుబాటులో లేదు. మళ్లీ సైన్ ఇన్ చేయండి.' },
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
    <ImageBackground pointerEvents="none" source={require('../assets/fixzup-art.webp')} imageStyle={styles.workspaceArt} style={styles.workspaceArtWrap} />
    <View pointerEvents="none" style={styles.workspaceShade} />
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={<>
      <Pressable accessibilityRole="button" accessibilityLabel={t.signOut} onPress={() => void logout().then(() => router.replace('/signin')).catch(() => setError(true))} style={styles.signOut}><Text style={styles.linkText}>{t.signOut}</Text></Pressable>
    </>} />
    {error ? <View style={styles.errorBox}><Text accessibilityRole="alert" style={styles.errorText}>{t.error}</Text>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/signin')} style={styles.darkButton}><Text style={styles.darkText}>{language === 'te' ? 'సైన్ ఇన్' : 'Sign in'}</Text></Pressable></View>
      : profile && <>
        <View style={styles.hero}>
          <View style={styles.heroContent}>
            <Text accessibilityRole="header" style={styles.heroTitle}>{t.help}</Text>
            <Text style={styles.heroIntro}>{t.intro}</Text>
          </View>
        </View>
        <View style={styles.actionList}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/new-grievance')} style={({ pressed }) => [styles.actionCard, styles.primaryCard, pressed && styles.pressed]}>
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
        <View style={styles.citizenLinks}>
          <Pressable accessibilityRole="button" accessibilityLabel={t.profile} onPress={() => router.push('/citizen-profile')} style={styles.profileLink}><View style={styles.userGlyph}><View style={styles.userHead} /><View style={styles.userBody} /></View><Text style={styles.linkText}>{t.profile}</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t.messages} onPress={() => router.push('/messages')}><Text style={styles.linkText}>{t.messages}</Text></Pressable>
        </View>
      </>}
    <View style={styles.footer}><Text style={styles.footerText}>© FixZup</Text><Text style={styles.footerText}>{language === 'te' ? 'ప్రభుత్వ సేవల కోసం' : 'Civic services'}</Text></View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#24231e' },
  pageContent: { flexGrow: 1, paddingHorizontal: 0, paddingTop: 12, paddingBottom: 0 },
  workspaceArtWrap: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  workspaceArt: { resizeMode: 'cover' },
  workspaceShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(23,22,28,0.70)' },
  hero: { width: '92%', maxWidth: 680, minHeight: 160, alignSelf: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 24, backgroundColor: 'rgba(23,22,28,0.91)', marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.19)' },
  heroContent: { padding: 28, gap: 8 },
  heroTitle: { color: colors.white, fontSize: 30, lineHeight: 38, fontWeight: '700' },
  heroIntro: { color: '#E1E1E4', fontSize: 19, lineHeight: 27 },
  actionList: { width: '92%', maxWidth: 680, alignSelf: 'center', gap: 0, marginTop: 0 },
  actionCard: { backgroundColor: 'rgba(255,255,255,0.96)', borderWidth: 1, borderColor: '#D2D2D8', borderRadius: 18, minHeight: 104, paddingHorizontal: 23, paddingVertical: 20, flexDirection: 'row', alignItems: 'center', gap: 17, marginVertical: 8 },
  primaryCard: { backgroundColor: colors.lime, borderColor: colors.lime },
  pressed: { opacity: 0.85, transform: [{ scale: 0.995 }] },
  actionIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: 'rgba(23,22,28,0.09)' },
  plus: { fontSize: 28, lineHeight: 32, color: colors.ink }, listIcon: { fontSize: 30, lineHeight: 31, color: colors.ink },
  actionCopy: { flex: 1, gap: 4 }, actionTitle: { color: colors.ink, fontSize: 23, fontWeight: '700' }, actionHint: { color: colors.ink, fontSize: 15, lineHeight: 21, opacity: 0.78 },
  chevron: { color: colors.ink, fontSize: 30, paddingHorizontal: 4 },
  citizenLinks: { width: '92%', maxWidth: 680, alignSelf: 'center', flexDirection: 'row', gap: 20, paddingHorizontal: 4, paddingVertical: 10 },
  profileLink: { flexDirection: 'row', alignItems: 'center', gap: 7 }, userGlyph: { width: 18, height: 20, alignItems: 'center', justifyContent: 'flex-end' }, userHead: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.white, marginBottom: 2 }, userBody: { width: 14, height: 9, borderTopLeftRadius: 7, borderTopRightRadius: 7, backgroundColor: colors.white },
  footer: { width: '100%', alignSelf: 'stretch', marginTop: 'auto', minHeight: 64, paddingHorizontal: 22, paddingVertical: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(23,22,28,0.94)' },
  footerText: { color: '#DDDDDF', fontSize: 12, textAlign: 'center' },
  quietLink: { paddingHorizontal: 8, paddingVertical: 9 }, linkText: { color: colors.white, fontWeight: '600' },
  signOut: { paddingHorizontal: 9, paddingVertical: 9 },
  errorBox: { width: '100%', maxWidth: 650, alignSelf: 'center', padding: 24, borderRadius: 18, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, gap: 16 },
  errorText: { color: colors.error, lineHeight: 22 }, darkButton: { minHeight: 48, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', borderRadius: 10 }, darkText: { color: colors.lime, fontWeight: '700' },
});
