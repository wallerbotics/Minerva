import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Avatar, Boton, Campo, Tarjeta, Titulo } from '../components/ui';
import { elegirImagen } from '../lib/image';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, perfil, actualizarPerfil, salir } = useAuth();
  const [nombre, setNombre] = useState(user.displayName || '');
  const [estado, setEstado] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cambiarFoto = async () => {
    try { const img = await elegirImagen({ ancho: 256, calidad: 0.7, cuadrada: true }); if (img) { await actualizarPerfil({ avatar: img }); setEstado('Foto actualizada.'); } } catch (e) { setEstado(e.message); }
  };
  const guardar = async () => {
    if (!nombre.trim()) return;
    setGuardando(true);
    try { await actualizarPerfil({ nombre: nombre.trim() }); setEstado('Nombre guardado.'); } catch { setEstado('No se pudo guardar.'); }
    setGuardando(false);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, maxWidth: 520, width: '100%', alignSelf: 'center', gap: 18 }}>
      <Titulo>Tu perfil</Titulo>
      <Tarjeta style={{ alignItems: 'center' }}>
        <Pressable onPress={cambiarFoto} accessibilityLabel="Cambiar foto">
          <Avatar nombre={nombre || '?'} foto={perfil && perfil.avatar} size={96} />
          <View style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: colors.violet, borderRadius: 16, padding: 7, borderWidth: 3, borderColor: '#fff' }}>
            <Ionicons name="camera" size={14} color="#fff" />
          </View>
        </Pressable>
        <Text style={{ color: colors.muted, marginTop: 10 }}>{user.email}</Text>
        {perfil && perfil.leyendo ? <Text style={{ color: colors.violet, marginTop: 6 }}>📖 Leyendo {perfil.leyendo.titulo}</Text> : null}
      </Tarjeta>
      <Tarjeta>
        <Campo etiqueta="Nombre en el club" icono="person-outline" value={nombre} onChangeText={setNombre} onSubmitEditing={guardar} />
        <Boton titulo="Guardar" icono="checkmark" onPress={guardar} cargando={guardando} disabled={nombre.trim() === (user.displayName || '')} />
        {estado ? <Text style={{ color: colors.mint, marginTop: 12, textAlign: 'center' }}>{estado}</Text> : null}
      </Tarjeta>
      <Boton titulo="Cerrar sesión" variante="peligro" icono="log-out-outline" onPress={salir} />
    </ScrollView>
  );
}
