import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { getAreas, getCountries } from './api/client';
import type { AreaOption, CountryOption } from './api/schema';

type Language = 'en' | 'te';
export type GeographySelection = { countryId: number; areas: AreaOption[] } | null;
type Props = { language: Language; onChange?: (selection: GeographySelection) => void };

// All options come from the backend. A missing hierarchy is displayed as unavailable,
// not filled with fictional administrative units.
export function GeographyPicker({ language, onChange }: Props) {
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [country, setCountry] = useState<CountryOption | null>(null);
  const [levels, setLevels] = useState<AreaOption[][]>([]);
  const [selected, setSelected] = useState<AreaOption[]>([]);
  const [searches, setSearches] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const requestVersion = useRef(0);
  const selectedRef = useRef<AreaOption[]>([]);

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
    setError(false); setLevels([]);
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
      setSelected(nextSelected); setLevels(nextLevels);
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
    try {
      const children = await getAreas(country.id, item.id, language);
      if (version === requestVersion.current && children.length) setLevels((existing) => [...existing.slice(0, index + 1), children]);
    } catch { if (version === requestVersion.current) setError(true); }
  }

  const unavailable = language === 'en' ? 'Locations are unavailable or incomplete.' : 'ప్రాంతాల వివరాలు అందుబాటులో లేవు లేదా అసంపూర్ణంగా ఉన్నాయి.';
  const labels: Record<string, [string, string]> = {
    STATE: ['State', 'రాష్ట్రం'], DISTRICT: ['District', 'జిల్లా'],
    SUB_DISTRICT: ['Sub-district / Mandal', 'ఉప జిల్లా / మండలం'],
    LOCAL_BODY: ['Local body', 'స్థానిక సంస్థ'], CITY: ['City / Town', 'నగరం / పట్టణం'],
    VILLAGE: ['Village', 'గ్రామం'], OTHER: ['Administrative area', 'పరిపాలనా ప్రాంతం'],
  };
  return <View style={{ gap: 10 }}>
    <Text style={{ fontWeight: '600', color: '#183b36' }}>{language === 'en' ? 'Country' : 'దేశం'}</Text>
    {countries.map((item) => <Pressable accessibilityRole="button" accessibilityState={{ selected: country?.id === item.id }}
      key={item.id} onPress={() => { if (country?.id !== item.id) { selectedRef.current = []; setSelected([]); setSearches([]); setCountry(item); onChange?.({ countryId: item.id, areas: [] }); } }} style={{ padding: 10, backgroundColor: country?.id === item.id ? '#dceeea' : '#f7faf8' }}>
      <Text>{item.label}</Text></Pressable>)}
    {levels.map((options, index) => <View key={index} style={{ gap: 4 }}>
      <Text style={{ fontWeight: '600', color: '#183b36' }}>{(labels[options[0]?.kind] ?? labels.OTHER)[language === 'en' ? 0 : 1]}</Text>
      <TextInput accessibilityLabel={language === 'en' ? 'Search locations' : 'ప్రాంతాలను వెతకండి'}
        placeholder={language === 'en' ? 'Search' : 'వెతకండి'} value={searches[index] ?? ''}
        onChangeText={(value) => setSearches((existing) => { const next = [...existing]; next[index] = value; return next; })}
        style={{ borderWidth: 1, borderColor: '#c6d2df', borderRadius: 8, padding: 10, minHeight: 44 }} />
      {options.filter((item) => item.label.toLocaleLowerCase().includes((searches[index] ?? '').toLocaleLowerCase())).slice(0, 100).map((item) => <Pressable accessibilityRole="button" accessibilityState={{ selected: selected[index]?.id === item.id }}
        key={item.id} onPress={() => void selectArea(item, index)} style={{ padding: 10, backgroundColor: selected[index]?.id === item.id ? '#dceeea' : '#f7faf8' }}>
        <Text>{item.label}</Text></Pressable>)}
      {options.filter((item) => item.label.toLocaleLowerCase().includes((searches[index] ?? '').toLocaleLowerCase())).length > 100 &&
        <Text>{language === 'en' ? 'Showing the first 100 matches; refine your search.' : 'మొదటి 100 ఫలితాలు చూపుతున్నాము; మీ శోధనను మరింత నిర్దిష్టంగా చేయండి.'}</Text>}
    </View>)}
    {(error || (!loading && countries.length === 0) || (country !== null && levels.length > 0 && levels[0].length === 0)) && <Text accessibilityRole="alert">{unavailable}</Text>}
  </View>;
}
