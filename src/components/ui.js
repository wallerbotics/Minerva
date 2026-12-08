import React from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadow } from '../theme';

export function Boton({ titulo, onPress, variante = 'primario', icono, cargando, disabled, style }) {
  const v = VARIANTES[variante];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || cargando}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      style={({ pressed, hovered }) => [s.boton, v.box, (pressed || hovered) && { opacity: 0.88, transform: [{ scale: pressed ? 0.98 : 1 }] }, (disabled || cargando) && { opacity: 0.5 }, style]}
    >
      {cargando ? <ActivityIndicator color={v.text.color} /> : (
        <>
          {icono ? <Ionicons name={icono} size={18} color={v.text.color} /> : null}
          <Text style={[s.botonTexto, v.text]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

const VARIANTES = {
  primario: { box: { backgroundColor: colors.violet }, text: { color: colors.white } },
  menta: { box: { backgroundColor: colors.mint }, text: { color: colors.white } },
  suave: { box: { backgroundColor: colors.violetSoft }, text: { color: colors.violet } },
  peligro: { box: { backgroundColor: '#fdeaea' }, text: { color: colors.danger } },
};

export function Campo({ etiqueta, icono, error, style, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {etiqueta ? <Text style={s.etiqueta}>{etiqueta}</Text> : null}
      <View style={[s.campo, error && { borderColor: colors.danger }]}>
        {icono ? <Ionicons name={icono} size={18} color={colors.muted} style={{ marginRight: 8 }} /> : null}
        <TextInput placeholderTextColor="#a59cb8" accessibilityLabel={etiqueta} style={[s.input, style]} {...props} />
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

export function Tarjeta({ children, style }) {
  return <View style={[s.tarjeta, style]}>{children}</View>;
}

const PALETA = ['#5b16b0', '#1fae73', '#e0739f', '#e3a23b', '#3b7be3', '#8a4fd8'];
export function Avatar({ nombre = '?', foto, size = 40 }) {
  if (foto) return <Image source={{ uri: foto }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.violetSoft }} />;
  const ini = nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
  const color = PALETA[[...nombre].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETA.length];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontFamily: fonts.bold, fontSize: size * 0.38 }}>{ini}</Text>
    </View>
  );
}

export function Titulo({ children, style }) {
  return <Text style={[s.titulo, style]}>{children}</Text>;
}

export function Vacio({ icono, titulo, texto, children }) {
  return (
    <View style={s.vacio}>
      <View style={s.vacioIcono}><Ionicons name={icono} size={34} color={colors.violet} /></View>
      <Text style={s.vacioTitulo}>{titulo}</Text>
      {texto ? <Text style={s.vacioTexto}>{texto}</Text> : null}
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  boton: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 20, borderRadius: radius.pill },
  botonTexto: { fontFamily: fonts.bold, fontSize: 15 },
  etiqueta: { fontFamily: fonts.bold, fontSize: 13, color: colors.muted, marginBottom: 6 },
  campo: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 14 },
  input: { flex: 1, paddingVertical: 13, fontSize: 16, color: colors.ink, outlineStyle: 'none' },
  error: { color: colors.danger, fontSize: 13, marginTop: 6 },
  tarjeta: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, ...shadow },
  titulo: { fontFamily: fonts.bold, fontSize: 26, color: colors.ink },
  vacio: { alignItems: 'center', padding: 32, gap: 10 },
  vacioIcono: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  vacioTitulo: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, textAlign: 'center' },
  vacioTexto: { color: colors.muted, fontSize: 15, textAlign: 'center', maxWidth: 320, lineHeight: 22 },
});
