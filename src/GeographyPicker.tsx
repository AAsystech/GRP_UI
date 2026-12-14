import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getAreas, getCountries } from './api/client';
import type { AreaOption, CountryOption } from './api/schema';

type Language = 'en' | 'te';
export type GeographySelection = { countryId: number; areas: AreaOption[] } | null;
type Props = { language: Language; onChange?: (selection: GeographySelection) => void };

const ink = '#17161C';
const lime = '#C5FF43';
const border = '#dedee2';
const areaLabels: Record<string, [string, string]> = {
  STATE: ['State', 'రాష్ట్రం'], DISTRICT: ['District', 'జిల్లా'],
  SUB_DISTRICT: ['Mandal / Sub-district', 'మండలం / ఉపజిల్లా'],
  LOCAL_BODY: ['Village / Municipality / Local body', 'గ్రామం / మున్సిపాలిటీ / స్థానిక సంస్థ'],
  CITY: ['City / Town', 'నగరం / పట్టణం'], VILLAGE: ['Village', 'గ్రామం'],
  OTHER: ['Administrative area', 'పరిపాలనా ప్రాంతం'],
};

// Options and parent-child relationships are always fetched from the database API.
// The compact picker keeps large administrative lists searchable and collapsible.
export function GeographyPicker({ language, onChange }: Props) {
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [country, setCountry] = useState<CountryOption | null>(null);
  const [levels, setLevels] = useState<AreaOption[][]>([]);
  const [selected, setSelected] = useState<AreaOption[]>([]);
  const [searches, setSearches] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<number | 'country' | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const requestVersion = useRef(0);
  const selectedRef = useRef<AreaOption[]>([]);
  const te = language === 'te';

  useEffect(() => {
    let active = true;
    getCountries().then((items) => { if (active) setCountries(items); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!country) return;
    const version = ++requestVersion.current;
    const selectedIds = selectedRef.current.map((item) => item.id);
    setError(false);
    setLevels([]);
    async function reload() {
      const roots = await getAreas(country!.id, null, language);
      const root = roots.find((item) => item.kind === 'COUNTRY');
      if (!root) throw new Error('Missing country root');
      const nextLevels: AreaOption[][] = [];
      const nextSelected: AreaOption[] = [];
      let children = await getAreas(country!.id, root.id, language);
      for (let index = 0; ; index++) {
        nextLevels.push(children);
        const chosen = children.find((item) => item.id === selectedIds[index]);
        if (!chosen) break;
        nextSelected.push(chosen);
        children = await getAreas(country!.id, chosen.id, language);
        if (!children.length) break;
      }
      if (version !== requestVersion.current) return;
      selectedRef.current = nextSelected;
      setSelected(nextSelected);
      setLevels(nextLevels);
    }
    reload().catch(() => { if (version === requestVersion.current) setError(true); });
    return () => { if (version === requestVersion.current) requestVersion.current += 1; };
  }, [country, language]);

  async function selectArea(item: AreaOption, index: number) {
    if (!country) return;
    const version = ++requestVersion.current;
    const nextSelected = [...selectedRef.current.slice(0, index), item];
    selectedRef.current = nextSelected;
    setSelected(nextSelected);
    onChange?.({ countryId: country.id, areas: nextSelected });
    setLevels((existing) => existing.slice(0, index + 1));
    setSearches((existing) => existing.slice(0, index + 1));
    setExpanded(index + 1);
    try {
      const children = await getAreas(country.id, item.id, language);
      if (version === requestVersion.current && children.length) {
        setLevels((existing) => [...existing.slice(0, index + 1), children]);
      }
    } catch { if (version === requestVersion.current) setError(true); }
  }

  function label(item: AreaOption, index: number) {
    const key = item.kind === 'CITY' || item.kind === 'VILLAGE' ? item.kind : levels[index]?.[0]?.kind ?? item.kind;
    return areaLabels[key] ?? areaLabels.OTHER;
  }

  const status = error
    ? (te ? 'ప్రాంతాల వివరాలు అందుబాటులో లేవు. మళ్లీ ప్రయత్నించండి.' : 'Locations are unavailable. Please try again.')
    : loading ? (te ? 'దేశాల వివరాలు లోడ్ అవుతున్నాయి…' : 'Loading countries…')
      : countries.length === 0 ? (te ? 'సేవా దేశాలు అందుబాటులో లేవు.' : 'No service countries are available.') : '';

  return <View style={styles.container}>
    <Text style={styles.sectionTitle}>{te ? 'చిరునామా' : 'Address'}</Text>
    <Text style={styles.help}>{te ? 'మీ చిరునామాకు సరిపోయే ప్రాంతాలను ఎంచుకోండి.' : 'Choose the locations that match your address.'}</Text>
    <Text style={styles.label}>{te ? 'దేశం' : 'Country'} *</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={te ? 'దేశం ఎంచుకోండి' : 'Choose country'}
      accessibilityState={{ expanded: expanded === 'country', selected: country !== null }}
      onPress={() => setExpanded(expanded === 'country' ? null : 'country')} style={styles.trigger}>
      <Text style={[styles.triggerText, !country && styles.placeholder]}>{country?.label ?? (te ? 'దేశాన్ని ఎంచుకోండి' : 'Select a country')}</Text>
      <Text style={styles.chevron}>{expanded === 'country' ? '⌃' : '⌄'}</Text>
    </Pressable>
    {expanded === 'country' && <View style={styles.menu}>
      {loading ? <ActivityIndicator color={ink} /> : countries.map((item) => <Pressable key={item.id}
        accessibilityRole="button" accessibilityState={{ selected: country?.id === item.id }}
        onPress={() => {
          if (country?.id === item.id) { setExpanded(null); return; }
          selectedRef.current = []; setSelected([]); setLevels([]); setSearches([]); setCountry(item);
          setExpanded(0); setError(false); onChange?.({ countryId: item.id, areas: [] });
        }} style={[styles.option, country?.id === item.id && styles.optionSelected]}>
        <Text style={styles.optionText}>{country?.id === item.id ? '✓  ' : ''}{item.label}</Text>
      </Pressable>)}
    </View>}
    {country && levels.map((options, index) => {
      const kind = selected[index]?.kind ?? options[0]?.kind;
      const pair = areaLabels[kind ?? 'OTHER'] ?? areaLabels.OTHER;
      const labelText = pair[te ? 1 : 0];
      const query = searches[index] ?? '';
      const filtered = options.filter((item) => item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
      const opened = expanded === index;
      return <View key={`${country.id}-${index}`} style={styles.level}>
        <Text style={styles.label}>{labelText} *</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={te ? `${labelText} ఎంచుకోండి` : `Choose ${labelText}`}
          accessibilityState={{ expanded: opened, selected: !!selected[index] }}
          disabled={!options.length} onPress={() => setExpanded(opened ? null : index)} style={[styles.trigger, !options.length && styles.disabled]}>
          <Text numberOfLines={1} style={[styles.triggerText, !selected[index] && styles.placeholder]}>
            {selected[index]?.label ?? (options.length ? (te ? 'ఎంచుకోండి' : 'Select') : (te ? 'ముందుగా పై ప్రాంతాన్ని ఎంచుకోండి' : 'Select the parent area first'))}
          </Text><Text style={styles.chevron}>{opened ? '⌃' : '⌄'}</Text>
        </Pressable>
        {opened && <View style={styles.menu}>
          {options.length > 12 && <TextInput accessibilityLabel={te ? `${labelText} శోధించండి` : `Search ${labelText}`}
            placeholder={te ? 'శోధించండి' : 'Search locations'} value={query}
            onChangeText={(value) => setSearches((existing) => { const next = [...existing]; next[index] = value; return next; })}
            style={styles.search} />}
          <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={styles.optionsScroll}>
            {filtered.slice(0, 100).map((item) => <Pressable key={item.id} accessibilityRole="button"
              accessibilityState={{ selected: selected[index]?.id === item.id }} onPress={() => void selectArea(item, index)}
              style={[styles.option, selected[index]?.id === item.id && styles.optionSelected]}>
              <Text style={styles.optionText}>{selected[index]?.id === item.id ? '✓  ' : ''}{item.label}</Text>
            </Pressable>)}
            {filtered.length === 0 && <Text style={styles.empty}>{te ? 'ఫలితాలు లేవు.' : 'No matching locations.'}</Text>}
            {filtered.length > 100 && <Text style={styles.empty}>{te ? 'మొదటి 100 ఫలితాలు మాత్రమే చూపిస్తున్నాం. శోధనను మరింత కుదించండి.' : 'Showing 100 matches. Refine your search.'}</Text>}
          </ScrollView>
        </View>}
      </View>;
    })}
    {!!status && <Text accessibilityRole="alert" style={error ? styles.error : styles.help}>{status}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  container: { gap: 9, marginTop: 10, paddingTop: 18, borderTopWidth: 1, borderTopColor: border },
  sectionTitle: { color: ink, fontSize: 18, fontWeight: '700' },
  help: { color: '#62616b', fontSize: 13, lineHeight: 19 },
  label: { color: ink, fontWeight: '600', fontSize: 14, marginTop: 5 },
  trigger: { minHeight: 48, borderWidth: 1, borderColor: '#b9b9c2', backgroundColor: '#fff', borderRadius: 10,
    paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  triggerText: { color: ink, flex: 1 }, placeholder: { color: '#777780' }, chevron: { color: ink, fontSize: 20, lineHeight: 24 },
  disabled: { backgroundColor: '#f0f0f3', opacity: 0.7 },
  menu: { borderWidth: 1, borderColor: border, backgroundColor: '#fff', borderRadius: 12, padding: 7,
    maxHeight: 250, shadowColor: ink, shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  search: { minHeight: 44, borderWidth: 1, borderColor: border, borderRadius: 8, paddingHorizontal: 11, marginBottom: 5, color: ink },
  optionsScroll: { maxHeight: 225 },
  option: { minHeight: 44, paddingHorizontal: 11, justifyContent: 'center', borderRadius: 8 },
  optionSelected: { backgroundColor: '#eaffb5' }, optionText: { color: ink, lineHeight: 21 },
  level: { gap: 5 }, empty: { color: '#62616b', padding: 10, fontSize: 13 },
  error: { color: '#a12630', backgroundColor: '#fff1f1', padding: 11, borderRadius: 8 },
});
