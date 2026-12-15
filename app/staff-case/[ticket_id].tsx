import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FixZupHeader, Language } from '../../src/FixZupHeader';
import { addStaffComment, getStaffCase, logout, reviewStaffActionPlan, startStaffWork, updatePreferredLanguage } from '../../src/api/client';
import type { StaffCase } from '../../src/api/client';
import { colors, pageWidth } from '../../src/theme';

const words = {
  en: { title: 'Case details', back: 'Staff workspace', signOut: 'Sign out', loading: 'Loading case…', retry: 'Try again',
    unavailable: 'This case is unavailable to your account.', reference: 'Reference', status: 'Status', priority: 'Priority',
    location: 'Incident location', department: 'Department', narrative: 'Citizen report', progress: 'Progress history',
    plan: 'Proposed action plan', planPending: 'Awaiting officer review', approved: 'Approved', rejected: 'Rejected',
    modified: 'Modified', approve: 'Approve plan', reject: 'Reject plan', reviewNote: 'Review note (required to reject)',
    update: 'Add progress update', public: 'Visible to citizen', internal: 'Internal to staff', commentPlaceholder: 'Write a factual update',
    add: 'Record update', saving: 'Saving…', emptyHistory: 'No progress changes have been recorded.', emptyComments: 'No updates yet.',
    action: 'Action', evidence: 'Evidence to collect', retryMessage: 'The request could not be completed. Try again.', comments: 'Progress updates', startWork: 'Start work',
    statuses: { OPEN: 'Open', ASSIGNED: 'Assigned', IN_PROGRESS: 'In progress', ON_HOLD: 'On hold', RESOLVED: 'Resolved', CLOSED: 'Closed', REJECTED: 'Rejected' } },
  te: { title: 'కేసు వివరాలు', back: 'సిబ్బంది కార్యస్థలం', signOut: 'సైన్ అవుట్', loading: 'కేసు లోడ్ అవుతోంది…', retry: 'మళ్లీ ప్రయత్నించండి',
    unavailable: 'ఈ కేసును మీ ఖాతా ద్వారా చూడలేరు.', reference: 'సూచిక', status: 'స్థితి', priority: 'ప్రాధాన్యత',
    location: 'సమస్య స్థలం', department: 'శాఖ', narrative: 'పౌరుడి ఫిర్యాదు', progress: 'పురోగతి చరిత్ర',
    plan: 'ప్రతిపాదిత కార్యాచరణ', planPending: 'అధికారి సమీక్ష కోసం వేచి ఉంది', approved: 'ఆమోదించారు', rejected: 'తిరస్కరించారు',
    modified: 'మార్చారు', approve: 'కార్యాచరణను ఆమోదించండి', reject: 'తిరస్కరించండి', reviewNote: 'సమీక్ష గమనిక (తిరస్కరణకు అవసరం)',
    update: 'పురోగతి వివరాన్ని చేర్చండి', public: 'పౌరుడికి కనిపిస్తుంది', internal: 'సిబ్బందికి మాత్రమే', commentPlaceholder: 'వాస్తవ పురోగతిని నమోదు చేయండి',
    add: 'వివరాన్ని నమోదు చేయండి', saving: 'భద్రపరుస్తోంది…', emptyHistory: 'ఇంకా పురోగతి మార్పులు నమోదు కాలేదు.', emptyComments: 'ఇంకా వివరాలు లేవు.',
    action: 'చర్య', evidence: 'సేకరించాల్సిన ఆధారాలు', retryMessage: 'అభ్యర్థన పూర్తి కాలేదు. మళ్లీ ప్రయత్నించండి.', comments: 'పురోగతి వివరాలు', startWork: 'పని ప్రారంభించండి',
    statuses: { OPEN: 'తెరిచి ఉంది', ASSIGNED: 'కేటాయించారు', IN_PROGRESS: 'పని జరుగుతోంది', ON_HOLD: 'నిలిపివేశారు', RESOLVED: 'పరిష్కరించారు', CLOSED: 'మూసివేశారు', REJECTED: 'తిరస్కరించారు' } },
} as const;

