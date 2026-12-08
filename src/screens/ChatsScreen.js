import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useUsuarios } from '../context/UsersContext';
import { useChats } from '../context/ChatContext';
import { presentar, unirse, ms } from '../lib/chat';
import { hace } from '../lib/format';
import ConvAvatar from '../components/ConvAvatar';
import { Vacio } from '../components/ui';
import { colors, fonts, radius, shadow } from '../theme';

export default function ChatsScreen({ navigation }) {
  const { user } = useAuth();
  const usuarios = useUsuarios();
  const { conversaciones, noLeida } = useChats();
  const [salas, setSalas] = useState([]);

  useEffect(() => onSnapshot(query(collection(db, 'conversations'), where('tipo', '==', 'libro')), (snap) => {
    setSalas(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((c) => !(c.miembros || []).includes(user.uid)));
  }, () => {}), [user.uid]);

  const abrir = (c) => navigation.navigate('Sala', { cid: c.id });

  const fila = ({ item }) => {
    const info = presentar(item, user.uid, usuarios);
    const nueva = noLeida(item);
    const u = item.ultimo;
    return (
      <Pressable onPress={() => abrir(item)} style={({ hovered }) => [s.fila, hovered && { backgroundColor: colors.violetSoft }]} accessibilityRole="button" accessibilityLabel={`Abrir ${info.titulo}`}>
        <ConvAvatar info={info} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[s.titulo, nueva && { color: colors.violet }]} numberOfLines={1}>{info.titulo}</Text>
            {u ? <Text style={s.cuando}>{hace(ms(u.creado))}</Text> : null}
          </View>
          <Text style={[s.ultimo, nueva && { color: colors.ink, fontFamily: fonts.bold }]} numberOfLines={1}>
            {u ? `${u.uid === user.uid ? 'Vos' : (usuarios[u.uid] || {}).nombre || u.nombre}: ${u.texto}` : (info.leyendo ? `📖 Leyendo ${info.leyendo.titulo}` : info.subtitulo || 'Sin mensajes todavía')}
          </Text>
        </View>
        {nueva ? <View style={s.punto} /> : null}
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={conversaciones || []}
        keyExtractor={(c) => c.id}
        renderItem={fila}
        contentContainerStyle={s.lista}
        ListHeaderComponent={(
          <View style={s.acciones}>
            <Pressable style={s.accion} onPress={() => navigation.navigate('Nuevo', { modo: 'privado' })} accessibilityRole="button">
              <View style={[s.accionIcono, { backgroundColor: colors.violetSoft }]}><Ionicons name="person-add-outline" size={20} color={colors.violet} /></View>
              <Text style={s.accionTexto}>Chat privado</Text>
            </Pressable>
            <Pressable style={s.accion} onPress={() => navigation.navigate('Nuevo', { modo: 'grupo' })} accessibilityRole="button">
              <View style={[s.accionIcono, { backgroundColor: '#fde8f1' }]}><Ionicons name="people-outline" size={20} color="#c2457b" /></View>
              <Text style={s.accionTexto}>Nuevo grupo</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={conversaciones === null ? null : <Vacio icono="chatbubbles-outline" titulo="Sin conversaciones" texto="Empezá un chat privado o armá un grupo." />}
        ListFooterComponent={salas.length ? (
          <View style={{ marginTop: 18 }}>
            <Text style={s.seccion}>Salas de libros para sumarte</Text>
            {salas.map((c) => (
              <View key={c.id} style={[s.fila, { backgroundColor: colors.surface }]}>
                <ConvAvatar info={presentar(c, user.uid, usuarios)} size={42} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={s.titulo} numberOfLines={1}>{c.nombre}</Text>
                  <Text style={s.ultimo}>{(c.miembros || []).length} lectores</Text>
                </View>
                <Pressable style={s.unirse} onPress={async () => { await unirse(c.id, user.uid); abrir(c); }} accessibilityRole="button" accessibilityLabel={`Unirme a ${c.nombre}`}>
                  <Text style={{ color: '#fff', fontFamily: fonts.bold }}>Unirme</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
      />
    </View>
  );
}

const s = StyleSheet.create({
  lista: { padding: 16, gap: 6, maxWidth: 760, width: '100%', alignSelf: 'center' },
  acciones: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  accion: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, padding: 12, borderRadius: radius.md, ...shadow, shadowOpacity: 0.05 },
  accionIcono: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  accionTexto: { fontFamily: fonts.bold, color: colors.ink },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md },
  titulo: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  cuando: { marginLeft: 'auto', fontSize: 12, color: colors.muted },
  ultimo: { color: colors.muted, marginTop: 3, fontSize: 14 },
  punto: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.mint },
  seccion: { fontFamily: fonts.bold, color: colors.muted, marginBottom: 8, marginLeft: 4 },
  unirse: { backgroundColor: colors.mint, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
});
