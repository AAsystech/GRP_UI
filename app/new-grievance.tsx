import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ImageBackground, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { File } from 'expo-file-system';
import { createAudioPlayer, RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState, type AudioPlayer } from 'expo-audio';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { bytesToBase64, getGrievanceDetail, getProfile, submitGrievance, type GrievanceRecord } from '../src/api/client';
import { colors, pageWidth } from '../src/theme';
import { Platform } from 'react-native';

type EntryMode = 'TEXT' | 'VOICE';
type AttachmentFile = { name: string; size: number; type: string; arrayBuffer(): Promise<ArrayBuffer> };
type PickedAttachment = { file: AttachmentFile; name: string; type: 'image/jpeg'|'image/png'|'application/pdf' };
const copy = {
  en: {
    title: 'Tell us what happened', intro: 'Use your own words. You do not need to choose a category or department.', speak: 'Speak', speakSub: 'Record your grievance in English or Telugu', type: 'Type', typeSub: 'Write it in your own words', chooseTitle: 'How would you like to share it?', change: 'Change method', back: 'Home', narrative: 'What happened?', hint: 'Describe the issue and the place if you know it. Do not include passwords or identity numbers.', start: 'Start recording', stop: 'Stop recording', play: 'Play recording', listen: 'Listen to summary', speechLoading: 'Preparing audio…', speechError: 'Audio assistance is unavailable right now.', pause: 'Pause', redo: 'Record again', transcribe: 'Continue with this recording', recording: 'Recording', duration: 'Duration', micDenied: 'Microphone permission was denied. You can allow it in device settings or type your grievance.', micUnavailable: 'Recording could not start on this device.', summary: 'Suggested summary — review and edit', question: 'A detail would help', answer: 'Your answer (optional)', location: 'Where did this happen? (optional)', locationHint: 'Search for a place, village or local body', search: 'Search', searchResult: 'Choose the incident location', selected: 'Confirmed incident location', locationLater: 'If the place is unclear, submit now and confirm it later. We will not assume it happened at your home.', attachment: 'Add photo or document (optional)', attachmentAdded: 'Attachment added', submit: 'Submit grievance', sending: 'Submitting…', required: 'Describe what happened before submitting.', success: 'Grievance registered', reference: 'Your reference number', route: 'Processing status', pendingLocation: 'Finding the incident location', pendingRouting: 'Routing is in progress', assigned: 'Assigned', humanReview: 'Needs staff review', myGrievances: 'My grievances', home: 'Home', failed: 'We could not submit the grievance. Please try again.', attachmentFailed: 'The grievance was registered, but the attachment could not be saved. You can retry from your device.', attachError: 'Use a PDF, PNG or JPEG file up to 10 MB.', tryAgain: 'Try again', remove: 'Remove attachment', anonymous: 'AI suggestions are recommendations. You can edit or ignore them. Your grievance is submitted only when you choose Submit.', searchFailed: 'We could not search for that place. Try another name.', choose: 'Choose', optional: 'Optional', submitType: 'Type grievance', useVoice: 'Speak grievance', transcript: 'Review transcription', language: 'Language', pleaseWait: 'Please wait', createAgain: 'Start another grievance', registeredNote: 'Registration succeeded. Processing and assignment are separate.', issueSummary: 'Issue summary', incidentLocation: 'Incident location', department: 'Department', officer: 'Assigned officer', designation: 'Designation', officialEmail: 'Official public email', processingPending: 'Processing is pending', processingRunning: 'Processing is underway', processingRetry: 'Processing will retry', processingComplete: 'Processing complete', processingFailed: 'Processing failed', assignmentPending: 'Officer assignment is pending', assignmentStatus: 'Routing status', detailUnavailable: 'Latest processing details are temporarily unavailable.' },
  te: {
    title: 'ఏం జరిగిందో మాకు చెప్పండి', intro: 'మీ మాటల్లో వివరించండి. వర్గం లేదా శాఖను ఎంచుకోవాల్సిన అవసరం లేదు.', speak: 'మాట్లాడండి', speakSub: 'తెలుగు లేదా ఆంగ్లంలో ఫిర్యాదును రికార్డ్ చేయండి', type: 'టైప్ చేయండి', typeSub: 'మీ మాటల్లో రాయండి', chooseTitle: 'మీరు ఎలా తెలియజేయాలనుకుంటున్నారు?', change: 'విధానాన్ని మార్చండి', back: 'ప్రధాన పేజీ', narrative: 'ఏం జరిగింది?', hint: 'సమస్యను, తెలిసినట్లయితే అది జరిగిన ప్రదేశాన్ని వివరించండి. పాస్‌వర్డ్‌లు లేదా గుర్తింపు సంఖ్యలు ఇవ్వవద్దు.', start: 'రికార్డింగ్ ప్రారంభించండి', stop: 'రికార్డింగ్ ఆపండి', play: 'రికార్డింగ్ వినండి', listen: 'సారాంశాన్ని వినండి', speechLoading: 'ఆడియో సిద్ధమవుతోంది…', speechError: 'ప్రస్తుతం ఆడియో సహాయం అందుబాటులో లేదు.', pause: 'ఆపండి', redo: 'మళ్లీ రికార్డ్ చేయండి', transcribe: 'ఈ రికార్డింగ్‌తో కొనసాగండి', recording: 'రికార్డ్ అవుతోంది', duration: 'సమయం', micDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. పరికర సెట్టింగ్‌లలో అనుమతించండి లేదా ఫిర్యాదును టైప్ చేయండి.', micUnavailable: 'ఈ పరికరంలో రికార్డింగ్ ప్రారంభించలేకపోయాం.', summary: 'సూచించిన సారాంశం — పరిశీలించి సవరించండి', question: 'ఈ వివరాన్ని చెప్పండి', answer: 'మీ సమాధానం (ఐచ్ఛికం)', location: 'ఇది ఎక్కడ జరిగింది? (ఐచ్ఛికం)', locationHint: 'ప్రదేశం, గ్రామం లేదా స్థానిక సంస్థను వెతకండి', search: 'వెతకండి', searchResult: 'సమస్య జరిగిన ప్రదేశాన్ని ఎంచుకోండి', selected: 'నిర్ధారించిన ఘటన ప్రదేశం', locationLater: 'ప్రదేశం స్పష్టంగా లేకపోతే ఇప్పుడే సమర్పించి తర్వాత నిర్ధారించండి. ఇది మీ ఇంటి వద్ద జరిగిందని మేము ఊహించము.', attachment: 'ఫోటో లేదా పత్రం జోడించండి (ఐచ్ఛికం)', attachmentAdded: 'ఫైల్ జోడించబడింది', submit: 'ఫిర్యాదు సమర్పించండి', sending: 'సమర్పిస్తోంది…', required: 'సమర్పించే ముందు ఏం జరిగిందో వివరించండి.', success: 'ఫిర్యాదు నమోదు అయింది', reference: 'మీ సూచిక సంఖ్య', route: '\u0c2a\u0c4d\u0c30\u0c3e\u0c38\u0c46\u0c38\u0c3f\u0c02\u0c17\u0c4d \u0c38\u0c4d\u0c25\u0c3f\u0c24\u0c3f', pendingLocation: '\u0c18\u0c1f\u0c28 \u0c2a\u0c4d\u0c30\u0c26\u0c47\u0c36\u0c3e\u0c28\u0c4d\u0c28\u0c3f \u0c17\u0c41\u0c30\u0c4d\u0c24\u0c3f\u0c38\u0c4d\u0c24\u0c4b\u0c02\u0c26\u0c3f', pendingRouting: '\u0c26\u0c3e\u0c30\u0c3f \u0c1a\u0c42\u0c2a\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f', assigned: 'కేటాయించబడింది', humanReview: 'సిబ్బంది పరిశీలన అవసరం', myGrievances: 'నా ఫిర్యాదులు', home: 'ప్రధాన పేజీ', failed: 'ఫిర్యాదును సమర్పించలేకపోయాం. మళ్లీ ప్రయత్నించండి.', attachmentFailed: 'ఫిర్యాదు నమోదు అయింది, కానీ జోడింపును భద్రపరచలేకపోయాం. పరికరం నుంచి మళ్లీ ప్రయత్నించండి.', attachError: '10 MB లోపు PDF, PNG లేదా JPEG ఫైల్ ఎంచుకోండి.', tryAgain: 'మళ్లీ ప్రయత్నించండి', remove: 'జోడింపును తొలగించండి', anonymous: 'AI సూచనలు సిఫార్సులు మాత్రమే. వాటిని సవరించవచ్చు లేదా పట్టించుకోకపోవచ్చు. మీరు సమర్పించు ఎంచుకున్నప్పుడు మాత్రమే ఫిర్యాదు నమోదు అవుతుంది.', searchFailed: 'ఆ ప్రదేశాన్ని వెతకలేకపోయాం. మరో పేరు ప్రయత్నించండి.', choose: 'ఎంచుకోండి', optional: 'ఐచ్ఛికం', submitType: 'ఫిర్యాదును టైప్ చేయండి', useVoice: 'ఫిర్యాదును మాట్లాడండి', transcript: 'లిప్యంతరీకరణను పరిశీలించండి', language: 'భాష', pleaseWait: 'దయచేసి వేచి ఉండండి', createAgain: 'మరో ఫిర్యాదు నమోదు చేయండి', registeredNote: 'Registration succeeded. Processing and assignment are separate.', issueSummary: 'Issue summary', incidentLocation: 'Incident location', department: 'Department', officer: 'Assigned officer', designation: 'Designation', officialEmail: 'Official public email', processingPending: 'Processing is pending', processingRunning: 'Processing is underway', processingRetry: 'Processing will retry', processingComplete: 'Processing complete', processingFailed: 'Processing failed', assignmentPending: 'Officer assignment is pending', assignmentStatus: '\u0c30\u0c42\u0c1f\u0c3f\u0c02\u0c17\u0c4d \u0c38\u0c4d\u0c25\u0c3f\u0c24\u0c3f', detailUnavailable: 'Latest processing details are temporarily unavailable.' },
} as const;


function newKey() {
  return typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
}

export default function NewGrievanceScreen() {
  const router = useRouter();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderStatus = useAudioRecorderState(recorder, 250);
  const [player, setPlayer] = useState<AudioPlayer | null>(null);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getProfile>> | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [mode, setMode] = useState<EntryMode | null>(null);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState<'submit'|'attach'|null>(null);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [recordingFormat, setRecordingFormat] = useState<'webm'|'m4a'>('m4a');
  const [seconds, setSeconds] = useState(0);
  const [attachment, setAttachment] = useState<PickedAttachment | null>(null);
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');
  const [ticketId, setTicketId] = useState<number | null>(null);
  const [detail, setDetail] = useState<GrievanceRecord | null>(null);
  const [submittedRoutingState, setSubmittedRoutingState] = useState<string | null>(null);
  const [detailUnavailable, setDetailUnavailable] = useState(false);
  const detailRequest = useRef(false);
  const currentTicket = useRef<number | null>(null);
  const processingStatusRef = useRef<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(newKey());
  const t = copy[language];
  const recordingTime = Math.max(0, Math.round(recorderStatus.durationMillis / 1000 || seconds));

  useEffect(() => {
    let active = true;
    void getProfile().then((value) => { if (active) { setProfile(value); setLanguage(value.preferred_language); } }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const audioPlayer = createAudioPlayer(null);
    setPlayer(audioPlayer);
    return () => {
      audioPlayer.remove();
    };
  }, []);

  useEffect(() => {
    if (!recorderStatus.isRecording) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [recorderStatus.isRecording]);

  useEffect(() => {
    if (recordingUri && player) player.replace(recordingUri);
  }, [recordingUri, player]);

  useEffect(() => {
    if (ticketId === null) return;
    let active = true;
    const load = async () => {
      if (detailRequest.current) return;
      detailRequest.current = true;
      try {
        const value = await getGrievanceDetail(ticketId);
        if (active && currentTicket.current === ticketId && value.ticket_id === ticketId) {
          processingStatusRef.current = value.processing_status;
          setDetail(value); setDetailUnavailable(false);
        }
      } catch {
        if (active && currentTicket.current === ticketId) setDetailUnavailable(true);
      } finally { detailRequest.current = false; }
    };
    void load();
    const timer = setInterval(() => {
      if (processingStatusRef.current === 'COMPLETED' || processingStatusRef.current === 'FAILED') return;
      void load();
    }, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [ticketId]);

  async function changeLanguage(next: Language) {
    setLanguage(next);
    if (!profile || next === profile.preferred_language) return;
    try {
      const { updateProfile } = await import('../src/api/client');
      await updateProfile({ first_name: profile.first_name, last_name: profile.last_name,
        address_line1: profile.address_line1, address_line2: profile.address_line2,
        postal_code: profile.postal_code, language: next });
      setProfile({ ...profile, preferred_language: next });
    } catch { setLanguage(profile.preferred_language); }
  }

  async function startRecording() {
    setMessage(''); setRecordingUri(null); setSeconds(0);
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) { setMessage(t.micDenied); return; }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch { setMessage(t.micUnavailable); }
  }

  async function stopRecording() {
    try {
      await recorder.stop();
      if (!recorder.uri) throw new Error('recording_missing');
      setRecordingUri(recorder.uri);
      setRecordingFormat(Platform.OS === 'web' ? 'webm' : 'm4a');
    } catch { setMessage(t.micUnavailable); }
  }

  function pickWebAttachment(): Promise<globalThis.File | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = 'image/jpeg,image/png,application/pdf';
      let settled = false;
      const finish = (file: globalThis.File | null) => {
        if (settled) return;
        settled = true; input.remove(); resolve(file);
      };
      input.addEventListener('change', () => finish(input.files?.item(0) ?? null), { once: true });
      input.addEventListener('cancel', () => finish(null), { once: true });
      input.click();
    });
  }

  async function chooseAttachment() {
    try {
      let file: AttachmentFile | null;
      if (Platform.OS === 'web') {
        file = await pickWebAttachment();
      } else {
        const result = await File.pickFileAsync({ mimeTypes: ['image/jpeg','image/png','application/pdf'] });
        file = result.canceled ? null : result.result;
      }
      if (!file) return;
      const ext = file.name.split('.').pop()?.toLowerCase();
      const extensionType = ext === 'png' ? 'image/png' : ext === 'pdf' ? 'application/pdf' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : '';
      const type = ['image/jpeg','image/png','application/pdf'].includes(file.type) ? file.type : extensionType;
      if (!file.size || file.size > 10_000_000 || !['image/jpeg','image/png','application/pdf'].includes(type)) { setMessage(t.attachError); return; }
      setAttachment({ file, name: file.name, type: type as PickedAttachment['type'] });
      setMessage('');
    } catch { setMessage(t.attachError); }
  }

  async function submit() {
    if (!mode) return;
    const narrative = description.trim();
    if (mode === 'TEXT' && !narrative) { setMessage(t.required); return; }
    if (mode === 'VOICE' && (!recordingUri || recorderStatus.isRecording)) { setMessage(t.micUnavailable); return; }
    setBusy('submit'); setMessage('');
    try {
      const attachmentPayload = attachment ? { file_name: attachment.name, content_type: attachment.type,
        content_base64: bytesToBase64(await attachment.file.arrayBuffer()) } : undefined;
      const common = { idempotency_key: idempotencyKey, language,
        source_channel: Platform.OS === 'web' ? 'WEB' as const : 'MOBILE' as const,
        attachment: attachmentPayload };
      let result: Awaited<ReturnType<typeof submitGrievance>>;
      if (mode === 'VOICE' && recordingUri) {
        const audio = Platform.OS === 'web'
          ? await (await fetch(recordingUri)).arrayBuffer()
          : await new File(recordingUri).arrayBuffer();
        if (!audio.byteLength || audio.byteLength > 10_000_000) throw new Error('audio_too_large');
        result = await submitGrievance({ ...common, input_mode: 'VOICE', audio_base64: bytesToBase64(audio), audio_format: recordingFormat });
      } else {
        result = await submitGrievance({ ...common, input_mode: 'TEXT', description: narrative });
      }
      currentTicket.current = result.ticket_id;
      processingStatusRef.current = null;
      setSubmittedRoutingState(result.routing_state);
      setTicketId(result.ticket_id); setDetail(null); setDetailUnavailable(false);
      setReference(result.ticket_number); setIdempotencyKey(newKey());
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      setMessage(code === 'attachment_invalid' ? t.attachError : code === 'submission_conflict' ? t.tryAgain : t.failed);
    } finally { setBusy(null); }
  }

  function processingLabel() {
    const status = detail?.processing_status;
    if (status === 'RUNNING') return t.processingRunning;
    if (status === 'RETRY') return t.processingRetry;
    if (status === 'COMPLETED') return t.processingComplete;
    if (status === 'FAILED') return t.processingFailed;
    return t.processingPending;
  }

  function routingLabel() {
    const status = detail?.routing_state ?? submittedRoutingState;
    if (status === 'ASSIGNED') return t.assigned;
    if (status === 'PENDING') return t.assignmentPending;
    return status ?? '';
  }

  const timer = useMemo(() => `${Math.floor(recordingTime / 60).toString().padStart(2, '0')}:${(recordingTime % 60).toString().padStart(2, '0')}`, [recordingTime]);

  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <FixZupHeader language={language} onLanguageChange={changeLanguage} right={<Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.backLink}><Text style={styles.backText}>‹ {t.back}</Text></Pressable>} />
    <ImageBackground source={require('../assets/fixzup-art.webp')} imageStyle={styles.art} style={styles.hero}><View style={styles.heroTint} /><View style={styles.heroContent}>
      <Text style={styles.heroTitle}>{t.title}</Text><Text style={styles.heroIntro}>{t.intro}</Text>
    </View></ImageBackground>

    <Modal transparent visible={mode === null} animationType="fade" onRequestClose={() => router.replace('/citizen')}>
      <View style={styles.modalBackdrop}><View style={styles.modalCard}>
        <Text accessibilityRole="header" style={styles.modalTitle}>{t.chooseTitle}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t.speak} onPress={() => { setMode('VOICE'); setMessage(''); }} style={styles.modeCard}>
          <View style={styles.modeIcon}><Text style={styles.micIcon}>●</Text></View><View style={styles.modeCopy}><Text style={styles.modeTitle}>{t.speak}</Text><Text style={styles.modeSub}>{t.speakSub}</Text></View><Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t.type} onPress={() => { setMode('TEXT'); setMessage(''); }} style={styles.modeCard}>
          <View style={styles.modeIcon}><Text style={styles.typeIcon}>Aa</Text></View><View style={styles.modeCopy}><Text style={styles.modeTitle}>{t.type}</Text><Text style={styles.modeSub}>{t.typeSub}</Text></View><Text style={styles.chevron}>›</Text>
        </Pressable>
        {busy === 'submit' && <ActivityIndicator color={colors.ink} />}
      </View></View>
    </Modal>

    <View style={styles.formCard}>
      {reference ? <View style={styles.success}>
        <View style={styles.check}><Text style={styles.checkText}>&#x2713;</Text></View>
        <Text accessibilityRole="header" style={styles.modalTitle}>{t.success}</Text>
        <Text style={styles.muted}>{t.reference}</Text><Text style={styles.reference}>{reference}</Text>
        <Text style={styles.status}>{t.registeredNote}</Text>
        <Text style={styles.status}>{t.route}: {detail ? processingLabel() : t.processingPending}</Text>
        <Text style={styles.status}>{t.assignmentStatus}: {routingLabel()}</Text>
        {detail?.summary && <View style={styles.detailBlock}><Text style={styles.detailLabel}>{t.issueSummary}</Text><Text style={styles.detailText}>{detail.summary}</Text></View>}
        {detail?.area_label && <View style={styles.detailBlock}><Text style={styles.detailLabel}>{t.incidentLocation}</Text><Text style={styles.detailText}>{detail.area_label}</Text></View>}
        {detail?.department_name && <View style={styles.detailBlock}><Text style={styles.detailLabel}>{t.department}</Text><Text style={styles.detailText}>{detail.department_name}</Text></View>}
        {detail && (detail.routing_state ?? submittedRoutingState) === 'ASSIGNED' && <>
          {detail.officer_name && <View style={styles.detailBlock}><Text style={styles.detailLabel}>{t.officer}</Text><Text style={styles.detailText}>{detail.officer_name}</Text></View>}
          {detail.officer_designation && <View style={styles.detailBlock}><Text style={styles.detailLabel}>{t.designation}</Text><Text style={styles.detailText}>{detail.officer_designation}</Text></View>}
          {detail.officer_public_email && <View style={styles.detailBlock}><Text style={styles.detailLabel}>{t.officialEmail}</Text><Text style={styles.detailText}>{detail.officer_public_email}</Text></View>}
        </>}
        {!!detail?.routing_reason && <Text style={styles.status}>{detail.routing_reason}</Text>}
        {detailUnavailable && <Text style={styles.status}>{t.detailUnavailable}</Text>}
        <Pressable accessibilityRole="button" onPress={() => router.replace('/my-grievances')} style={styles.primary}><Text style={styles.primaryText}>{t.myGrievances}</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.secondary}><Text style={styles.secondaryText}>{t.home}</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => { currentTicket.current = null; processingStatusRef.current = null; setTicketId(null); setDetail(null); setSubmittedRoutingState(null); setDetailUnavailable(false); setMode(null); setReference(''); setDescription(''); setAttachment(null); setRecordingUri(null); setSeconds(0); }} style={styles.quietLink}><Text style={styles.quietText}>{t.createAgain}</Text></Pressable>
      </View> : <>
        <View style={styles.formHead}><Text accessibilityRole="header" style={styles.formTitle}>{mode === 'VOICE' ? t.speak : t.type}</Text>
          <Pressable accessibilityRole="button" onPress={() => { setMode(null); setDescription(''); setRecordingUri(null); setSeconds(0); }}><Text style={styles.changeMethod}>{t.change}</Text></Pressable></View>
        {mode === 'VOICE' ? <View style={styles.voiceBox}>
          {!recordingUri && !recorderStatus.isRecording && <Pressable accessibilityRole="button" onPress={() => void startRecording()} style={styles.recordButton}><Text style={styles.recordDot}>&#x25CF;</Text><Text style={styles.recordText}>{t.start}</Text></Pressable>}
          {recorderStatus.isRecording && <Pressable accessibilityRole="button" onPress={() => void stopRecording()} style={[styles.recordButton, styles.recording]}><Text style={styles.recordDot}>&#x25A0;</Text><Text style={styles.recordText}>{t.stop}  {timer}</Text></Pressable>}
          {!!recordingUri && <View style={styles.recordingTools}>
            <Text style={styles.muted}>{t.duration}: {timer}</Text>
            <View style={styles.inlineButtons}>
              <Pressable accessibilityRole="button" disabled={!player} onPress={() => player?.play()} style={[styles.secondary, !player && styles.disabled]}><Text style={styles.secondaryText}>{t.play}</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => { setRecordingUri(null); setSeconds(0); }} style={styles.secondary}><Text style={styles.secondaryText}>{t.redo}</Text></Pressable>
            </View>
          </View>}
        </View> : <>
          <Text style={styles.label}>{t.narrative}</Text>
          <TextInput accessibilityLabel={t.narrative} value={description} onChangeText={setDescription} multiline maxLength={10000} textAlignVertical="top" placeholder={t.hint} style={styles.textarea} />
        </>}
        <View style={styles.attachmentRow}>
          {attachment ? <View style={styles.attachmentPill}><Text style={styles.attachmentName} numberOfLines={1}>{attachment.name}</Text><Pressable accessibilityRole="button" accessibilityLabel={t.remove} onPress={() => setAttachment(null)}><Text style={styles.remove}>&#x00D7;</Text></Pressable></View>
            : <Pressable accessibilityRole="button" onPress={() => void chooseAttachment()} style={styles.attachmentButton}><Text style={styles.attachmentPlus}>&#xFF0B;</Text><Text style={styles.attachmentText}>{t.attachment}</Text></Pressable>}
        </View>
        {!!message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
        <Pressable accessibilityRole="button" disabled={busy !== null || (mode === 'VOICE' ? !recordingUri || recorderStatus.isRecording : !description.trim())} onPress={() => void submit()} style={[styles.primary, (busy !== null || (mode === 'VOICE' ? !recordingUri || recorderStatus.isRecording : !description.trim())) && styles.disabled]}>
          {busy === 'submit' ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.primaryText}>{t.submit}</Text>}
        </Pressable>
      </>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 36, backgroundColor: colors.paper },
  backLink: { padding: 10 }, backText: { color: colors.white, fontWeight: '600' },
  hero: { width: '100%', maxWidth: pageWidth, minHeight: 180, alignSelf: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 20, backgroundColor: colors.ink },
  art: { borderRadius: 20, resizeMode: 'cover' }, heroTint: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(23,22,28,0.64)' }, heroContent: { padding: 22, gap: 6 },
  heroTitle: { color: colors.lime, fontSize: 27, lineHeight: 34, fontWeight: '700' }, heroIntro: { color: colors.white, lineHeight: 23 },
  formCard: { width: '100%', maxWidth: pageWidth, alignSelf: 'center', marginTop: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 22, gap: 13 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(14,13,17,0.56)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 560, backgroundColor: colors.white, borderRadius: 22, padding: 24, gap: 14, borderWidth: 1, borderColor: colors.line },
  modalTitle: { color: colors.ink, fontSize: 24, lineHeight: 32, fontWeight: '700', textAlign: 'center' },
  modeCard: { minHeight: 78, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  modeIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: colors.softLime, alignItems: 'center', justifyContent: 'center' }, micIcon: { color: colors.ink, fontSize: 22 }, typeIcon: { color: colors.ink, fontSize: 17, fontWeight: '700' },
  modeCopy: { flex: 1, gap: 4 }, modeTitle: { color: colors.ink, fontSize: 17, fontWeight: '700' }, modeSub: { color: colors.muted, lineHeight: 20, fontSize: 13 }, chevron: { color: colors.muted, fontSize: 27 },
  formHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }, formTitle: { color: colors.ink, fontSize: 22, fontWeight: '700' }, changeMethod: { color: colors.ink, textDecorationLine: 'underline', fontWeight: '600' },
  label: { color: colors.ink, fontWeight: '700', marginTop: 2 }, textarea: { minHeight: 150, padding: 14, borderWidth: 1, borderColor: '#B9B9C2', borderRadius: 12, color: colors.ink, backgroundColor: colors.white, lineHeight: 22 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#B9B9C2', borderRadius: 10, paddingHorizontal: 12, color: colors.ink, backgroundColor: colors.white },
  voiceBox: { minHeight: 160, padding: 18, borderWidth: 1, borderColor: colors.line, borderRadius: 15, backgroundColor: '#FAFAFB', gap: 14, alignItems: 'stretch', justifyContent: 'center' },
  recordButton: { minHeight: 60, alignSelf: 'center', paddingHorizontal: 24, borderRadius: 34, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, flexDirection: 'row', alignItems: 'center', gap: 12 }, recording: { backgroundColor: '#FFF1F1' }, recordDot: { color: colors.error, fontSize: 16 }, recordText: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  recordingTools: { gap: 12 }, inlineButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  aiResult: { gap: 9, backgroundColor: '#F7F9F0', borderWidth: 1, borderColor: '#DCE8BD', borderRadius: 14, padding: 14 }, summaryInput: { minHeight: 86, padding: 12, borderWidth: 1, borderColor: '#B9B9C2', borderRadius: 10, color: colors.ink, backgroundColor: colors.white, lineHeight: 22 }, question: { color: colors.ink, lineHeight: 23, fontWeight: '600', marginTop: 4 }, note: { color: colors.muted, lineHeight: 19, fontSize: 12 },
  locationBox: { gap: 10, paddingTop: 8, borderTopWidth: 1, borderColor: colors.line }, searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, searchInput: { flex: 1 }, searchButton: { minHeight: 46, minWidth: 88, paddingHorizontal: 14, borderRadius: 10, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }, searchText: { color: colors.lime, fontWeight: '700' },
  locationResult: { position: 'relative', padding: 12, paddingRight: 75, borderWidth: 1, borderColor: colors.line, borderRadius: 10, gap: 4 }, locationLabel: { color: colors.ink, fontWeight: '700' }, locationPath: { color: colors.muted, lineHeight: 19, fontSize: 12 }, choose: { color: colors.ink, position: 'absolute', right: 12, top: 16, fontWeight: '700' }, selectedLocation: { backgroundColor: colors.softLime, padding: 11, borderRadius: 9, color: colors.ink, lineHeight: 21, fontWeight: '600' },
  muted: { color: colors.muted, lineHeight: 21, fontSize: 13 }, notice: { color: colors.muted, backgroundColor: '#F0F0F3', padding: 12, borderRadius: 9, lineHeight: 20 },
  attachmentRow: { marginTop: 3 }, attachmentButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 }, attachmentPlus: { color: colors.ink, fontSize: 22 }, attachmentText: { color: colors.ink, fontWeight: '600' }, attachmentPill: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, backgroundColor: '#F0F0F3', borderRadius: 9, maxWidth: '100%' }, attachmentName: { color: colors.ink, flexShrink: 1 }, remove: { color: colors.ink, fontSize: 20, fontWeight: '700', paddingHorizontal: 4 },
  primary: { minHeight: 52, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 10, alignItems: 'center', justifyContent: 'center', padding: 12, marginTop: 4 }, primaryText: { color: colors.ink, fontWeight: '700' },
  secondary: { minHeight: 44, paddingHorizontal: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: 10 }, secondaryText: { color: colors.ink, fontWeight: '600' },
  disabled: { opacity: 0.55 }, error: { color: colors.error, backgroundColor: '#FFF1F1', padding: 12, borderRadius: 9, lineHeight: 20 }, success: { alignItems: 'center', gap: 13, paddingVertical: 18 }, detailBlock: { alignSelf: 'stretch', gap: 3, padding: 11, backgroundColor: '#F7F9F0', borderWidth: 1, borderColor: '#DCE8BD', borderRadius: 9 }, detailLabel: { color: colors.muted, fontSize: 12, fontWeight: '600' }, detailText: { color: colors.ink, lineHeight: 21 }, check: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.softLime, alignItems: 'center', justifyContent: 'center' }, checkText: { color: colors.ink, fontSize: 29, fontWeight: '700' }, reference: { color: colors.ink, fontSize: 24, fontWeight: '700' }, status: { color: colors.muted, textAlign: 'center', lineHeight: 22 }, quietLink: { padding: 10 }, quietText: { color: colors.ink, textDecorationLine: 'underline' },
});
