import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GeographyPicker, type GeographySelection } from '../src/GeographyPicker';
import { getAdminStaffOptions, getStaffDashboard, provisionStaff, type AdminStaffOptions } from '../src/api/client';

type AppRole = 'OFFICER' | 'SUPERVISOR';
type Language = 'en' | 'te';
const copy = {
  en: { title: 'Add staff account', subtitle: 'Set the staff role, government designation, department and jurisdiction. Sign-in remains disabled until mobile and official email are verified separately.', first: 'First name', last: 'Last name', mobile: 'Mobile number', email: 'Official email', employee: 'Employee number', designation: 'Government designation', department: 'Department', officer: 'Officer', supervisor: 'Supervisor', area: 'Jurisdiction', create: 'Create pending account', back: 'Back to staff workspace', success: 'Account created. The staff member must verify their mobile and official email separately before sign-in. No OTP was sent by this action.', failed: 'The account could not be created. Check the fields and try again.', required: 'Complete each field and choose a department, designation, role and jurisdiction.', loading: 'Loading authorized options…', options: 'Provisioning options are unavailable for this account.' },
  te: { title: 'సిబ్బంది ఖాతాను జోడించండి', subtitle: 'సిబ్బంది యాప్ పాత్ర, ప్రభుత్వ హోదా, శాఖ మరియు పరిధిని ఎంచుకోండి. మొబైల్, అధికారిక ఈమెయిల్ వేర్వేరుగా ధృవీకరించిన తర్వాతే సైన్ ఇన్ సాధ్యం.', first: 'మొదటి పేరు', last: 'ఇంటి పేరు', mobile: 'మొబైల్ నంబర్', email: 'అధికారిక ఈమెయిల్', employee: 'ఉద్యోగి నంబర్', designation: 'ప్రభుత్వ హోదా', department: 'శాఖ', officer: 'అధికారి', supervisor: 'పర్యవేక్షకుడు', area: 'పరిధి', create: 'పెండింగ్ ఖాతా సృష్టించండి', back: 'సిబ్బంది కార్యస్థలానికి తిరిగి వెళ్లండి', success: 'ఖాతా సృష్టించబడింది. సైన్ ఇన్‌కు ముందు మొబైల్, అధికారిక ఈమెయిల్‌ను వేర్వేరుగా ధృవీకరించాలి. ఈ చర్య OTP పంపలేదు.', failed: 'ఖాతా సృష్టించలేకపోయాం. వివరాలు తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.', required: 'అన్ని వివరాలు, శాఖ, హోదా, పాత్ర, పరిధిని ఎంచుకోండి.', loading: 'అనుమతించిన ఎంపికలను లోడ్ చేస్తోంది…', options: 'ఈ ఖాతాకు సిబ్బంది ఎంపికలు అందుబాటులో లేవు.' },
} as const;

