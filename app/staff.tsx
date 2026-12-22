import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { getStaffDashboard, logout, setStaffAvailability, updatePreferredLanguage } from '../src/api/client';
import type { StaffDashboard } from '../src/api/schema';
import { colors, pageWidth } from '../src/theme';

const copy = {
  en: { title: 'Staff workspace', signOut: 'Sign out', loading: 'Loading your workspace…', retry: 'Try again',
    error: 'We could not load your authorized workspace.', department: 'Departments', designation: 'Designation',
    queue: 'Assigned work', empty: 'No grievances are currently assigned to you.', reference: 'Reference',
    status: 'Status', created: 'Submitted', priority: 'Priority', manageStaff: 'Add officers and supervisors',
    manageCitizens: 'Add a citizen', available: 'Available for assignment', unavailable: 'Unavailable for assignment', unknown: 'Set your assignment availability',
    availability: 'Availability', updating: 'Saving…', caseOpen: 'Open case', statuses: { OPEN: 'Open', ASSIGNED: 'Assigned',
      IN_PROGRESS: 'In progress', ON_HOLD: 'On hold', RESOLVED: 'Resolved', CLOSED: 'Closed', REJECTED: 'Rejected' } },
  te: { title: 'సిబ్బంది కార్యస్థలం', signOut: 'సైన్ అవుట్', loading: 'మీ కార్యస్థలం లోడ్ అవుతోంది…', retry: 'మళ్లీ ప్రయత్నించండి',
    error: 'మీకు అనుమతించిన కార్యస్థలాన్ని లోడ్ చేయలేకపోయాం.', department: 'శాఖలు', designation: 'హోదా',
    queue: 'కేటాయించిన పని', empty: 'ప్రస్తుతం మీకు ఫిర్యాదులు కేటాయించలేదు.', reference: 'సూచిక',
    status: 'స్థితి', created: 'సమర్పించిన తేదీ', priority: 'ప్రాధాన్యత', manageStaff: 'అధికారులు, పర్యవేక్షకులను చేర్చండి',
    manageCitizens: 'పౌరుడిని చేర్చండి', availability: 'అందుబాటు', available: 'పని కేటాయింపులకు అందుబాటులో ఉన్నారు', unknown: 'పని అందుబాటును ఎంచుకోండి',
    unavailable: 'పని కేటాయింపులకు అందుబాటులో లేరు', updating: 'భద్రపరుస్తోంది…', caseOpen: 'కేసు తెరవండి',
    statuses: { OPEN: 'తెరిచి ఉంది', ASSIGNED: 'కేటాయించారు', IN_PROGRESS: 'పని జరుగుతోంది', ON_HOLD: 'నిలిపివేశారు',
      RESOLVED: 'పరిష్కరించారు', CLOSED: 'మూసివేశారు', REJECTED: 'తిరస్కరించారు' } },
} as const;

const roleNames: Record<string, [string, string]> = {
  ADMINISTRATOR: ['Administrator', 'నిర్వాహకుడు'], OFFICER: ['Officer', 'అధికారి'], SUPERVISOR: ['Supervisor', 'పర్యవేక్షకుడు'],
};

