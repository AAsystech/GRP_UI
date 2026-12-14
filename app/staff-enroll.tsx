import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { beginStaffVerification, finishStaffVerification } from '../src/api/client';

type Language = 'en' | 'te';
const copy = {
  en: { title: 'Verify your staff account', description: 'Enter the mobile number or official email provided by your administrator. Each contact must be verified separately.', contact: 'Mobile number or official email', code: 'Verification code', send: 'Send code', verify: 'Verify contact', sent: 'If a staff account is awaiting verification for this contact, a code has been sent.', other: 'Contact verified. Enter your other provisioned contact and request its code to activate sign-in.', ready: 'Both contacts are verified. Your staff account is ready. Sign in with a new OTP.', failed: 'We could not complete verification. Check the contact and code, then try again.', signIn: 'Go to sign in', back: 'Back' },
  te: { title: 'సిబ్బంది ఖాతాను ధృవీకరించండి', description: 'నిర్వాహకుడు ఇచ్చిన మొబైల్ నంబర్ లేదా అధికారిక ఈమెయిల్ నమోదు చేయండి. ప్రతి సంప్రదింపు వివరాన్ని వేర్వేరుగా ధృవీకరించాలి.', contact: 'మొబైల్ నంబర్ లేదా అధికారిక ఈమెయిల్', code: 'ధృవీకరణ కోడ్', send: 'కోడ్ పంపండి', verify: 'సంప్రదింపును ధృవీకరించండి', sent: 'ఈ వివరాలకు పెండింగ్ సిబ్బంది ఖాతా ఉంటే కోడ్ పంపబడింది.', other: 'ఈ సంప్రదింపు ధృవీకరించబడింది. సైన్ ఇన్ ప్రారంభించడానికి రెండవ వివరాన్ని నమోదు చేసి దాని కోడ్‌ను ధృవీకరించండి.', ready: 'రెండు వివరాలు ధృవీకరించబడ్డాయి. కొత్త OTPతో సైన్ ఇన్ చేయండి.', failed: 'ధృవీకరణ పూర్తి కాలేదు. వివరాలు, కోడ్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.', signIn: 'సైన్ ఇన్‌కు వెళ్లండి', back: 'వెనక్కి' },
} as const;

export default function StaffEnrollScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [contact, setContact] = useState('');
  const [challenge, setChallenge] = useState('');
  const [otp, setOtp] = useState('');
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState<'sent' | 'other' | 'ready' | 'failed' | ''>('');
  const t = copy[language];
  async function submit() {
    if (!contact.trim()) { setMessage('failed'); return; }
    setWorking(true); setMessage('');
    try {
      if (!challenge) {
        const result = await beginStaffVerification(contact.trim());
        setChallenge(result.challenge_id); setMessage('sent');
      } else {
        const result = await finishStaffVerification(challenge, contact.trim(), otp);
        setChallenge(''); setOtp('');
        if (result.account_ready) setMessage('ready');
        else { setContact(''); setMessage('other'); }
      }
    } catch { setChallenge(''); setOtp(''); setMessage('failed'); }
    finally { setWorking(false); }
  }
  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.header}><Text style={styles.brand}>fix<Text style={styles.accent}>z</Text>up.</Text><View style={styles.languages}>{(['en','te'] as const).map((item) => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: language===item }} onPress={() => setLanguage(item)} style={[styles.language, language===item && styles.selected]}><Text>{item==='en'?'English':'తెలుగు'}</Text></Pressable>)}</View></View>
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>{t.title}</Text><Text style={styles.copy}>{t.description}</Text>
      {!challenge && message !== 'ready' && <View style={styles.field}><Text style={styles.label}>{t.contact}</Text><TextInput accessibilityLabel={t.contact} autoCapitalize="none" value={contact} onChangeText={setContact} style={styles.input}/></View>}
      {!!challenge && <View style={styles.field}><Text style={styles.label}>{t.code}</Text><TextInput accessibilityLabel={t.code} value={otp} onChangeText={setOtp} secureTextEntry keyboardType="number-pad" maxLength={9} style={styles.input}/></View>}
      {!!message && <Text accessibilityRole="alert" style={message==='ready'?styles.success:styles.notice}>{t[message]}</Text>}
      {message !== 'ready' && <Pressable disabled={working} accessibilityRole="button" onPress={() => void submit()} style={[styles.primary,working&&styles.disabled]}>{working?<ActivityIndicator color="#17161C"/>:<Text style={styles.primaryText}>{challenge?t.verify:t.send}</Text>}</Pressable>}
      {message==='ready' && <Pressable accessibilityRole="button" onPress={() => router.replace('/signin')} style={styles.primary}><Text style={styles.primaryText}>{t.signIn}</Text></Pressable>}
      <Pressable accessibilityRole="button" onPress={() => router.replace('/signin')} style={styles.back}><Text style={styles.backText}>{t.back}</Text></Pressable>
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page:{flexGrow:1,backgroundColor:'#f5f5f7',padding:18,paddingBottom:36},header:{width:'100%',maxWidth:640,alignSelf:'center',marginBottom:24,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{color:'#17161C',fontSize:31,fontWeight:'900',letterSpacing:-2},accent:{color:'#87b322'},languages:{flexDirection:'row',borderWidth:1,borderColor:'#dedee2',borderRadius:10,overflow:'hidden'},language:{paddingHorizontal:12,paddingVertical:9},selected:{backgroundColor:'#C5FF43'},card:{width:'100%',maxWidth:560,alignSelf:'center',backgroundColor:'#fff',padding:24,borderWidth:1,borderColor:'#dedee2',borderRadius:20,gap:16},title:{color:'#17161C',fontSize:28,fontWeight:'700'},copy:{color:'#62616b',lineHeight:24},field:{gap:6},label:{color:'#17161C',fontWeight:'600'},input:{minHeight:48,borderWidth:1,borderColor:'#b9b9c2',borderRadius:10,padding:11,color:'#17161C'},notice:{color:'#664b16',lineHeight:23,backgroundColor:'#fff5dd',padding:12,borderRadius:9},success:{color:'#215622',lineHeight:23,backgroundColor:'#eff9e8',padding:12,borderRadius:9},primary:{minHeight:52,backgroundColor:'#C5FF43',borderColor:'#17161C',borderWidth:1,alignItems:'center',justifyContent:'center',borderRadius:10},primaryText:{color:'#17161C',fontWeight:'700'},disabled:{opacity:.55},back:{minHeight:44,justifyContent:'center',alignItems:'center'},backText:{color:'#17161C',textDecorationLine:'underline'},
});