export default function StaffCaseScreen() {
  const params = useLocalSearchParams<{ ticket_id: string }>();
  const ticketId = Number(params.ticket_id);
  const router = useRouter();
  const [item, setItem] = useState<StaffCase | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [note, setNote] = useState('');
  const [comment, setComment] = useState('');
  const [visibility, setVisibility] = useState<'PUBLIC'|'INTERNAL'>('PUBLIC');
  const t = words[language];

  const refresh = useCallback(async () => {
    if (!Number.isInteger(ticketId) || ticketId < 1) { setError(true); setLoading(false); return; }
    setLoading(true); setError(false);
    try { setItem(await getStaffCase(ticketId)); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, [ticketId]);
  useEffect(() => { void refresh(); }, [refresh]);

  async function changeLanguage(next: Language) {
    const previous = language;
    setLanguage(next);
    try { await updatePreferredLanguage(next); } catch { setLanguage(previous); }
  }

  async function review(decision: 'APPROVE'|'REJECT') {
    if (!item?.action_plan || saving || (decision === 'REJECT' && !note.trim())) return;
    setSaving(true); setError(false);
    try {
      await reviewStaffActionPlan(ticketId, item.action_plan.plan_id, decision, decision === 'REJECT' ? note.trim() : undefined);
      setNote(''); await refresh();
    } catch { setError(true); }
    finally { setSaving(false); }
  }

  async function submitComment() {
    if (!comment.trim() || saving) return;
    setSaving(true); setError(false);
    try {
      await addStaffComment(ticketId, comment.trim(), visibility);
      setComment(''); await refresh();
    } catch { setError(true); }
    finally { setSaving(false); }
  }

  async function beginWork() {
    if (!item || saving) return;
    setSaving(true); setError(false);
    try { await startStaffWork(ticketId); await refresh(); }
    catch { setError(true); }
    finally { setSaving(false); }
  }

  const stateLabel = (state: string) => ({ PENDING_OFFICER_REVIEW: t.planPending, APPROVED: t.approved,
    REJECTED: t.rejected, MODIFIED: t.modified } as Record<string, string>)[state] ?? state;
  const statusLabel = (status: string) => (t.statuses as Record<string, string>)[status] ?? status;

  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={
      <Pressable accessibilityRole="button" accessibilityLabel={t.signOut}
        onPress={() => void logout().then(() => router.replace('/signin')).catch(() => setError(true))} style={styles.headerLink}>
        <Text style={styles.headerLinkText}>{t.signOut}</Text>
      </Pressable>
    } />
    <Pressable accessibilityRole="button" onPress={() => router.replace('/staff')} style={styles.backLink}><Text style={styles.backText}>‹ {t.back}</Text></Pressable>
    {loading && <View style={styles.state}><ActivityIndicator color={colors.ink} /><Text style={styles.muted}>{t.loading}</Text></View>}
    {error && <View style={styles.card}><Text accessibilityRole="alert" style={styles.error}>{item ? t.retryMessage : t.unavailable}</Text>
      <Pressable accessibilityRole="button" onPress={() => void refresh()} style={styles.darkButton}><Text style={styles.darkText}>{t.retry}</Text></Pressable></View>}
    {!loading && item && <>
      <Text accessibilityRole="header" style={styles.pageTitle}>{t.title}</Text>
      <View style={styles.card}>
        <Text style={styles.reference}>{t.reference}: {item.ticket_number}</Text>
        <Text style={styles.caseTitle}>{item.title}</Text>
        <Text style={styles.value}>{t.status}: {statusLabel(item.current_status)}</Text>
        {!!item.priority && <Text style={styles.value}>{t.priority}: {item.priority}</Text>}
        {!!item.department_name && <Text style={styles.value}>{t.department}: {item.department_name}</Text>}
        {!!item.area_label && <Text style={styles.value}>{t.location}: {item.area_label}</Text>}
        <Text style={styles.label}>{t.narrative}</Text>
        <Text selectable style={styles.narrative}>{item.description}</Text>
      </View>

      {item.action_plan && <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.section}>{t.plan}</Text>
        <Text style={styles.badge}>{stateLabel(item.action_plan.state)}</Text>
        {item.action_plan.actions.map((action) => <View key={action.action_id} style={styles.action}>
          <Text style={styles.value}>{action.sequence_no}. {action.description}</Text>
          {action.evidence_to_collect.length > 0 && <Text style={styles.muted}>{t.evidence}: {action.evidence_to_collect.join(' · ')}</Text>}
        </View>)}
        {item.action_plan.state === 'PENDING_OFFICER_REVIEW' && <>
          <Pressable accessibilityRole="button" disabled={saving} onPress={() => void review('APPROVE')} style={styles.primaryButton}>
            <Text style={styles.primaryText}>{saving ? t.saving : t.approve}</Text>
          </Pressable>
          <TextInput accessibilityLabel={t.reviewNote} value={note} onChangeText={setNote} placeholder={t.reviewNote} multiline
            style={styles.input} maxLength={2000} />
          <Pressable accessibilityRole="button" disabled={saving || !note.trim()} onPress={() => void review('REJECT')} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>{t.reject}</Text>
          </Pressable>
        </>}
        {item.current_status === 'ASSIGNED' && item.action_plan.state === 'APPROVED' && <Pressable
          accessibilityRole="button" disabled={saving} onPress={() => void beginWork()} style={styles.primaryButton}>
          <Text style={styles.primaryText}>{saving ? t.saving : t.startWork}</Text>
        </Pressable>}
      </View>}

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.section}>{t.progress}</Text>
        {item.status_history.length === 0 && <Text style={styles.muted}>{t.emptyHistory}</Text>}
        {item.status_history.map((event, index) => <View key={`${event.changed_at}-${index}`} style={styles.historyItem}>
          <Text style={styles.value}>{event.old_status ? `${event.old_status} → ` : ''}{event.new_status}</Text>
          <Text style={styles.muted}>{new Date(event.changed_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text>
          {!!event.change_reason && <Text style={styles.muted}>{event.change_reason}</Text>}
        </View>)}
      </View>

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.section}>{t.comments}</Text>
        {item.comments.length === 0 && <Text style={styles.muted}>{t.emptyComments}</Text>}
        {item.comments.map((entry) => <View key={entry.comment_id} style={styles.historyItem}>
          <Text style={styles.value}>{entry.comment_text}</Text>
          <Text style={styles.muted}>{entry.visibility === 'PUBLIC' ? t.public : t.internal} · {new Date(entry.created_at).toLocaleString(language === 'te' ? 'te-IN' : 'en-IN')}</Text>
        </View>)}
        <Text accessibilityRole="header" style={styles.label}>{t.update}</Text>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: visibility === 'PUBLIC' }} onPress={() => setVisibility('PUBLIC')} style={[styles.visibilityButton, visibility === 'PUBLIC' && styles.selectedButton]}>
            <Text style={styles.secondaryText}>{t.public}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: visibility === 'INTERNAL' }} onPress={() => setVisibility('INTERNAL')} style={[styles.visibilityButton, visibility === 'INTERNAL' && styles.selectedButton]}>
            <Text style={styles.secondaryText}>{t.internal}</Text>
          </Pressable>
        </View>
        <TextInput accessibilityLabel={t.commentPlaceholder} value={comment} onChangeText={setComment} placeholder={t.commentPlaceholder}
          multiline maxLength={2000} style={styles.input} />
        <Pressable accessibilityRole="button" disabled={saving || !comment.trim()} onPress={() => void submitComment()} style={styles.primaryButton}>
          <Text style={styles.primaryText}>{saving ? t.saving : t.add}</Text>
        </Pressable>
      </View>
    </>}
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper }, content: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 40 },
  pageTitle: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', color: colors.ink, fontSize: 30, fontWeight: '700', marginBottom: 14 },
  card: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 18, gap: 12, marginBottom: 14 },
  state: { padding: 28, alignItems: 'center', gap: 12 }, muted: { color: colors.muted, lineHeight: 22 }, error: { color: colors.error, lineHeight: 22 },
  reference: { color: colors.ink, fontWeight: '700' }, caseTitle: { color: colors.ink, fontSize: 22, fontWeight: '700' }, value: { color: colors.ink, lineHeight: 23 },
  label: { color: colors.muted, fontSize: 13 }, narrative: { color: colors.ink, lineHeight: 23 }, section: { color: colors.ink, fontSize: 20, fontWeight: '700' },
  badge: { alignSelf: 'flex-start', color: colors.ink, backgroundColor: colors.softLime, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 11, paddingVertical: 6, fontWeight: '600' },
  action: { borderLeftWidth: 3, borderLeftColor: colors.lime, paddingLeft: 12, paddingVertical: 3, gap: 4 }, historyItem: { borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: 10, gap: 5 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, input: { minHeight: 76, borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: colors.ink, textAlignVertical: 'top' },
  primaryButton: { minHeight: 48, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 11, padding: 13, alignItems: 'center', justifyContent: 'center' }, primaryText: { color: colors.ink, fontWeight: '700' },
  secondaryButton: { minHeight: 46, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12, alignItems: 'center', justifyContent: 'center' }, secondaryText: { color: colors.ink, fontWeight: '600', textAlign: 'center' },
  visibilityButton: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 10, alignItems: 'center', justifyContent: 'center' }, selectedButton: { backgroundColor: colors.softLime, borderColor: colors.ink },
  darkButton: { minHeight: 46, backgroundColor: colors.ink, borderRadius: 10, padding: 12, alignItems: 'center', justifyContent: 'center' }, darkText: { color: colors.lime, fontWeight: '700' },
  backLink: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', marginBottom: 10, paddingVertical: 4 }, backText: { color: colors.ink, fontWeight: '600' }, headerLink: { paddingHorizontal: 10, paddingVertical: 9 }, headerLinkText: { color: colors.white, fontWeight: '600' },
});
