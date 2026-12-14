import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { getStaffDashboard, logout } from '../src/api/client';
import type { StaffDashboard } from '../src/api/schema';

type Language = 'en' | 'te';
const copy = {
  en: { brand: 'fixzup.', dashboard: 'Staff dashboard', signOut: 'Sign out', loading: 'Loading your authorized workspace…',
    error: 'We could not load your staff workspace. Sign in again or try later.', retry: 'Try again', department: 'Departments',
    designation: 'Designation', queue: 'Assigned work', empty: 'No currently assigned grievances.', reference: 'Reference',
    status: 'Status', created: 'Submitted', priority: 'Priority', manageStaff: 'Add officers and supervisors', manageCitizens: 'Add a citizen', statuses: { OPEN: 'Open', ASSIGNED: 'Assigned',
      IN_PROGRESS: 'In progress', ON_HOLD: 'On hold', RESOLVED: 'Resolved', CLOSED: 'Closed', REJECTED: 'Rejected' } },
  te: { brand: 'fixzup.', dashboard: 'సిబ్బంది డాష్‌బోర్డ్', signOut: 'సైన్ అవుట్', loading: 'మీకు అనుమతించిన కార్యస్థలాన్ని లోడ్ చేస్తున్నాం…',
    error: 'సిబ్బంది కార్యస్థలాన్ని లోడ్ చేయలేకపోయాం. మళ్లీ సైన్ ఇన్ చేయండి లేదా తర్వాత ప్రయత్నించండి.', retry: 'మళ్లీ ప్రయత్నించండి', department: 'శాఖలు',
    designation: 'హోదా', queue: 'కేటాయించిన పని', empty: 'ప్రస్తుతం కేటాయించిన ఫిర్యాదులు లేవు.', reference: 'సూచిక',
    status: 'స్థితి', created: 'సమర్పణ', priority: 'ప్రాధాన్యత', manageStaff: 'అధికారులు, పర్యవేక్షకులను జోడించండి', manageCitizens: 'పౌరుడిని జోడించండి', statuses: { OPEN: 'తెరిచి ఉంది', ASSIGNED: 'కేటాయించబడింది',
      IN_PROGRESS: 'పనిలో ఉంది', ON_HOLD: 'నిలిపివేయబడింది', RESOLVED: 'పరిష్కరించబడింది', CLOSED: 'మూసివేయబడింది', REJECTED: 'తిరస్కరించబడింది' } },
} as const;

const roleLabels: Record<string, [string, string]> = {
  ADMINISTRATOR: ['Administrator', 'నిర్వాహకుడు'], OFFICER: ['Officer', 'అధికారి'], SUPERVISOR: ['Supervisor', 'పర్యవేక్షకుడు'],
};

export default function StaffDashboardScreen() {
  const router = useRouter();
  const [data, setData] = useState<StaffDashboard | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const t = copy[language];
  async function refresh() {
    setLoading(true); setError(false);
    try {
      const result = await getStaffDashboard();
      setData(result); setLanguage(result.preferred_language);
    } catch { setError(true); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);
  const roleText = (role: string) => roleLabels[role]?.[language === 'te' ? 1 : 0] ?? role;
  const statusText = (status: string) => (t.statuses as Record<string, string>)[status] ?? status;

  return <ScrollView contentContainerStyle={styles.page}>
    <View style={styles.header}><Text style={styles.brand}>{t.brand}</Text>
      <Pressable accessibilityRole="button" onPress={() => void logout().then(() => router.replace('/signin')).catch(() => setError(true))} style={styles.signOut}>
        <Text style={styles.signOutText}>{t.signOut}</Text>
      </Pressable>
    </View>
    <View style={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>{t.dashboard}</Text>
      {loading && <View style={styles.state}><ActivityIndicator color="#17161C" /><Text style={styles.muted}>{t.loading}</Text></View>}
      {error && <View style={styles.state}><Text accessibilityRole="alert" style={styles.error}>{t.error}</Text>
        <Pressable accessibilityRole="button" onPress={() => void refresh()} style={styles.primary}><Text style={styles.primaryText}>{t.retry}</Text></Pressable></View>}
      {!loading && !error && data && <>
        <View style={styles.card}>
          <Text style={styles.name}>{data.first_name} {data.last_name}</Text>
          <View style={styles.roles}>{data.roles.map((role) => <Text key={role} style={styles.role}>{roleText(role)}</Text>)}</View>
          <Text style={styles.label}>{t.designation}</Text><Text style={styles.value}>{data.designation}</Text>
          <Text style={styles.label}>{t.department}</Text><Text style={styles.value}>{data.department_names.length ? data.department_names.join(' · ') : '—'}</Text>
        </View>
        {data.roles.includes('ADMINISTRATOR') && <Pressable accessibilityRole="button" onPress={() => router.push('/admin-staff')} style={styles.primary}><Text style={styles.primaryText}>{t.manageStaff}</Text></Pressable>}
        {data.roles.includes('ADMINISTRATOR') && <Pressable accessibilityRole="button" onPress={() => router.push('/admin-citizen')} style={styles.primary}><Text style={styles.primaryText}>{t.manageCitizens}</Text></Pressable>}
        <Text accessibilityRole="header" style={styles.section}>{t.queue}</Text>
        {data.work_queue.length === 0 && <View style={styles.card}><Text style={styles.muted}>{t.empty}</Text></View>}
        {data.work_queue.map((item) => <View key={item.ticket_id} style={styles.card}>
          <Text style={styles.reference}>{t.reference}: {item.ticket_number}</Text>
          <Text style={styles.caseTitle}>{item.title ?? ''}</Text>
          <Text style={styles.value}>{t.status}: {statusText(item.current_status)}</Text>
          {!!item.priority && <Text style={styles.value}>{t.priority}: {item.priority}</Text>}
          <Text style={styles.muted}>{t.created}: {new Date(item.created_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text>
        </View>)}
      </>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: '#f5f5f7', padding: 18, paddingBottom: 40 },
  header: { width: '100%', maxWidth: 900, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  brand: { color: '#17161C', fontSize: 31, fontWeight: '900', letterSpacing: -2 },
  signOut: { borderWidth: 1, borderColor: '#dedee2', borderRadius: 9, paddingHorizontal: 14, paddingVertical: 10 },
  signOutText: { color: '#17161C', fontWeight: '600' },
  content: { width: '100%', maxWidth: 900, alignSelf: 'center', gap: 14 },
  title: { color: '#17161C', fontSize: 29, fontWeight: '700' }, section: { color: '#17161C', fontSize: 21, fontWeight: '700', marginTop: 8 },
  state: { alignItems: 'center', gap: 12, padding: 25 }, muted: { color: '#62616b', lineHeight: 22 }, error: { color: '#a12630', textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dedee2', borderRadius: 15, padding: 18, gap: 8 },
  name: { color: '#17161C', fontSize: 22, fontWeight: '700' }, roles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  role: { color: '#17161C', backgroundColor: '#eaffb5', borderRadius: 20, overflow: 'hidden', paddingHorizontal: 11, paddingVertical: 6, fontWeight: '600' },
  label: { color: '#62616b', fontSize: 13, marginTop: 5 }, value: { color: '#17161C', lineHeight: 22 },
  reference: { color: '#17161C', fontWeight: '700' }, caseTitle: { color: '#17161C', fontSize: 18, fontWeight: '600' },
  primary: { minHeight: 48, backgroundColor: '#C5FF43', borderWidth: 1, borderColor: '#17161C', borderRadius: 10, padding: 12, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#17161C', fontWeight: '700' },
});
