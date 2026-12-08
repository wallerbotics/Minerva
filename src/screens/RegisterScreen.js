import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthLayout from '../components/AuthLayout';
import { Avatar, Boton, Campo } from '../components/ui';
import { mensajeDeError, useAuth } from '../context/AuthContext';
import { elegirImagen } from '../lib/image';
import { colors, fonts } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { registrar } = useAuth();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const foto = async () => {
    try { const img = await elegirImagen({ ancho: 256, calidad: 0.7, cuadrada: true }); if (img) setAvatar(img); } catch (e) { setError(e.message); }
  };

  const crear = async () => {
    if (!nombre.trim()) { setError('Contanos cómo te llamás.'); return; }
    setError('');
    setCargando(true);
    try { await registrar({ nombre, email, password, avatar }); } catch (e) { setError(mensajeDeError(e)); setCargando(false); }
  };

  return (
    <AuthLayout titulo="Crear cuenta" subtitulo="Tu biblioteca y el club de lectura, en un solo lugar.">
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <Pressable onPress={foto} accessibilityLabel="Elegir foto de perfil">
          <Avatar nombre={nombre || '?'} foto={avatar} size={84} />
          <View style={{ position: 'absolute', right: -2, bottom: -2, backgroundColor: colors.mint, borderRadius: 14, padding: 6, borderWidth: 3, borderColor: colors.surface }}>
            <Ionicons name="camera" size={14} color="#fff" />
          </View>
        </Pressable>
        {avatar ? <Pressable onPress={() => setAvatar(null)}><Text style={{ color: colors.muted, marginTop: 8, fontSize: 13 }}>Quitar foto</Text></Pressable> : <Text style={{ color: colors.muted, marginTop: 8, fontSize: 13 }}>Foto opcional</Text>}
      </View>
      <Campo etiqueta="Nombre" icono="person-outline" value={nombre} onChangeText={setNombre} placeholder="Cómo te ven en el club" autoComplete="name" />
      <Campo etiqueta="Correo" icono="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="tu@correo.com" />
      <Campo etiqueta="Contraseña" icono="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" placeholder="Mínimo 6 caracteres" onSubmitEditing={crear} />
      {error ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{error}</Text> : null}
      <Boton titulo="Crear cuenta" variante="menta" icono="sparkles-outline" onPress={crear} cargando={cargando} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18, gap: 6 }}>
        <Text style={{ color: colors.muted }}>¿Ya tenés cuenta?</Text>
        <Pressable accessibilityRole="link" onPress={() => navigation.goBack()}><Text style={{ color: colors.violet, fontFamily: fonts.bold }}>Iniciar sesión</Text></Pressable>
      </View>
    </AuthLayout>
  );
}