export default function StaffDashboardScreen() {
  const router = useRouter();
  const [data, setData] = useState<StaffDashboard | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const t = copy[language];

  const refresh = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const result = await getStaffDashboard();
      setData(result); setLanguage(result.preferred_language ?? 'en');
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

  async function changeAvailability(status: 'AVAILABLE'|'UNAVAILABLE') {
    if (!data || saving) return;
    setSaving(true);
    try {
      await setStaffAvailability(status);
      setData({ ...data, availability_status: status });
    } catch { setError(true); }
    finally { setSaving(false); }
  }

  const roleText = (role: string) => roleNames[role]?.[language === 'te' ? 1 : 0] ?? role;
  const statusText = (status: string) => (t.statuses as Record<string, string>)[status] ?? status;

  return <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={
      <Pressable accessibilityRole="button" accessibilityLabel={t.signOut}
        onPress={() => void logout().then(() => router.replace('/signin')).catch(() => setError(true))} style={styles.linkButton}>
        <Text style={styles.linkText}>{t.signOut}</Text>
      </Pressable>
    } />
    <View style={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>{t.title}</Text>
      {loading && <View style={styles.state}><ActivityIndicator color={colors.ink} /><Text style={styles.muted}>{t.loading}</Text></View>}
      {error && <View style={styles.card}><Text accessibilityRole="alert" style={styles.error}>{t.error}</Text>
        <Pressable accessibilityRole="button" onPress={() => void refresh()} style={styles.darkButton}><Text style={styles.darkButtonText}>{t.retry}</Text></Pressable></View>}
      {!loading && !error && data && <>
        <View style={styles.card}>
          <Text style={styles.name}>{data.first_name} {data.last_name}</Text>
          <View style={styles.roles}>{data.roles.map((role) => <Text key={role} style={styles.role}>{roleText(role)}</Text>)}</View>
          <Text style={styles.label}>{t.designation}</Text><Text style={styles.value}>{data.designation}</Text>
          <Text style={styles.label}>{t.department}</Text><Text style={styles.value}>{data.department_names.join(' · ') || '—'}</Text>
          {data.availability_status && <>
            <Text style={styles.label}>{t.availability}</Text>
            <Text style={styles.value}>{data.availability_status === 'AVAILABLE' ? t.available : data.availability_status === 'UNKNOWN' ? t.unknown : t.unavailable}</Text>
            <View style={styles.row}>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: data.availability_status === 'AVAILABLE', disabled: saving }}
                disabled={saving || data.availability_status === 'AVAILABLE'} onPress={() => void changeAvailability('AVAILABLE')}
                style={[styles.secondaryButton, data.availability_status === 'AVAILABLE' && styles.selectedButton]}>
                <Text style={styles.buttonText}>{t.available}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: data.availability_status === 'UNAVAILABLE', disabled: saving }}
                disabled={saving || data.availability_status === 'UNAVAILABLE'} onPress={() => void changeAvailability('UNAVAILABLE')}
                style={[styles.secondaryButton, data.availability_status === 'UNAVAILABLE' && styles.selectedButton]}>
                <Text style={styles.buttonText}>{t.unavailable}</Text>
              </Pressable>
            </View>
            {saving && <Text style={styles.muted}>{t.updating}</Text>}
          </>}
        </View>
        {data.roles.includes('ADMINISTRATOR') && <Pressable accessibilityRole="button" onPress={() => router.push('/admin-staff')} style={styles.primaryButton}><Text style={styles.primaryText}>{t.manageStaff}</Text></Pressable>}
        {data.roles.includes('ADMINISTRATOR') && <Pressable accessibilityRole="button" onPress={() => router.push('/admin-citizen')} style={styles.secondaryButton}><Text style={styles.buttonText}>{t.manageCitizens}</Text></Pressable>}
        <Text accessibilityRole="header" style={styles.section}>{t.queue}</Text>
        {data.work_queue.length === 0 && <View style={styles.card}><Text style={styles.muted}>{t.empty}</Text></View>}
        {data.work_queue.map((item) => <Pressable key={item.ticket_id} accessibilityRole="button"
          accessibilityLabel={`${t.caseOpen}: ${item.ticket_number}`} onPress={() => router.push({ pathname: '/staff-case/[ticket_id]', params: { ticket_id: String(item.ticket_id) } })}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <Text style={styles.reference}>{t.reference}: {item.ticket_number}</Text>
          <Text style={styles.caseTitle}>{item.title ?? ''}</Text>
          <Text style={styles.value}>{t.status}: {statusText(item.current_status)}</Text>
          {!!item.priority && <Text style={styles.value}>{t.priority}: {item.priority}</Text>}
          <Text style={styles.muted}>{t.created}: {new Date(item.created_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text>
          <Text style={styles.openLink}>{t.caseOpen} ›</Text>
        </Pressable>)}
      </>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper }, pageContent: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 36 },
  content: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', gap: 14 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '700' }, section: { color: colors.ink, fontSize: 22, fontWeight: '700', marginTop: 8 },
  state: { alignItems: 'center', gap: 12, padding: 28 }, muted: { color: colors.muted, lineHeight: 22 }, error: { color: colors.error, lineHeight: 22 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 18, gap: 9 },
  name: { color: colors.ink, fontSize: 22, fontWeight: '700' }, roles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  role: { color: colors.ink, backgroundColor: colors.softLime, borderRadius: 20, overflow: 'hidden', paddingHorizontal: 11, paddingVertical: 6, fontWeight: '600' },
  label: { color: colors.muted, fontSize: 13, marginTop: 5 }, value: { color: colors.ink, lineHeight: 22 }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  reference: { color: colors.ink, fontWeight: '700' }, caseTitle: { color: colors.ink, fontSize: 18, fontWeight: '600' },
  primaryButton: { minHeight: 48, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 11, padding: 13, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.ink, fontWeight: '700' }, secondaryButton: { minHeight: 46, flex: 1, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 11, alignItems: 'center', justifyContent: 'center' },
  selectedButton: { borderColor: colors.ink, backgroundColor: colors.softLime }, buttonText: { color: colors.ink, fontWeight: '600', textAlign: 'center' },
  darkButton: { minHeight: 46, backgroundColor: colors.ink, borderRadius: 10, padding: 12, alignItems: 'center', justifyContent: 'center' }, darkButtonText: { color: colors.lime, fontWeight: '700' },
  linkButton: { paddingHorizontal: 10, paddingVertical: 9 }, linkText: { color: colors.white, fontWeight: '600' }, openLink: { color: colors.ink, fontWeight: '700', marginTop: 4 },
  pressed: { backgroundColor: '#FAFAFB', transform: [{ scale: 0.995 }] },
});
