import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { confirmGrievanceLocation, getGrievances, getProfile, searchIncidentLocations, type GrievanceRecord, type IncidentLocation } from '../src/api/client';
import { colors, pageWidth } from '../src/theme';

const statusText = {
  en: { OPEN: 'Open', ASSIGNED: 'Assigned', IN_PROGRESS: 'In progress', ON_HOLD: 'On hold', RESOLVED: 'Resolved', CLOSED: 'Closed', REJECTED: 'Closed' },
  te: { OPEN: 'తెరిచి ఉంది', ASSIGNED: 'కేటాయించబడింది', IN_PROGRESS: 'పనిలో ఉంది', ON_HOLD: 'నిలిపివేశారు', RESOLVED: 'పరిష్కరించబడింది', CLOSED: 'మూసివేశారు', REJECTED: 'మూసివేశారు' },
} as const;
const copy = {
  en: { title: 'My grievances', home: 'Home', new: 'Submit grievance', messages: 'Messages', refresh: 'Refresh', loading: 'Loading your grievances…', empty: 'You have not submitted any grievances yet.', error: 'We could not load your grievances. Please sign in again or retry.', retry: 'Try again', reference: 'Reference', location: 'Incident location', missingLocation: 'Location confirmation is needed before routing.', locationHint: 'Search for a place or village', search: 'Search', choose: 'Confirm this location', status: 'Status', progress: 'Progress history', details: 'What happened', summary: 'Summary', department: 'Department', officer: 'Assigned officer', officialEmail: 'Official email', routing: 'Routing', pendingLocation: 'Waiting for location confirmation', pendingRouting: 'Waiting for case routing', review: 'Waiting for staff review', assigned: 'Assigned', submitted: 'Submitted', noHistory: 'No updates yet.', saving: 'Saving…', locationError: 'We could not confirm that place.', searchError: 'Location search is unavailable.' },
  te: { title: 'నా ఫిర్యాదులు', home: 'ప్రధాన పేజీ', new: 'ఫిర్యాదు సమర్పించండి', messages: 'సందేశాలు', refresh: 'రిఫ్రెష్', loading: 'ఫిర్యాదులను లోడ్ చేస్తోంది…', empty: 'మీరు ఇంకా ఫిర్యాదులు సమర్పించలేదు.', error: 'ఫిర్యాదులను లోడ్ చేయలేకపోయాం. మళ్లీ సైన్ ఇన్ చేయండి లేదా ప్రయత్నించండి.', retry: 'మళ్లీ ప్రయత్నించండి', reference: 'సూచిక', location: 'ఘటన ప్రదేశం', missingLocation: 'దారి చూపే ముందు ప్రదేశాన్ని నిర్ధారించండి.', locationHint: 'ప్రదేశం లేదా గ్రామాన్ని వెతకండి', search: 'వెతకండి', choose: 'ఈ ప్రదేశాన్ని నిర్ధారించండి', status: 'స్థితి', progress: 'పురోగతి చరిత్ర', details: 'ఏం జరిగింది', summary: 'సారాంశం', department: 'శాఖ', officer: 'కేటాయించిన అధికారి', officialEmail: 'అధికారిక ఈమెయిల్', routing: 'దారి చూపు', pendingLocation: 'ప్రదేశ నిర్ధారణ కోసం వేచి ఉంది', pendingRouting: 'కేసు దారి చూపు కోసం వేచి ఉంది', review: 'సిబ్బంది పరిశీలన కోసం వేచి ఉంది', assigned: 'కేటాయించబడింది', submitted: 'సమర్పించారు', noHistory: 'ఇంకా నవీకరణలు లేవు.', saving: 'సేవ్ చేస్తోంది…', locationError: 'ఆ ప్రదేశాన్ని నిర్ధారించలేకపోయాం.', searchError: 'ప్రదేశ శోధన అందుబాటులో లేదు.' },
} as const;

