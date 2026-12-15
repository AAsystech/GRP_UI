import { Platform, StyleSheet } from 'react-native';

export const colors = {
  ink: '#17161C',
  lime: '#C5FF43',
  paper: '#F5F5F7',
  white: '#FFFFFF',
  line: '#DEDEE2',
  muted: '#62616B',
  softLime: '#EAFFB5',
  error: '#A12630',
};

export const typography = StyleSheet.create({
  body: { color: colors.ink, fontFamily: Platform.select({ web: 'Inter, "Plus Jakarta Sans", system-ui, sans-serif', default: undefined }) },
});

export const pageWidth = 920;
