import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ImageBackground, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import { createAudioPlayer, RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState, type AudioPlayer } from 'expo-audio';
import { FixZupHeader, Language } from '../src/FixZupHeader';
import { bytesToBase64, getProfile, getRuntimeStatus, searchIncidentLocations, submitGrievance, synthesizeSpeech, understandIntake, understandVoiceIntake, type AIIntakeUnderstanding, type ClarificationExchange, type IncidentLocation } from '../src/api/client';
import { colors, pageWidth } from '../src/theme';
import { Platform } from 'react-native';

type EntryMode = 'TEXT' | 'VOICE';
const MAX_CLARIFICATION_TURNS = 5;
type AttachmentFile = { name: string; size: number; type: string; arrayBuffer(): Promise<ArrayBuffer> };
type PickedAttachment = { file: AttachmentFile; name: string; type: 'image/jpeg'|'image/png'|'application/pdf' };
const copy = {
  en: {
    title: 'Tell us what happened', intro: 'Use your own words. You do not need to choose a category or department.', speak: 'Speak', speakSub: 'Record your grievance in English or Telugu', type: 'Type', typeSub: 'Write it in your own words', chooseTitle: 'How would you like to share it?', change: 'Change method', back: 'Home', narrative: 'What happened?', hint: 'Describe the issue and the place if you know it. Do not include passwords or identity numbers.', start: 'Start recording', stop: 'Stop recording', play: 'Play recording', listen: 'Listen to summary', speechLoading: 'Preparing audio…', speechError: 'Audio assistance is unavailable right now.', pause: 'Pause', redo: 'Record again', transcribe: 'Continue with this recording', recording: 'Recording', duration: 'Duration', micDenied: 'Microphone permission was denied. You can allow it in device settings or type your grievance.', micUnavailable: 'Recording could not start on this device.', voiceUnavailable: 'Voice transcription is unavailable until approved AI processing is enabled.', consent: 'I agree to send this grievance text or recording to our configured AI service to help understand, route and plan the case. My original grievance is still registered as written.', consentRequired: 'Agree to external AI processing before using AI assistance.', understand: 'Understand with AI', understanding: 'Understanding…', aiPending: 'AI assistance is not enabled. You can still submit your description and confirm the incident location later.', aiError: 'AI assistance is unavailable. Your own description remains yours to submit.', summary: 'Suggested summary — review and edit', question: 'A detail would help', answer: 'Your answer (optional)', location: 'Where did this happen? (optional)', locationHint: 'Search for a place, village or local body', search: 'Search', searchResult: 'Choose the incident location', selected: 'Confirmed incident location', locationLater: 'If the place is unclear, submit now and confirm it later. We will not assume it happened at your home.', attachment: 'Add photo or document (optional)', attachmentAdded: 'Attachment added', submit: 'Submit grievance', sending: 'Submitting…', required: 'Describe what happened before submitting.', success: 'Grievance registered', reference: 'Your reference number', route: 'Routing status', pendingLocation: 'Waiting for incident location confirmation', pendingRouting: 'Waiting for case routing', assigned: 'Assigned', humanReview: 'Needs staff review', myGrievances: 'My grievances', home: 'Home', failed: 'We could not submit the grievance. Please try again.', attachmentFailed: 'The grievance was registered, but the attachment could not be saved. You can retry from your device.', attachError: 'Use a PDF, PNG or JPEG file up to 10 MB.', tryAgain: 'Try again', remove: 'Remove attachment', anonymous: 'AI suggestions are recommendations. You can edit or ignore them. Your grievance is submitted only when you choose Submit.', searchFailed: 'We could not search for that place. Try another name.', choose: 'Choose', optional: 'Optional', submitType: 'Type grievance', useVoice: 'Speak grievance', transcript: 'Review transcription', language: 'Language', pleaseWait: 'Please wait', createAgain: 'Start another grievance' },
  te: {
    title: 'ఏం జరిగిందో మాకు చెప్పండి', intro: 'మీ మాటల్లో వివరించండి. వర్గం లేదా శాఖను ఎంచుకోవాల్సిన అవసరం లేదు.', speak: 'మాట్లాడండి', speakSub: 'తెలుగు లేదా ఆంగ్లంలో ఫిర్యాదును రికార్డ్ చేయండి', type: 'టైప్ చేయండి', typeSub: 'మీ మాటల్లో రాయండి', chooseTitle: 'మీరు ఎలా తెలియజేయాలనుకుంటున్నారు?', change: 'విధానాన్ని మార్చండి', back: 'ప్రధాన పేజీ', narrative: 'ఏం జరిగింది?', hint: 'సమస్యను, తెలిసినట్లయితే అది జరిగిన ప్రదేశాన్ని వివరించండి. పాస్‌వర్డ్‌లు లేదా గుర్తింపు సంఖ్యలు ఇవ్వవద్దు.', start: 'రికార్డింగ్ ప్రారంభించండి', stop: 'రికార్డింగ్ ఆపండి', play: 'రికార్డింగ్ వినండి', listen: 'సారాంశాన్ని వినండి', speechLoading: 'ఆడియో సిద్ధమవుతోంది…', speechError: 'ప్రస్తుతం ఆడియో సహాయం అందుబాటులో లేదు.', pause: 'ఆపండి', redo: 'మళ్లీ రికార్డ్ చేయండి', transcribe: 'ఈ రికార్డింగ్‌తో కొనసాగండి', recording: 'రికార్డ్ అవుతోంది', duration: 'సమయం', micDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. పరికర సెట్టింగ్‌లలో అనుమతించండి లేదా ఫిర్యాదును టైప్ చేయండి.', micUnavailable: 'ఈ పరికరంలో రికార్డింగ్ ప్రారంభించలేకపోయాం.', voiceUnavailable: 'ఆమోదించిన AI ప్రాసెసింగ్ ప్రారంభించే వరకు వాయిస్ లిప్యంతరీకరణ అందుబాటులో ఉండదు.', consent: 'ఫిర్యాదును అర్థం చేసుకోవడం, దారి చూపడం, కార్యాచరణ ప్రణాళిక రూపొందించడంలో సహాయపడటానికి ఈ ఫిర్యాదు వచనం లేదా రికార్డింగ్‌ను కాన్ఫిగర్ చేసిన AI సేవకు పంపేందుకు నేను అంగీకరిస్తున్నాను. నా అసలు ఫిర్యాదు నేను సమర్పించినట్లుగానే నమోదు అవుతుంది.', consentRequired: 'AI సహాయం కోసం వచనాన్ని పంపేందుకు అంగీకరించండి.', understand: 'AIతో అర్థం చేసుకోండి', understanding: 'అర్థం చేసుకుంటోంది…', aiPending: 'AI సహాయం ప్రారంభించలేదు. మీరు వివరాన్ని సమర్పించి, జరిగిన ప్రదేశాన్ని తర్వాత నిర్ధారించవచ్చు.', aiError: 'AI సహాయం అందుబాటులో లేదు. మీ వివరణను మీరు సమర్పించవచ్చు.', summary: 'సూచించిన సారాంశం — పరిశీలించి సవరించండి', question: 'ఈ వివరాన్ని చెప్పండి', answer: 'మీ సమాధానం (ఐచ్ఛికం)', location: 'ఇది ఎక్కడ జరిగింది? (ఐచ్ఛికం)', locationHint: 'ప్రదేశం, గ్రామం లేదా స్థానిక సంస్థను వెతకండి', search: 'వెతకండి', searchResult: 'సమస్య జరిగిన ప్రదేశాన్ని ఎంచుకోండి', selected: 'నిర్ధారించిన ఘటన ప్రదేశం', locationLater: 'ప్రదేశం స్పష్టంగా లేకపోతే ఇప్పుడే సమర్పించి తర్వాత నిర్ధారించండి. ఇది మీ ఇంటి వద్ద జరిగిందని మేము ఊహించము.', attachment: 'ఫోటో లేదా పత్రం జోడించండి (ఐచ్ఛికం)', attachmentAdded: 'ఫైల్ జోడించబడింది', submit: 'ఫిర్యాదు సమర్పించండి', sending: 'సమర్పిస్తోంది…', required: 'సమర్పించే ముందు ఏం జరిగిందో వివరించండి.', success: 'ఫిర్యాదు నమోదు అయింది', reference: 'మీ సూచిక సంఖ్య', route: 'దారి చూపే స్థితి', pendingLocation: 'ఘటన ప్రదేశ నిర్ధారణ కోసం వేచి ఉంది', pendingRouting: 'కేసు దారి చూపు కోసం వేచి ఉంది', assigned: 'కేటాయించబడింది', humanReview: 'సిబ్బంది పరిశీలన అవసరం', myGrievances: 'నా ఫిర్యాదులు', home: 'ప్రధాన పేజీ', failed: 'ఫిర్యాదును సమర్పించలేకపోయాం. మళ్లీ ప్రయత్నించండి.', attachmentFailed: 'ఫిర్యాదు నమోదు అయింది, కానీ జోడింపును భద్రపరచలేకపోయాం. పరికరం నుంచి మళ్లీ ప్రయత్నించండి.', attachError: '10 MB లోపు PDF, PNG లేదా JPEG ఫైల్ ఎంచుకోండి.', tryAgain: 'మళ్లీ ప్రయత్నించండి', remove: 'జోడింపును తొలగించండి', anonymous: 'AI సూచనలు సిఫార్సులు మాత్రమే. వాటిని సవరించవచ్చు లేదా పట్టించుకోకపోవచ్చు. మీరు సమర్పించు ఎంచుకున్నప్పుడు మాత్రమే ఫిర్యాదు నమోదు అవుతుంది.', searchFailed: 'ఆ ప్రదేశాన్ని వెతకలేకపోయాం. మరో పేరు ప్రయత్నించండి.', choose: 'ఎంచుకోండి', optional: 'ఐచ్ఛికం', submitType: 'ఫిర్యాదును టైప్ చేయండి', useVoice: 'ఫిర్యాదును మాట్లాడండి', transcript: 'లిప్యంతరీకరణను పరిశీలించండి', language: 'భాష', pleaseWait: 'దయచేసి వేచి ఉండండి', createAgain: 'మరో ఫిర్యాదు నమోదు చేయండి' },
} as const;

const intakeLabels = {
  en: { subject: 'Suggested title — review and edit', subjectHint: 'Title', continue: 'Answer and continue', answerRequired: 'Enter an answer to continue', question: 'Clarification question', answer: 'Citizen answer', limit: 'You can continue with your description or submit it for staff review.', submissionLimit: 'The description and answers are too long to submit together. Shorten the description before submitting.' },
  te: { subject: 'సూచించిన శీర్షిక — పరిశీలించి సవరించండి', subjectHint: 'శీర్షిక', continue: 'సమాధానంతో కొనసాగించండి', answerRequired: 'కొనసాగించడానికి సమాధానం ఇవ్వండి', question: 'స్పష్టీకరణ ప్రశ్న', answer: 'పౌరుడి సమాధానం', limit: 'మీ వివరణతో కొనసాగవచ్చు లేదా సిబ్బంది సమీక్ష కోసం సమర్పించవచ్చు.', submissionLimit: 'వివరణ మరియు సమాధానాలు కలిపి చాలా పొడవుగా ఉన్నాయి. సమర్పించే ముందు వివరణను కుదించండి.' },
} satisfies Record<Language, { subject: string; subjectHint: string; continue: string; answerRequired: string; question: string; answer: string; limit: string; submissionLimit: string }>;

function newKey() {
  return typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
}

export default function NewGrievanceScreen() {
  const router = useRouter();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderStatus = useAudioRecorderState(recorder, 250);
  const [player, setPlayer] = useState<AudioPlayer | null>(null);
  const speechUrl = useRef<string | null>(null);
  const speechFile = useRef<File | null>(null);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getProfile>> | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [contentAIReady, setContentAIReady] = useState(false);
  const [mode, setMode] = useState<EntryMode | null>(null);
  const [description, setDescription] = useState('');
  const [clarificationAnswer, setClarificationAnswer] = useState('');
  const [clarificationHistory, setClarificationHistory] = useState<ClarificationExchange[]>([]);
  const [subject, setSubject] = useState('');
  const [summary, setSummary] = useState('');
  const [aiResult, setAIResult] = useState<AIIntakeUnderstanding | null>(null);
  const [aiConsent, setAIConsent] = useState(false);
  const [busy, setBusy] = useState<'understanding'|'submit'|'location'|'attach'|'speech'|null>(null);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [recordingFormat, setRecordingFormat] = useState<'webm'|'m4a'>('m4a');
  const [seconds, setSeconds] = useState(0);
  const [locationQuery, setLocationQuery] = useState('');
  const [locations, setLocations] = useState<IncidentLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<IncidentLocation | null>(null);
  const [locationMessage, setLocationMessage] = useState('');
  const [attachment, setAttachment] = useState<PickedAttachment | null>(null);
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');
  const [routingState, setRoutingState] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(newKey());
  const t = copy[language];
  const flow = intakeLabels[language];
  const transcript = aiResult?.transcript ?? '';
  const typedInput = mode === 'TEXT';
  const canSendAI = contentAIReady && aiConsent;
  const recordingTime = Math.max(0, Math.round(recorderStatus.durationMillis / 1000 || seconds));

  useEffect(() => {
    let active = true;
    void getProfile().then((value) => { if (active) { setProfile(value); setLanguage(value.preferred_language); } }).catch(() => undefined);
    void getRuntimeStatus().then((value) => { if (active) setContentAIReady(value.content_ai === 'ready'); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const audioPlayer = createAudioPlayer(null);
    setPlayer(audioPlayer);
    return () => {
      audioPlayer.remove();
      if (speechUrl.current) URL.revokeObjectURL(speechUrl.current);
      speechFile.current?.delete();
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

  async function understandText() {
    const text = description.trim();
    if (!text.trim()) { setMessage(t.required); return; }
    if (!canSendAI) { setMessage(contentAIReady ? t.consentRequired : t.aiPending); return; }
    const currentQuestion = aiResult?.clarification_question;
    if (currentQuestion && clarificationHistory.length >= MAX_CLARIFICATION_TURNS) { setMessage(flow.limit); return; }
    if (currentQuestion && !clarificationAnswer.trim()) { setMessage(flow.answerRequired); return; }
    const history = currentQuestion
      ? [...clarificationHistory, { question: currentQuestion, answer: clarificationAnswer.trim() }]
      : clarificationHistory;
    setBusy('understanding'); setMessage('');
    try {
      const result = await understandIntake(text, language, aiConsent, history);
      setClarificationHistory(history);
      setAIResult(result); setSubject(result.subject); setSummary(result.summary); setDescription(result.transcript);
      setClarificationAnswer('');
      if (result.location_matches.length) setLocations(result.location_matches);
      setLocationQuery(result.location_query ?? '');
    } catch (error) { setMessage(error instanceof Error && error.message === 'rate_limit' ? t.tryAgain : t.aiError); }
    finally { setBusy(null); }
  }

  async function understandVoice() {
    if (!recordingUri || !canSendAI) { setMessage(contentAIReady ? t.consentRequired : t.voiceUnavailable); return; }
    setBusy('understanding'); setMessage('');
    try {
      const buffer = Platform.OS === 'web'
        ? await (await fetch(recordingUri)).arrayBuffer()
        : await new File(recordingUri).arrayBuffer();
      if (buffer.byteLength > 10_000_000) throw new Error('audio_too_large');
      const result = await understandVoiceIntake({ audio_base64: bytesToBase64(buffer), audio_format: recordingFormat,
        language, external_ai_consent: aiConsent });
      setClarificationHistory([]); setClarificationAnswer('');
      setAIResult(result); setDescription(result.transcript); setSubject(result.subject); setSummary(result.summary);
      setLocationQuery(result.location_query ?? '');
      if (result.location_matches.length) setLocations(result.location_matches);
      setMode('VOICE');
    } catch (error) { setMessage(error instanceof Error && error.message === 'audio_too_large' ? t.attachError : t.aiError); }
    finally { setBusy(null); }
  }

  async function playSummary() {
    if (!aiConsent || !contentAIReady || !summary.trim() || !player) return;
    setBusy('speech'); setMessage('');
    try {
      const audio = await synthesizeSpeech(summary.trim(), language, aiConsent);
      if (audio.byteLength === 0 || audio.byteLength > 8_000_000) throw new Error('speech_size');
      if (Platform.OS === 'web') {
        if (speechUrl.current) URL.revokeObjectURL(speechUrl.current);
        speechUrl.current = URL.createObjectURL(new Blob([audio], { type: 'audio/mpeg' }));
        player.replace(speechUrl.current);
      } else {
        speechFile.current?.delete();
        const file = new File(Paths.cache, `fixzup-summary-${Date.now()}.mp3`);
        file.create({ overwrite: true });
        await file.write(audio);
        speechFile.current = file;
        player.replace(file.uri);
      }
      player.play();
    } catch {
      setMessage(t.speechError);
    } finally { setBusy(null); }
  }

  async function searchLocations() {
    if (locationQuery.trim().length < 2) return;
    setBusy('location'); setLocationMessage('');
    try { setLocations(await searchIncidentLocations(locationQuery.trim(), language)); }
    catch { setLocationMessage(t.searchFailed); }
    finally { setBusy(null); }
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
    const exchanges = [...clarificationHistory];
    if (aiResult?.clarification_question && clarificationAnswer.trim()) {
      exchanges.push({ question: aiResult.clarification_question, answer: clarificationAnswer.trim() });
    }
    const narrative = [description.trim(), ...exchanges.map(({ question, answer }) =>
      `${flow.question}: ${question}\n${flow.answer}: ${answer}`)].join('\n\n');
    if (!narrative.trim()) { setMessage(t.required); return; }
    if (narrative.length > 10_000) { setMessage(flow.submissionLimit); return; }
    setBusy('submit'); setMessage('');
    try {
      const attachmentPayload = attachment ? { file_name: attachment.name, content_type: attachment.type,
        content_base64: bytesToBase64(await attachment.file.arrayBuffer()) } : undefined;
      const result = await submitGrievance({ idempotency_key: idempotencyKey,
        title: subject.trim() || null, description: narrative, language,
        incident_area_id: selectedLocation?.area_id ?? null,
        location_source: selectedLocation ? 'CITIZEN_SELECTED' : 'UNRESOLVED',
        input_mode: mode === 'VOICE' ? 'VOICE' : 'TEXT', ai_draft_id: aiResult?.draft_id ?? null,
        confirmed_summary: aiResult ? summary.trim() || null : null,
        external_ai_consent: aiConsent, source_channel: Platform.OS === 'web' ? 'WEB' : 'MOBILE',
        attachment: attachmentPayload });
      setReference(result.ticket_number); setRoutingState(result.routing_state); setIdempotencyKey(newKey());
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      setMessage(code === 'attachment_invalid' ? t.attachError : code === 'submission_conflict' ? t.tryAgain : t.failed);
    } finally { setBusy(null); }
  }

  function statusLabel() {
    if (routingState === 'PENDING_LOCATION') return t.pendingLocation;
    if (routingState === 'ASSIGNED') return t.assigned;
    if (routingState === 'REVIEW_REQUIRED') return t.humanReview;
    return t.pendingRouting;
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
        <View style={styles.check}><Text style={styles.checkText}>✓</Text></View>
        <Text accessibilityRole="header" style={styles.modalTitle}>{t.success}</Text>
        <Text style={styles.muted}>{t.reference}</Text><Text style={styles.reference}>{reference}</Text>
        <Text style={styles.status}>{t.route}: {statusLabel()}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/my-grievances')} style={styles.primary}><Text style={styles.primaryText}>{t.myGrievances}</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/citizen')} style={styles.secondary}><Text style={styles.secondaryText}>{t.home}</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => { setMode(null); setReference(''); setDescription(''); setAIResult(null); setSubject(''); setSummary(''); setAttachment(null); setSelectedLocation(null); setLocations([]); setClarificationAnswer(''); setClarificationHistory([]); }} style={styles.quietLink}><Text style={styles.quietText}>{t.createAgain}</Text></Pressable>
      </View> : <>
        <View style={styles.formHead}><Text accessibilityRole="header" style={styles.formTitle}>{mode === 'VOICE' ? t.speak : t.type}</Text>
          <Pressable accessibilityRole="button" onPress={() => { setMode(null); setAIResult(null); setDescription(''); setRecordingUri(null); setClarificationHistory([]); setClarificationAnswer(''); setSubject(''); setSummary(''); }}><Text style={styles.changeMethod}>{t.change}</Text></Pressable></View>
        {mode === 'VOICE' ? <View style={styles.voiceBox}>
          {!contentAIReady && <Text style={styles.notice}>{t.voiceUnavailable}</Text>}
          {!recordingUri && <>
            {!recorderStatus.isRecording ? <Pressable accessibilityRole="button" onPress={() => void startRecording()} style={styles.recordButton}><Text style={styles.recordDot}>●</Text><Text style={styles.recordText}>{t.start}</Text></Pressable>
              : <Pressable accessibilityRole="button" onPress={() => void stopRecording()} style={[styles.recordButton, styles.recording]}><Text style={styles.recordDot}>■</Text><Text style={styles.recordText}>{t.stop}  {timer}</Text></Pressable>}
          </>}
          {!!recordingUri && <View style={styles.recordingTools}>
            <Text style={styles.muted}>{t.duration}: {timer}</Text>
            <View style={styles.inlineButtons}><Pressable accessibilityRole="button" disabled={!player} onPress={() => player?.play()} style={[styles.secondary, !player && styles.disabled]}><Text style={styles.secondaryText}>{t.play}</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => { setRecordingUri(null); setAIResult(null); setDescription(''); setSeconds(0); }} style={styles.secondary}><Text style={styles.secondaryText}>{t.redo}</Text></Pressable></View>
            {contentAIReady && <Pressable accessibilityRole="button" disabled={busy !== null || !aiConsent} onPress={() => void understandVoice()} style={[styles.primary, (!aiConsent || busy !== null) && styles.disabled]}>
              {busy === 'understanding' ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.primaryText}>{t.transcribe}</Text>}</Pressable>}
          </View>}
        </View> : <>
          <Text style={styles.label}>{t.narrative}</Text>
          <TextInput accessibilityLabel={t.narrative} value={description} onChangeText={(value) => { setDescription(value); setAIResult(null); setClarificationHistory([]); setClarificationAnswer(''); setSubject(''); setSummary(''); }} multiline maxLength={10000} textAlignVertical="top" placeholder={t.hint} style={styles.textarea} />
          {contentAIReady ? <View style={styles.aiBox}>
            <Pressable accessibilityRole="checkbox" accessibilityLabel={t.consent} accessibilityState={{ checked: aiConsent }} onPress={() => setAIConsent(!aiConsent)} style={styles.consentRow}><View style={[styles.checkbox, aiConsent && styles.checkboxChecked]}>{aiConsent && <Text style={styles.checkboxTick}>✓</Text>}</View><Text style={styles.consentText}>{t.consent}</Text></Pressable>
            {!aiResult && <Pressable accessibilityRole="button" disabled={busy !== null || !aiConsent || !description.trim()} onPress={() => void understandText()} style={[styles.secondary, (!aiConsent || busy !== null) && styles.disabled]}>
              {busy === 'understanding' ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.secondaryText}>{t.understand}</Text>}</Pressable>}
          </View> : <Text style={styles.notice}>{t.aiPending}</Text>}
        </>}
        {contentAIReady && mode === 'VOICE' && <View style={styles.aiBox}>
          <Pressable accessibilityRole="checkbox" accessibilityLabel={t.consent} accessibilityState={{ checked: aiConsent }} onPress={() => setAIConsent(!aiConsent)} style={styles.consentRow}><View style={[styles.checkbox, aiConsent && styles.checkboxChecked]}>{aiConsent && <Text style={styles.checkboxTick}>✓</Text>}</View><Text style={styles.consentText}>{t.consent}</Text></Pressable>
        </View>}

        {!!description && mode === 'VOICE' && <><Text style={styles.label}>{t.transcript}</Text><TextInput accessibilityLabel={t.transcript} value={description} onChangeText={(value) => { setDescription(value); setAIResult(null); setClarificationHistory([]); setClarificationAnswer(''); setSubject(''); setSummary(''); }} multiline maxLength={10000} textAlignVertical="top" style={styles.textarea} /></>}
        {aiResult && <View style={styles.aiResult}>
          <Text style={styles.label}>{flow.subject}</Text><TextInput accessibilityLabel={flow.subjectHint} value={subject} onChangeText={setSubject} maxLength={200} style={styles.input} />
          <Text style={styles.label}>{t.summary}</Text><TextInput accessibilityLabel={t.summary} value={summary} onChangeText={setSummary} multiline maxLength={2000} textAlignVertical="top" style={styles.summaryInput} />
          <Pressable accessibilityRole="button" accessibilityLabel={t.listen} disabled={busy !== null || !aiConsent || !summary.trim()} onPress={() => void playSummary()} style={[styles.secondary, (busy !== null || !aiConsent || !summary.trim()) && styles.disabled]}>
            {busy === 'speech' ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.secondaryText}>{t.listen}</Text>}
          </Pressable>
          {!!aiResult.clarification_question && <><Text accessibilityRole="header" style={styles.question}>{aiResult.clarification_question}</Text>
            {clarificationHistory.length >= MAX_CLARIFICATION_TURNS ? <Text style={styles.note}>{flow.limit}</Text> : <>
              <TextInput accessibilityLabel={t.answer} value={clarificationAnswer} onChangeText={setClarificationAnswer} maxLength={1000} placeholder={t.answer} style={styles.input} />
              <Pressable accessibilityRole="button" disabled={busy !== null || !aiConsent || !clarificationAnswer.trim()} onPress={() => void understandText()} style={[styles.secondary, (busy !== null || !aiConsent || !clarificationAnswer.trim()) && styles.disabled]}>
                {busy === 'understanding' ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.secondaryText}>{flow.continue}</Text>}</Pressable>
            </>}</>}
          <Text style={styles.note}>{t.anonymous}</Text>
        </View>}

        <View style={styles.locationBox}>
          <Text style={styles.label}>{t.location}</Text>
          {!!selectedLocation && <Text style={styles.selectedLocation}>{t.selected}: {selectedLocation.parent_path}</Text>}
          {!selectedLocation && <>
            <View style={styles.searchRow}><TextInput accessibilityLabel={t.location} value={locationQuery} onChangeText={setLocationQuery} maxLength={160} placeholder={t.locationHint} style={[styles.input, styles.searchInput]} />
              <Pressable accessibilityRole="button" disabled={busy === 'location' || locationQuery.trim().length < 2} onPress={() => void searchLocations()} style={styles.searchButton}>{busy === 'location' ? <ActivityIndicator color={colors.ink} /> : <Text style={styles.searchText}>{t.search}</Text>}</Pressable></View>
            {!!locations.length && <Text style={styles.muted}>{t.searchResult}</Text>}
            {locations.slice(0, 6).map((item) => <Pressable key={item.area_id} accessibilityRole="button" onPress={() => { setSelectedLocation(item); setLocationMessage(''); }} style={styles.locationResult}>
              <Text style={styles.locationLabel}>{item.label}</Text><Text style={styles.locationPath}>{item.parent_path}</Text><Text style={styles.choose}>{t.choose}</Text>
            </Pressable>)}
            {!!locationMessage && <Text accessibilityRole="alert" style={styles.error}>{locationMessage}</Text>}
            <Text style={styles.muted}>{t.locationLater}</Text>
          </>}
        </View>

        <View style={styles.attachmentRow}>
          {attachment ? <View style={styles.attachmentPill}><Text style={styles.attachmentName} numberOfLines={1}>{attachment.name}</Text><Pressable accessibilityRole="button" accessibilityLabel={t.remove} onPress={() => setAttachment(null)}><Text style={styles.remove}>×</Text></Pressable></View>
            : <Pressable accessibilityRole="button" onPress={() => void chooseAttachment()} style={styles.attachmentButton}><Text style={styles.attachmentPlus}>＋</Text><Text style={styles.attachmentText}>{t.attachment}</Text></Pressable>}
        </View>
        {!!message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
        <Pressable accessibilityRole="button" disabled={busy !== null || !description.trim()} onPress={() => void submit()} style={[styles.primary, (!description.trim() || busy !== null) && styles.disabled]}>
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
  aiBox: { backgroundColor: '#F7F9F0', borderWidth: 1, borderColor: '#DCE8BD', borderRadius: 13, padding: 14, gap: 12 },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 }, checkbox: { width: 22, height: 22, borderWidth: 1, borderColor: '#8B8A93', borderRadius: 5, alignItems: 'center', justifyContent: 'center', marginTop: 2 }, checkboxChecked: { backgroundColor: colors.lime, borderColor: colors.ink }, checkboxTick: { color: colors.ink, fontWeight: '900' }, consentText: { color: colors.ink, flex: 1, lineHeight: 20, fontSize: 13 },
  aiResult: { gap: 9, backgroundColor: '#F7F9F0', borderWidth: 1, borderColor: '#DCE8BD', borderRadius: 14, padding: 14 }, summaryInput: { minHeight: 86, padding: 12, borderWidth: 1, borderColor: '#B9B9C2', borderRadius: 10, color: colors.ink, backgroundColor: colors.white, lineHeight: 22 }, question: { color: colors.ink, lineHeight: 23, fontWeight: '600', marginTop: 4 }, note: { color: colors.muted, lineHeight: 19, fontSize: 12 },
  locationBox: { gap: 10, paddingTop: 8, borderTopWidth: 1, borderColor: colors.line }, searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, searchInput: { flex: 1 }, searchButton: { minHeight: 46, minWidth: 88, paddingHorizontal: 14, borderRadius: 10, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }, searchText: { color: colors.lime, fontWeight: '700' },
  locationResult: { position: 'relative', padding: 12, paddingRight: 75, borderWidth: 1, borderColor: colors.line, borderRadius: 10, gap: 4 }, locationLabel: { color: colors.ink, fontWeight: '700' }, locationPath: { color: colors.muted, lineHeight: 19, fontSize: 12 }, choose: { color: colors.ink, position: 'absolute', right: 12, top: 16, fontWeight: '700' }, selectedLocation: { backgroundColor: colors.softLime, padding: 11, borderRadius: 9, color: colors.ink, lineHeight: 21, fontWeight: '600' },
  muted: { color: colors.muted, lineHeight: 21, fontSize: 13 }, notice: { color: colors.muted, backgroundColor: '#F0F0F3', padding: 12, borderRadius: 9, lineHeight: 20 },
  attachmentRow: { marginTop: 3 }, attachmentButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 }, attachmentPlus: { color: colors.ink, fontSize: 22 }, attachmentText: { color: colors.ink, fontWeight: '600' }, attachmentPill: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, backgroundColor: '#F0F0F3', borderRadius: 9, maxWidth: '100%' }, attachmentName: { color: colors.ink, flexShrink: 1 }, remove: { color: colors.ink, fontSize: 20, fontWeight: '700', paddingHorizontal: 4 },
  primary: { minHeight: 52, backgroundColor: colors.lime, borderWidth: 1, borderColor: colors.ink, borderRadius: 10, alignItems: 'center', justifyContent: 'center', padding: 12, marginTop: 4 }, primaryText: { color: colors.ink, fontWeight: '700' },
  secondary: { minHeight: 44, paddingHorizontal: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: 10 }, secondaryText: { color: colors.ink, fontWeight: '600' },
  disabled: { opacity: 0.55 }, error: { color: colors.error, backgroundColor: '#FFF1F1', padding: 12, borderRadius: 9, lineHeight: 20 }, success: { alignItems: 'center', gap: 13, paddingVertical: 18 }, check: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.softLime, alignItems: 'center', justifyContent: 'center' }, checkText: { color: colors.ink, fontSize: 29, fontWeight: '700' }, reference: { color: colors.ink, fontSize: 24, fontWeight: '700' }, status: { color: colors.muted, textAlign: 'center', lineHeight: 22 }, quietLink: { padding: 10 }, quietText: { color: colors.ink, textDecorationLine: 'underline' },
});
