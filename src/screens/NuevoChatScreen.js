import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useUsuarios } from '../context/UsersContext';
import { abrirPrivado, crearGrupo } from '../lib/chat';
import { Avatar, Boton, Campo } from '../components/ui';
import { colors, fonts, radius } from '../theme';

export default function NuevoChatScreen({ route, navigation }) {
  const grupo = route.params && route.params.modo === 'grupo';
  const { user } = useAuth();
  const usuarios = useUsuarios();
  const [busqueda, setBusqueda] = useState('');
  const [elegidos, setElegidos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const lectores = useMemo(() => Object.entries(usuarios)
    .filter(([uid, u]) => uid !== user.uid && u.nombre && u.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()))
    .map(([uid, u]) => ({ uid, ...u }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre)), [usuarios, busqueda, user.uid]);

  const tocar = async (l) => {
    if (grupo) { setElegidos((e) => (e.includes(l.uid) ? e.filter((x) => x !== l.uid) : [...e, l.uid])); return; }
    setCargando(true);
    try { const cid = await abrirPrivado(user.uid, l.uid); navigation.replace('Sala', { cid }); } catch { setError('No se pudo abrir el chat.'); setCargando(false); }
  };

  const crear = async () => {
    if (!nombre.trim()) { setError('Ponele un nombre al grupo.'); return; }
    if (!elegidos.length) { setError('Elegí al menos un lector.'); return; }
    setCargando(true);
    try { const cid = await crearGrupo(user.uid, nombre, elegidos); navigation.replace('Sala', { cid }); } catch { setError('No se pudo crear el grupo.'); setCargando(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={lectores}
        keyExtractor={(l) => l.uid}
        contentContainerStyle={{ padding: 16, gap: 6, maxWidth: 640, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={(
          <View style={{ marginBottom: 6 }}>
            {grupo ? <Campo etiqueta="Nombre del grupo" icono="people-outline" value={nombre} onChangeText={setNombre} placeholder="Ej.: Club de fantasía" /> : null}
            <Campo etiqueta={grupo ? `Miembros (${elegidos.length})` : 'Buscar lector'} icono="search" value={busqueda} onChangeText={setBusqueda} placeholder="Nombre" />
            {error ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text> : null}
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', padding: 20 }}>No hay otros lectores con ese nombre.</Text>}
        renderItem={({ item }) => {
          const on = elegidos.includes(item.uid);
          return (
            <Pressable onPress={() => tocar(item)} style={({ hovered }) => [s.fila, (hovered || on) && { backgroundColor: colors.violetSoft }]} accessibilityRole="button" accessibilityLabel={item.nombre}>
              <Avatar nombre={item.nombre} foto={item.avatar} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={s.nombre}>{item.nombre}</Text>
                {item.leyendo ? <Text style={s.leyendo} numberOfLines={1}>📖 Leyendo {item.leyendo.titulo}</Text> : null}
              </View>
              {grupo ? <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? colors.mint : colors.line} /> : <Ionicons name="chevron-forward" size={20} color={colors.muted} />}
            </Pressable>
          );
        }}
      />
      {grupo ? <View style={s.pie}><Boton titulo="Crear grupo" icono="people" variante="menta" onPress={crear} cargando={cargando} /></View> : null}
    </View>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md, backgroundColor: colors.surface },
  nombre: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  leyendo: { color: colors.muted, fontSize: 13, marginTop: 2 },
  pie: { padding: 16, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'stretch', width: '100%', maxWidth: 640, alignSelf: 'center' },
});
