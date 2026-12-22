import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { getAdminStaffOptions, getStaffDashboard, logout, updatePreferredLanguage, type AdminStaffOptions } from '../src/api/client';
import type { StaffDashboard } from '../src/api/schema';
import { colors, pageWidth } from '../src/theme';

const copy = {
  en: {
    title: 'Administration', intro: 'Manage the accounts that use FixZup.', loading: 'Checking administrator access…',
    error: 'Administrator workspace is unavailable. Sign in again or retry.', retry: 'Try again', signOut: 'Sign out',
    welcome: 'Signed in as', departments: 'Departments available', designations: 'Government designations',
    staffTitle: 'Staff accounts', staffText: 'Create officer and supervisor accounts with a department and jurisdiction. Both contacts must be verified before staff sign-in is enabled.',
    staffAction: 'Add staff account', citizenTitle: 'Citizen accounts', citizenText: 'Create a pending citizen account. The citizen verifies their mobile separately before sign-in.',
    citizenAction: 'Add citizen', access: 'This workspace is available to administrators only.',
  },
  te: {
    title: 'నిర్వహణ', intro: 'FixZup ఉపయోగించే ఖాతాలను నిర్వహించండి.', loading: 'నిర్వాహక అనుమతిని తనిఖీ చేస్తోంది…',
    error: 'నిర్వాహక కార్యస్థలం అందుబాటులో లేదు. మళ్లీ సైన్ ఇన్ చేయండి లేదా ప్రయత్నించండి.', retry: 'మళ్లీ ప్రయత్నించండి', signOut: 'సైన్ అవుట్',
    welcome: 'సైన్ ఇన్ చేసినవారు', departments: 'అందుబాటులో ఉన్న శాఖలు', designations: 'ప్రభుత్వ హోదాలు',
    staffTitle: 'సిబ్బంది ఖాతాలు', staffText: 'శాఖ, పరిధితో అధికారి లేదా పర్యవేక్షక ఖాతాను సృష్టించండి. సిబ్బంది సైన్ ఇన్‌కు ముందు రెండు సంప్రదింపులూ వేర్వేరుగా ధృవీకరించాలి.',
    staffAction: 'సిబ్బంది ఖాతా జోడించండి', citizenTitle: 'పౌర ఖాతాలు', citizenText: 'పెండింగ్ పౌర ఖాతాను సృష్టించండి. సైన్ ఇన్‌కు ముందు పౌరుడు మొబైల్‌ను వేరుగా ధృవీకరిస్తారు.',
    citizenAction: 'పౌరుడిని జోడించండి', access: 'ఈ కార్యస్థలం నిర్వాహకులకు మాత్రమే అందుబాటులో ఉంటుంది.',
  },
} as const;

export default function AdministratorHomeScreen() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<StaffDashboard | null>(null);
  const [options, setOptions] = useState<AdminStaffOptions | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const t = copy[language];

  const refresh = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [access, references] = await Promise.all([getStaffDashboard(), getAdminStaffOptions()]);
      if (!access.roles.includes('ADMINISTRATOR') || !access.permissions.includes('ADMIN_DASHBOARD')) {
        throw new Error('admin_access_denied');
      }
      setDashboard(access); setOptions(references); setLanguage(access.preferred_language ?? 'en');
    } catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function changeLanguage(next: Language) {
    const previous = language;
    setLanguage(next);
    try { await updatePreferredLanguage(next); }
    catch { setLanguage(previous); }
  }

  async function signOut() {
    try { await logout(); router.replace('/signin'); }
    catch { setError(true); }
  }

  return <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={
      <Pressable accessibilityRole="button" accessibilityLabel={t.signOut} onPress={() => void signOut()} style={styles.linkButton}>
        <Text style={styles.linkText}>{t.signOut}</Text>
      </Pressable>
    } />
    <View style={styles.content}>
      <View style={styles.heading}><Text accessibilityRole="header" style={styles.title}>{t.title}</Text><Text style={styles.intro}>{t.intro}</Text></View>
      {loading && <View style={styles.state}><ActivityIndicator color={colors.ink} /><Text style={styles.muted}>{t.loading}</Text></View>}
      {error && <View style={styles.card}><Text accessibilityRole="alert" style={styles.error}>{t.error}</Text>
        <Pressable accessibilityRole="button" onPress={() => void refresh()} style={styles.darkButton}><Text style={styles.darkButtonText}>{t.retry}</Text></Pressable></View>}
      {!loading && !error && dashboard && options && <>
        <View style={styles.welcomeCard}>
          <Text style={styles.welcome}>{t.welcome}</Text>
          <Text style={styles.name}>{dashboard.first_name} {dashboard.last_name}</Text>
          <View style={styles.metrics}>
            <View style={styles.metric}><Text style={styles.metricNumber}>{options.departments.length}</Text><Text style={styles.metricLabel}>{t.departments}</Text></View>
            <View style={styles.metric}><Text style={styles.metricNumber}>{options.designations.length}</Text><Text style={styles.metricLabel}>{t.designations}</Text></View>
          </View>
        </View>
        {dashboard.permissions.includes('STAFF_PROVISION') && <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.staffTitle}</Text><Text style={styles.cardText}>{t.staffText}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push('/admin-staff')} style={styles.primaryButton}>
            <Text style={styles.primaryText}>{t.staffAction}</Text>
          </Pressable>
        </View>}
        {dashboard.permissions.includes('CITIZEN_PROVISION') && <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.citizenTitle}</Text><Text style={styles.cardText}>{t.citizenText}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push('/admin-citizen')} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>{t.citizenAction}</Text>
          </Pressable>
        </View>}
      </>}
      {!loading && dashboard && !dashboard.roles.includes('ADMINISTRATOR') && <Text accessibilityRole="alert" style={styles.error}>{t.access}</Text>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper }, pageContent: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 36 },
  content: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', gap: 14 }, heading: { gap: 5 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '700' }, intro: { color: colors.muted, lineHeight: 22 },
  state: { alignItems: 'center', gap: 12, padding: 28 }, muted: { color: colors.muted, lineHeight: 22 }, error: { color: colors.error, lineHeight: 22 },
  welcomeCard: { backgroundColor: colors.ink, borderRadius: 16, padding: 20, gap: 5 }, welcome: { color: '#D2D2D8', fontSize: 14 },
  name: { color: colors.white, fontSize: 23, fontWeight: '700' }, metrics: { flexDirection: 'row', gap: 12, marginTop: 12 },
  metric: { flex: 1, backgroundColor: '#292832', borderRadius: 12, padding: 13, gap: 3 }, metricNumber: { color: colors.lime, fontSize: 24, fontWeight: '700' }, metricLabel: { color: colors.white, fontSize: 13 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 18, gap: 10 },
  cardTitle: { color: colors.ink, fontSize: 19, fontWeight: '700' }, cardText: { color: colors.muted, lineHeight: 22 },
  primaryButton: { minHeight: 48, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 11, padding: 13, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.ink, fontWeight: '700' }, secondaryButton: { minHeight: 46, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 11, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontWeight: '600' }, darkButton: { minHeight: 46, backgroundColor: colors.ink, borderRadius: 10, padding: 12, alignItems: 'center', justifyContent: 'center' },
  darkButtonText: { color: colors.lime, fontWeight: '700' }, linkButton: { paddingHorizontal: 10, paddingVertical: 9 }, linkText: { color: colors.white, fontWeight: '600' },
});
