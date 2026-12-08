import React from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

export default function AuthLayout({ titulo, subtitulo, children }) {
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.violetDark }}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.marca}>
          <Image source={require('../../assets/img/logo.png')} style={s.logo} resizeMode="contain" />
          <Text style={s.minerva}>MINERVA</Text>
          <Text style={s.lema}>La app para lectores empedernidos</Text>
        </View>
        <View style={s.tarjeta}>
          <Text style={s.titulo}>{titulo}</Text>
          {subtitulo ? <Text style={s.subtitulo}>{subtitulo}</Text> : null}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20, paddingVertical: 48 },
  marca: { alignItems: 'center', marginBottom: 22 },
  logo: { width: 110, height: 140 },
  minerva: { fontFamily: fonts.brand, fontSize: 40, color: colors.white, letterSpacing: 4, marginTop: 6 },
  lema: { color: '#cdb8f2', fontSize: 15, marginTop: 2 },
  tarjeta: { width: '100%', maxWidth: 420, backgroundColor: colors.surface, borderRadius: 28, padding: 26 },
  titulo: { fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  subtitulo: { color: colors.muted, fontSize: 15, marginTop: 4, marginBottom: 18 },
});