export default function AdminStaffScreen() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [options, setOptions] = useState<AdminStaffOptions | null>(null);
  const [values, setValues] = useState({ first_name: '', last_name: '', mobile: '', official_email: '', employee_number: '' });
  const [role, setRole] = useState<AppRole>('OFFICER');
  const [department, setDepartment] = useState<number | null>(null);
  const [designation, setDesignation] = useState<number | null>(null);
  const [area, setArea] = useState<GeographySelection>(null);
  const [open, setOpen] = useState<'department' | 'designation' | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState<'required' | 'failed' | 'success' | 'options' | ''>('');
  useEffect(() => {
    let active = true;
    Promise.all([getAdminStaffOptions(), getStaffDashboard()]).then(([data, dashboard]) => {
      if (!active) return;
      setOptions(data); setLanguage(dashboard.preferred_language);
    }).catch(() => { if (active) setMessage('options'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const t = copy[language];
  const selectedArea = area?.areas.at(-1)?.id;
  const selectedDepartment = options?.departments.find((item) => item.option_id === department);
  const selectedDesignation = options?.designations.find((item) => item.option_id === designation);
  const field = (key: keyof typeof values, label: string, keyboardType: 'default' | 'email-address' | 'phone-pad' = 'default') => <View key={key} style={styles.field}>
    <Text style={styles.label}>{label}</Text><TextInput accessibilityLabel={label} autoCapitalize={keyboardType === 'default' ? 'words' : 'none'} keyboardType={keyboardType} value={values[key]} onChangeText={(value) => setValues((current) => ({ ...current, [key]: value }))} style={styles.input} />
  </View>;
  async function submit() {
    if (!values.first_name.trim() || !values.last_name.trim() || !values.mobile.trim() || !values.official_email.trim() || !values.employee_number.trim() || !department || !designation || !selectedArea) { setMessage('required'); return; }
    setWorking(true); setMessage('');
    try {
      await provisionStaff({ ...values, first_name: values.first_name.trim(), last_name: values.last_name.trim(), mobile: values.mobile.trim(), official_email: values.official_email.trim(), employee_number: values.employee_number.trim(), department_id: department, designation_role_id: designation, application_role: role, jurisdiction_area_ids: [selectedArea] });
      setMessage('success'); setValues({ first_name: '', last_name: '', mobile: '', official_email: '', employee_number: '' });
    } catch { setMessage('failed'); }
    finally { setWorking(false); }
  }
  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.header}><Text style={styles.brand}>fix<Text style={styles.accent}>z</Text>up.</Text><Pressable accessibilityRole="button" onPress={() => router.replace('/staff')} style={styles.back}><Text style={styles.backText}>{t.back}</Text></Pressable></View>
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>{t.title}</Text><Text style={styles.subtitle}>{t.subtitle}</Text>
      {loading && <View style={styles.state}><ActivityIndicator color="#17161C"/><Text style={styles.muted}>{t.loading}</Text></View>}
      {!loading && options && <>
        {field('first_name', t.first)}{field('last_name', t.last)}{field('mobile', t.mobile, 'phone-pad')}{field('official_email', t.email, 'email-address')}{field('employee_number', t.employee)}
        <View style={styles.field}><Text style={styles.label}>{t.designation}</Text><Pressable accessibilityRole="button" onPress={() => setOpen(open === 'designation' ? null : 'designation')} style={styles.select}><Text>{selectedDesignation?.label ?? t.designation}</Text></Pressable>{open === 'designation' && <View style={styles.options}>{options.designations.map((item) => <Pressable key={item.option_id} accessibilityRole="button" onPress={() => { setDesignation(item.option_id); setOpen(null); }} style={styles.option}><Text>{item.label}</Text></Pressable>)}</View>}</View>
        <View style={styles.field}><Text style={styles.label}>{t.department}</Text><Pressable accessibilityRole="button" onPress={() => setOpen(open === 'department' ? null : 'department')} style={styles.select}><Text>{selectedDepartment?.label ?? t.department}</Text></Pressable>{open === 'department' && <View style={styles.options}>{options.departments.map((item) => <Pressable key={item.option_id} accessibilityRole="button" onPress={() => { setDepartment(item.option_id); setOpen(null); }} style={styles.option}><Text>{item.label}</Text></Pressable>)}</View>}</View>
        <View style={styles.field}><Text style={styles.label}>{language === 'te' ? 'యాప్ పాత్ర' : 'Application role'}</Text><View style={styles.roles}>{(['OFFICER','SUPERVISOR'] as const).map((item) => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: role === item }} onPress={() => setRole(item)} style={[styles.role, role === item && styles.selected]}><Text style={styles.roleText}>{item === 'OFFICER' ? t.officer : t.supervisor}</Text></Pressable>)}</View></View>
        <View style={styles.field}><Text style={styles.label}>{t.area}</Text><GeographyPicker language={language} onChange={setArea}/></View>
        {!!message && <Text accessibilityRole={message === 'success' || message === 'failed' || message === 'options' ? 'alert' : undefined} style={message === 'success' ? styles.success : styles.notice}>{t[message]}</Text>}
        <Pressable disabled={working} accessibilityRole="button" onPress={() => void submit()} style={[styles.primary, working && styles.disabled]}>{working ? <ActivityIndicator color="#17161C"/> : <Text style={styles.primaryText}>{t.create}</Text>}</Pressable>
      </>}
      {!loading && message === 'options' && <Text accessibilityRole="alert" style={styles.notice}>{t.options}</Text>}
      <Pressable accessibilityRole="button" onPress={() => router.push('/staff-enroll')} style={styles.back}><Text style={styles.backText}>{language === 'te' ? 'సిబ్బంది ధృవీకరణ పేజీ' : 'Open staff verification page'}</Text></Pressable>
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, padding: 18, backgroundColor: '#f5f5f7', paddingBottom: 36 }, header: { width: '100%', maxWidth: 760, alignSelf: 'center', marginBottom: 24, flexDirection: 'row', justifyContent: 'space-between' }, brand: { color: '#17161C', fontSize: 31, fontWeight: '900', letterSpacing: -2 }, accent: { color: '#87b322' },
  card: { width: '100%', maxWidth: 760, alignSelf: 'center', backgroundColor: '#fff', padding: 24, borderWidth: 1, borderColor: '#dedee2', borderRadius: 20, gap: 14 }, title: { color: '#17161C', fontSize: 28, fontWeight: '700' }, subtitle: { color: '#62616b', lineHeight: 23 }, field: { gap: 6 }, label: { color: '#17161C', fontWeight: '600' }, input: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, padding: 11, color: '#17161C', backgroundColor: '#fff' },
  select: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, padding: 12, justifyContent: 'center' }, options: { borderWidth: 1, borderColor: '#dedee2', borderRadius: 10, maxHeight: 230, overflow: 'scroll' }, option: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f2' }, roles: { flexDirection: 'row', gap: 10 }, role: { flex: 1, minHeight: 46, borderWidth: 1, borderColor: '#b9b9c2', borderRadius: 10, justifyContent: 'center', alignItems: 'center' }, selected: { backgroundColor: '#eaffb5', borderColor: '#17161C' }, roleText: { color: '#17161C', fontWeight: '600' },
  notice: { color: '#7a2c20', lineHeight: 22, backgroundColor: '#fff5dd', padding: 12, borderRadius: 9 }, success: { color: '#215622', lineHeight: 22, backgroundColor: '#eff9e8', padding: 12, borderRadius: 9 }, primary: { minHeight: 52, backgroundColor: '#C5FF43', borderColor: '#17161C', borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10 }, primaryText: { color: '#17161C', fontWeight: '700' }, disabled: { opacity: 0.55 }, state: { alignItems: 'center', gap: 10, padding: 20 }, muted: { color: '#62616b' }, back: { minHeight: 42, justifyContent: 'center' }, backText: { color: '#17161C', textDecorationLine: 'underline' },
});
