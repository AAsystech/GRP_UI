import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors } from './theme';

export type Language = 'en' | 'te';

export function LanguageSelector({ language, onChange }: { language: Language; onChange: (language: Language) => void }) {
  return <View accessibilityLabel={language === 'te' ? 'భాష ఎంపిక' : 'Language selector'} style={styles.languageGroup}>
    <Pressable accessibilityRole="button" accessibilityLabel="English" accessibilityState={{ selected: language === 'en' }} onPress={() => onChange('en')} style={[styles.languageButton, language === 'en' && styles.languageSelected]}>
      <Text style={[styles.languageText, language === 'en' && styles.languageTextSelected]}>English</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="తెలుగు" accessibilityState={{ selected: language === 'te' }} onPress={() => onChange('te')} style={[styles.languageButton, language === 'te' && styles.languageSelected]}>
      <Text style={[styles.languageText, language === 'te' && styles.languageTextSelected]}>తెలుగు</Text>
    </Pressable>
  </View>;
}

export function FixZupHeader({
  language,
  onLanguageChange,
  right,
}: {
  language: Language;
  onLanguageChange: (language: Language) => void;
  right?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  return <View testID="fixzup-header" style={styles.bar}>
    <View style={styles.inner}>
      <View style={styles.brandGroup}>
        <Image accessibilityLabel="FixZup" source={require('../assets/fixzup-logo.png')} style={styles.logo} />
        <Text style={styles.brand}>FixZup</Text>
        {width > 640 && <View style={styles.tagline}>
          <Text style={styles.taglinePrimary}>AI-powered citizen services</Text>
          <Text style={styles.taglineSecondary}>Citizen services</Text>
        </View>}
      </View>
      <View style={styles.actions}>
        {right}
        <LanguageSelector language={language} onChange={onLanguageChange} />
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  bar: {
    alignSelf: 'stretch',
    marginHorizontal: -22,
    marginTop: -12,
    marginBottom: 20,
    paddingHorizontal: 22,
    backgroundColor: colors.ink,
  },
  inner: {
    width: '100%',
    maxWidth: 1360,
    minHeight: 78,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    rowGap: 4,
    paddingVertical: 8,
  },
  brandGroup: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 42 },
  logo: { width: 34, height: 34 },
  brand: { color: colors.white, fontSize: 25, fontWeight: '900', letterSpacing: -1.3 },
  tagline: { borderLeftWidth: 1, borderLeftColor: '#6B6972', paddingLeft: 12, marginLeft: 6, gap: 2 },
  taglinePrimary: { color: colors.white, fontSize: 12, fontWeight: '600' },
  taglineSecondary: { color: '#C7C6CC', fontSize: 11 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  languageGroup: { flexDirection: 'row', alignItems: 'center', padding: 3, borderRadius: 22, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white },
  languageButton: { minWidth: 68, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, paddingHorizontal: 12 },
  languageSelected: { backgroundColor: colors.lime },
  languageText: { color: colors.ink, fontWeight: '700', fontSize: 13 },
  languageTextSelected: { color: colors.ink },
});

export const headerStyles = styles;
