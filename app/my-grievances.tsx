import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { getGrievances, getProfile, type GrievanceRecord } from '../src/api/client';
import { colors, pageWidth } from '../src/theme';

const statusText = {
  en: { OPEN: 'Open', ASSIGNED: 'Assigned', IN_PROGRESS: 'In progress', ON_HOLD: 'On hold', RESOLVED: 'Resolved', CLOSED: 'Closed', REJECTED: 'Rejected' },
  te: { OPEN: '\u0c24\u0c46\u0c30\u0c3f\u0c1a\u0c3f \u0c09\u0c02\u0c26\u0c3f', ASSIGNED: '\u0c15\u0c47\u0c1f\u0c3e\u0c2f\u0c3f\u0c02\u0c1a\u0c2c\u0c21\u0c3f\u0c02\u0c26\u0c3f', IN_PROGRESS: '\u0c2a\u0c28\u0c3f\u0c32\u0c4b \u0c09\u0c02\u0c26\u0c3f', ON_HOLD: '\u0c28\u0c3f\u0c32\u0c3f\u0c2a\u0c3f\u0c35\u0c47\u0c36\u0c3e\u0c30\u0c41', RESOLVED: '\u0c2a\u0c30\u0c3f\u0c37\u0c4d\u0c15\u0c30\u0c3f\u0c02\u0c1a\u0c2c\u0c21\u0c3f\u0c02\u0c26\u0c3f', CLOSED: '\u0c2e\u0c42\u0c38\u0c3f\u0c35\u0c47\u0c36\u0c3e\u0c30\u0c41', REJECTED: '\u0c24\u0c3f\u0c30\u0c38\u0c4d\u0c15\u0c30\u0c3f\u0c02\u0c1a\u0c3f\u0c02\u0c26\u0c3f' },
} as const;
const copy = {
  en: { title: 'My grievances', home: 'Home', new: 'Submit grievance', messages: 'Messages', refresh: 'Refresh', loading: 'Loading your grievances…', empty: 'You have not submitted any grievances yet.', error: 'We could not load your grievances. Please sign in again or retry.', retry: 'Try again', reference: 'Reference', location: 'Incident location',     status: 'Status', progress: 'Progress history', details: 'What happened', summary: 'Summary', department: 'Department', officer: 'Assigned officer', officialEmail: 'Official email', routing: 'Routing status',    assigned: 'Assigned', submitted: 'Submitted', noHistory: 'No updates yet.', lifecycle: 'Grievance status', processingStatus: 'AI processing', processingPending: 'Pending', processingRunning: 'Running', processingRetry: 'Retrying', processingComplete: 'Completed', processingFailed: 'Failed', routingPending: 'Pending', routingAssigned: 'Assigned', routingReason: 'Routing reason', noStatus: 'Unavailable' },
  te: { title: 'నా ఫిర్యాదులు', home: 'ప్రధాన పేజీ', new: 'ఫిర్యాదు సమర్పించండి', messages: 'సందేశాలు', refresh: 'రిఫ్రెష్', loading: 'ఫిర్యాదులను లోడ్ చేస్తోంది…', empty: 'మీరు ఇంకా ఫిర్యాదులు సమర్పించలేదు.', error: 'ఫిర్యాదులను లోడ్ చేయలేకపోయాం. మళ్లీ సైన్ ఇన్ చేయండి లేదా ప్రయత్నించండి.', retry: 'మళ్లీ ప్రయత్నించండి', reference: 'సూచిక', location: 'ఘటన ప్రదేశం',     status: 'స్థితి', progress: 'పురోగతి చరిత్ర', details: 'ఏం జరిగింది', summary: 'సారాంశం', department: 'శాఖ', officer: 'కేటాయించిన అధికారి', officialEmail: 'అధికారిక ఈమెయిల్',     assigned: 'కేటాయించబడింది', submitted: 'సమర్పించారు', noHistory: 'ఇంకా నవీకరణలు లేవు.', lifecycle: '\u0c2b\u0c3f\u0c30\u0c4d\u0c2f\u0c3e\u0c26\u0c41 \u0c38\u0c4d\u0c25\u0c3f\u0c24\u0c3f', processingStatus: 'AI \u0c2a\u0c4d\u0c30\u0c3e\u0c38\u0c46\u0c38\u0c3f\u0c02\u0c17\u0c4d', processingPending: '\u0c2a\u0c46\u0c02\u0c21\u0c3f\u0c02\u0c17\u0c4d', processingRunning: '\u0c1c\u0c30\u0c41\u0c17\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f', processingRetry: '\u0c2e\u0c33\u0c4d\u0c32\u0c40 \u0c2a\u0c4d\u0c30\u0c2f\u0c24\u0c4d\u0c28\u0c3f\u0c38\u0c4d\u0c24\u0c4b\u0c02\u0c26\u0c3f', processingComplete: '\u0c2a\u0c42\u0c30\u0c4d\u0c24\u0c2f\u0c3f\u0c02\u0c26\u0c3f', processingFailed: '\u0c35\u0c3f\u0c2b\u0c32\u0c2e\u0c48\u0c02\u0c26\u0c3f', routing: '\u0c30\u0c42\u0c1f\u0c3f\u0c02\u0c17\u0c4d \u0c38\u0c4d\u0c25\u0c3f\u0c24\u0c3f', routingPending: '\u0c2a\u0c46\u0c02\u0c21\u0c3f\u0c02\u0c17\u0c4d', routingAssigned: '\u0c15\u0c47\u0c1f\u0c3e\u0c2f\u0c3f\u0c02\u0c1a\u0c2c\u0c21\u0c3f\u0c02\u0c26\u0c3f', routingReason: '\u0c30\u0c42\u0c1f\u0c3f\u0c02\u0c17\u0c4d \u0c15\u0c3e\u0c30\u0c23\u0c02', noStatus: '\u0c32\u0c2d\u0c3f\u0c02\u0c1a\u0c26\u0c41' },
} as const;

