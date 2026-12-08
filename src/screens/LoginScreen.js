import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import AuthLayout from '../components/AuthLayout';
import { Boton, Campo } from '../components/ui';
import { mensajeDeError, useAuth } from '../context/AuthContext';
import { colors, fonts } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const entrar = async () => {
    setError('');
    setCargando(true);
    try { await login(email, password); } catch (e) { setError(mensajeDeError(e)); setCargando(false); }
  };

  return (
    <AuthLayout titulo="Hola de nuevo" subtitulo="Entrá para seguir con tus lecturas.">
      <Campo etiqueta="Correo" icono="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="tu@correo.com" />
      <Campo etiqueta="Contraseña" icono="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="••••••••" onSubmitEditing={entrar} />
      {error ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{error}</Text> : null}
      <Boton titulo="Iniciar sesión" icono="log-in-outline" onPress={entrar} cargando={cargando} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18, gap: 6, flexWrap: 'wrap' }}>
        <Text style={{ color: colors.muted }}>¿Todavía no tenés cuenta?</Text>
        <Pressable accessibilityRole="link" onPress={() => navigation.navigate('Registro')}><Text style={{ color: colors.mint, fontFamily: fonts.bold }}>Crear cuenta</Text></Pressable>
      </View>
    </AuthLayout>
  );
}