export default function MyGrievancesScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [records, setRecords] = useState<GrievanceRecord[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [queryByTicket, setQueryByTicket] = useState<Record<number,string>>({});
  const [matchesByTicket, setMatchesByTicket] = useState<Record<number,IncidentLocation[]>>({});
  const [busyTicket, setBusyTicket] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const t = copy[language];

  async function refresh(lang = language) {
    setLoading(true); setError(false);
    try { setRecords(await getGrievances(lang)); }
    catch { setError(true); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    void getProfile().then((profile) => { setLanguage(profile.preferred_language); void refresh(profile.preferred_language); })
      .catch(() => void refresh());
  }, []);

  async function changeLanguage(next: Language) {
    setLanguage(next);
    try {
      const p = await getProfile();
      const { updateProfile } = await import('../src/api/client');
      await updateProfile({ first_name: p.first_name, last_name: p.last_name,
        address_line1: p.address_line1, address_line2: p.address_line2, postal_code: p.postal_code, language: next });
      await refresh(next);
    } catch { setNotice(t.error); }
  }

  async function search(ticketId: number) {
    const query = (queryByTicket[ticketId] ?? '').trim();
    if (query.length < 2) return;
    setBusyTicket(ticketId); setNotice('');
    try { setMatchesByTicket({ ...matchesByTicket, [ticketId]: await searchIncidentLocations(query, language) }); }
    catch { setNotice(t.searchError); }
    finally { setBusyTicket(null); }
  }

  async function confirm(ticketId: number, areaId: number) {
    setBusyTicket(ticketId); setNotice('');
    try { await confirmGrievanceLocation(ticketId, areaId); setMatchesByTicket({ ...matchesByTicket, [ticketId]: [] }); await refresh(); }
    catch { setNotice(t.locationError); }
    finally { setBusyTicket(null); }
  }

  function routingLabel(record: GrievanceRecord) {
    if (record.routing_state === 'PENDING_LOCATION') return t.pendingLocation;
    if (record.routing_state === 'ASSIGNED') return t.assigned;
    if (record.routing_state === 'REVIEW_REQUIRED') return t.review;
    return t.pendingRouting;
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
          <Pressable accessibilityRole="button" accessibilityLabel={`${record.ticket_number} ${record.title}`} onPress={() => setSelectedId(expanded ? null : record.ticket_id)} style={styles.caseHeader}>
            <View style={styles.caseHeading}><Text style={styles.reference}>{t.reference}: {record.ticket_number}</Text><Text style={styles.caseTitle}>{record.title}</Text></View>
            <Text style={styles.statusChip}>{(statusText[language] as Record<string,string>)[record.current_status] ?? record.current_status}</Text>
          </Pressable>
          <Text style={styles.meta}>{t.location}: {record.area_label}</Text>
          <Text style={styles.meta}>{t.routing}: {routingLabel(record)}</Text>
          {expanded && <View style={styles.details}>
            {!!record.summary && <><Text style={styles.label}>{t.summary}</Text><Text style={styles.body}>{record.summary}</Text></>}
            <Text style={styles.label}>{t.details}</Text><Text style={styles.body}>{record.description}</Text>
            {!!record.department_name && <><Text style={styles.label}>{t.department}</Text><Text style={styles.body}>{record.department_name}</Text></>}
            {!!record.officer_name && <><Text style={styles.label}>{t.officer}</Text><Text style={styles.body}>{record.officer_name}{record.officer_designation ? ` · ${record.officer_designation}` : ''}</Text></>}
            {!!record.officer_public_email && <><Text style={styles.label}>{t.officialEmail}</Text><Text style={styles.body}>{record.officer_public_email}</Text></>}
            {record.incident_area_id === null && <View style={styles.locationConfirm}>
              <Text style={styles.label}>{t.missingLocation}</Text>
              <View style={styles.searchRow}><TextInput accessibilityLabel={t.locationHint} value={queryByTicket[record.ticket_id] ?? ''} onChangeText={(value) => setQueryByTicket({ ...queryByTicket, [record.ticket_id]: value })} placeholder={t.locationHint} style={[styles.input, styles.searchInput]} />
                <Pressable accessibilityRole="button" disabled={busyTicket === record.ticket_id} onPress={() => void search(record.ticket_id)} style={styles.searchButton}>{busyTicket === record.ticket_id ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.searchText}>{t.search}</Text>}</Pressable></View>
              {(matchesByTicket[record.ticket_id] ?? []).slice(0,6).map((item) => <Pressable key={item.area_id} accessibilityRole="button" disabled={busyTicket === record.ticket_id} onPress={() => void confirm(record.ticket_id,item.area_id)} style={styles.locationResult}>
                <Text style={styles.locationLabel}>{t.choose}: {item.parent_path}</Text>
              </Pressable>)}
            </View>}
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
  locationConfirm: { backgroundColor: '#FAFAFB', borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12, gap: 9 }, searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, input: { minHeight: 46, borderWidth: 1, borderColor: '#B9B9C2', borderRadius: 9, paddingHorizontal: 11, color: colors.ink, backgroundColor: colors.white }, searchInput: { flex: 1 }, searchButton: { minHeight: 44, minWidth: 82, borderRadius: 9, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 }, searchText: { color: colors.lime, fontWeight: '700' }, locationResult: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, borderRadius: 9, padding: 10 }, locationLabel: { color: colors.ink, fontWeight: '600', lineHeight: 20 },
  historyRow: { flexDirection: 'row', gap: 9, alignItems: 'flex-start' }, timelineDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, marginTop: 6 }, historyCopy: { flex: 1, gap: 2 },
  primary: { minHeight: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 10, padding: 12 }, primaryText: { color: colors.ink, fontWeight: '700' },
  nav: { paddingHorizontal: 8, paddingVertical: 9 }, navText: { color: colors.white, fontWeight: '600' },
});