export default function MyGrievancesScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [records, setRecords] = useState<GrievanceRecord[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState('');
  const mounted = useRef(false);
  const requestInFlight = useRef(false);
  const requestVersion = useRef(0);
  const queuedLanguage = useRef<Language | null>(null);
  const hasRecords = useRef(false);
  const t = copy[language];

  async function refresh(lang = language, showLoading = true) {
    if (requestInFlight.current) { queuedLanguage.current = lang; return; }
    requestInFlight.current = true;
    const version = ++requestVersion.current;
    if (showLoading && !hasRecords.current) setLoading(true);
    if (showLoading) setError(false);
    try {
      const items = await getGrievances(lang);
      if (mounted.current && version === requestVersion.current) {
        hasRecords.current = items.length > 0;
        setRecords(items);
        setError(false);
      }
    } catch {
      if (mounted.current && version === requestVersion.current && !hasRecords.current) setError(true);
    } finally {
      requestInFlight.current = false;
      if (mounted.current && version === requestVersion.current) setLoading(false);
      const nextLanguage = queuedLanguage.current;
      queuedLanguage.current = null;
      if (mounted.current && nextLanguage) void refresh(nextLanguage, false);
    }
  }
  useEffect(() => {
    mounted.current = true;
    void getProfile().then((profile) => { if (mounted.current) { setLanguage(profile.preferred_language); void refresh(profile.preferred_language); } })
      .catch(() => { if (mounted.current) void refresh(); });
    return () => { mounted.current = false; requestVersion.current += 1; };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => { void refresh(language, false); }, 10_000);
    return () => clearInterval(timer);
  }, [language]);

  async function changeLanguage(next: Language) {
    setLanguage(next);
    requestVersion.current += 1;
    try {
      const p = await getProfile();
      const { updateProfile } = await import('../src/api/client');
      await updateProfile({ first_name: p.first_name, last_name: p.last_name,
        address_line1: p.address_line1, address_line2: p.address_line2, postal_code: p.postal_code, language: next });
      await refresh(next);
    } catch { setNotice(t.error); }
  }

  function routingLabel(record: GrievanceRecord) {
    if (record.routing_state === 'PENDING') return t.routingPending;
    if (record.routing_state === 'ASSIGNED') return t.routingAssigned;
    return record.routing_state ?? t.noStatus;
  }

  function processingLabel(record: GrievanceRecord) {
    if (record.processing_status === 'PENDING') return t.processingPending;
    if (record.processing_status === 'RUNNING') return t.processingRunning;
    if (record.processing_status === 'RETRY') return t.processingRetry;
    if (record.processing_status === 'COMPLETED') return t.processingComplete;
    if (record.processing_status === 'FAILED') return t.processingFailed;
    return record.processing_status ?? t.noStatus;
  }

  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={<>
      <Pressable accessibilityRole="button" onPress={() => router.push('/messages')} style={styles.nav}><Text style={styles.navText}>{t.messages}</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.nav}><Text style={styles.navText}>{t.home}</Text></Pressable>
    </>} />
    <View style={styles.content}>
      <View style={styles.titleRow}><Text accessibilityRole="header" style={styles.title}>{t.title}</Text>
        <Pressable accessibilityRole="button" onPress={() => void refresh()} style={styles.refresh}><Text style={styles.refreshText}>{t.refresh}</Text></Pressable></View>
      {loading && <View style={styles.state}><ActivityIndicator color={colors.ink} /><Text style={styles.muted}>{t.loading}</Text></View>}
      {error && <View style={styles.state}><Text accessibilityRole="alert" style={styles.error}>{t.error}</Text><Pressable onPress={() => void refresh()} style={styles.primary}><Text style={styles.primaryText}>{t.retry}</Text></Pressable></View>}
      {!!notice && <Text accessibilityRole="alert" style={styles.error}>{notice}</Text>}
      {!loading && !error && !records.length && <View style={styles.state}><Text style={styles.muted}>{t.empty}</Text><Pressable onPress={() => router.push('/new-grievance')} style={styles.primary}><Text style={styles.primaryText}>{t.new}</Text></Pressable></View>}
      {!loading && !error && records.map((record) => {
        const expanded = selectedId === record.ticket_id;
        return <View key={record.ticket_id} style={styles.card}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${record.ticket_number}${record.title ? ` ${record.title}` : ''}`} onPress={() => setSelectedId(expanded ? null : record.ticket_id)} style={styles.caseHeader}>
            <View style={styles.caseHeading}><Text style={styles.reference}>{t.reference}: {record.ticket_number}</Text>{!!record.title && <Text style={styles.caseTitle}>{record.title}</Text>}</View>
            <Text style={styles.statusChip}>{(statusText[language] as Record<string,string>)[record.current_status] ?? record.current_status}</Text>
          </Pressable>
          {!!record.area_label && <Text style={styles.meta}>{t.location}: {record.area_label}</Text>}
          <Text style={styles.meta}>{t.lifecycle}: {(statusText[language] as Record<string,string>)[record.current_status] ?? record.current_status}</Text>
          <Text style={styles.meta}>{t.processingStatus}: {processingLabel(record)}</Text>
          <Text style={styles.meta}>{t.routing}: {routingLabel(record)}</Text>
          {!!record.routing_reason && <Text style={styles.meta}>{t.routingReason}: {record.routing_reason}</Text>}
          {expanded && <View style={styles.details}>
            {!!record.summary && <><Text style={styles.label}>{t.summary}</Text><Text style={styles.body}>{record.summary}</Text></>}
            {!!record.description && <><Text style={styles.label}>{t.details}</Text><Text style={styles.body}>{record.description}</Text></>}
            {!!record.department_name && <><Text style={styles.label}>{t.department}</Text><Text style={styles.body}>{record.department_name}</Text></>}
            {record.routing_state === 'ASSIGNED' && !!record.officer_name && <><Text style={styles.label}>{t.officer}</Text><Text style={styles.body}>{record.officer_name}{record.officer_designation ? ` · ${record.officer_designation}` : ''}</Text></>}
            {record.routing_state === 'ASSIGNED' && !!record.officer_public_email && <><Text style={styles.label}>{t.officialEmail}</Text><Text style={styles.body}>{record.officer_public_email}</Text></>}
            <Text style={styles.label}>{t.progress}</Text>
            {(record.status_history.length > 0) ? record.status_history.map((event, index) => <View key={`${record.ticket_id}-${index}`} style={styles.historyRow}>
              <View style={styles.timelineDot} /><View style={styles.historyCopy}><Text style={styles.body}>{(statusText[language] as Record<string,string>)[event.status] ?? event.status}</Text><Text style={styles.meta}>{new Date(event.changed_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text></View>
            </View>) : <Text style={styles.muted}>{t.noHistory}</Text>}
            <Text style={styles.meta}>{t.submitted}: {new Date(record.created_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text>
          </View>}
        </View>;
      })}
      {!loading && !error && records.length > 0 && <Pressable accessibilityRole="button" onPress={() => router.push('/new-grievance')} style={styles.primary}><Text style={styles.primaryText}>{t.new}</Text></Pressable>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.paper, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 40 },
  content: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', gap: 13 }, titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '700' }, refresh: { padding: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 9 }, refreshText: { color: colors.ink },
  state: { alignItems: 'center', gap: 13, padding: 25 }, muted: { color: colors.muted, lineHeight: 22 }, error: { color: colors.error, textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 17, gap: 8 }, caseHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }, caseHeading: { flex: 1, gap: 5 },
  reference: { color: colors.ink, fontSize: 13, fontWeight: '700' }, caseTitle: { color: colors.ink, fontSize: 18, fontWeight: '700' }, statusChip: { color: colors.ink, backgroundColor: colors.softLime, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, fontSize: 12, fontWeight: '700' }, meta: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  details: { borderTopWidth: 1, borderColor: colors.line, paddingTop: 12, gap: 8, marginTop: 5 }, label: { color: colors.ink, fontWeight: '700' }, body: { color: colors.ink, lineHeight: 22 },
  historyRow: { flexDirection: 'row', gap: 9, alignItems: 'flex-start' }, timelineDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, marginTop: 6 }, historyCopy: { flex: 1, gap: 2 },
  primary: { minHeight: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 10, padding: 12 }, primaryText: { color: colors.ink, fontWeight: '700' },
  nav: { paddingHorizontal: 8, paddingVertical: 9 }, navText: { color: colors.white, fontWeight: '600' },
});
