import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, deleteDoc, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { enviar } from '../lib/chat';
import { useAuth } from '../context/AuthContext';
import { useUsuarios } from '../context/UsersContext';
import { useChats } from '../context/ChatContext';
import { Avatar, Vacio } from './ui';
import { elegirImagen } from '../lib/image';
import { hora } from '../lib/format';
import { colors, fonts, radius } from '../theme';

const EMOJIS = ['📚', '🦉', '❤️', '😂', '🤯', '👏', '🔥', '😢', '🤔', '✨', '👀', '🙌'];
const soloEmoji = (t) => /^(\p{Extended_Pictographic}|️|‍|\s)+$/u.test(t);

export default function ChatRoom({ cid, compacto = false, vacio }) {
  const { user } = useAuth();
  const usuarios = useUsuarios();
  const { marcarVista, conversaciones } = useChats();
  const conv = (conversaciones || []).find((c) => c.id === cid);
  const [mensajes, setMensajes] = useState(null);
  const [texto, setTexto] = useState('');
  const [emojis, setEmojis] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMensajes(null);
    const q = query(collection(db, 'conversations', cid, 'mensajes'), orderBy('creado', 'desc'), limit(150));
    return onSnapshot(q, (snap) => {
      setMensajes(snap.docs.map((d) => ({ id: d.id, ...d.data(), creado: d.data().creado ? d.data().creado.toDate() : new Date() })));
      setError('');
    }, () => { setMensajes([]); setError('No se pudo abrir esta conversación.'); });
  }, [cid]);

  // Mientras la conversación está abierta, cuenta como leída.
  useEffect(() => { marcarVista(cid, mensajes && mensajes[0] ? mensajes[0].creado.getTime() : 0); }, [cid, mensajes, marcarVista]);

  const mandar = async (contenido) => {
    setEnviando(true);
    try { await enviar(cid, user, contenido); setError(''); } catch { setError('No se pudo enviar el mensaje.'); }
    setEnviando(false);
  };
  const mandarTexto = () => { const t = texto.trim(); if (!t) return; setTexto(''); mandar({ texto: t.slice(0, 1000) }); };
  const mandarImagen = async () => {
    try { const img = await elegirImagen({ ancho: 900, calidad: 0.55 }); if (img) mandar({ imagen: img }); } catch (e) { setError(e.message); }
  };
  const borrar = (m) => {
    const hacer = () => deleteDoc(doc(db, 'conversations', cid, 'mensajes', m.id)).catch(() => setError('No se pudo borrar.'));
    if (Platform.OS === 'web') { if (window.confirm('¿Borrar este mensaje?')) hacer(); }
    else Alert.alert('Borrar mensaje', '¿Querés borrarlo para todos?', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Borrar', style: 'destructive', onPress: hacer }]);
  };

  const grupal = conv && conv.tipo !== 'privado';
  const render = ({ item, index }) => {
    const mio = item.uid === user.uid;
    const sig = mensajes[index - 1];
    const ant = mensajes[index + 1];
    const primero = !ant || ant.uid !== item.uid;
    const ultimo = !sig || sig.uid !== item.uid;
    const perfil = usuarios[item.uid] || {};
    const emoji = item.texto && soloEmoji(item.texto);
    return (
      <View style={[s.fila, mio && { justifyContent: 'flex-end' }, { marginTop: primero ? 10 : 2 }]}>
        {!mio && grupal && <View style={{ width: 30 }}>{ultimo ? <Avatar nombre={perfil.nombre || item.nombre} foto={perfil.avatar} size={28} /> : null}</View>}
        <Pressable onLongPress={mio ? () => borrar(item) : undefined} delayLongPress={350}
          style={[s.burbuja, compacto && { maxWidth: '85%' }, emoji ? s.emojiBox : mio ? s.mia : s.otra, item.imagen && { padding: 4 }]}>
          {!mio && grupal && primero && !emoji ? <Text style={s.autor}>{perfil.nombre || item.nombre}</Text> : null}
          {item.imagen ? <Image source={{ uri: item.imagen }} style={[s.imagen, compacto && { width: 180, height: 180 }]} resizeMode="cover" /> : null}
          {item.texto ? <Text style={[s.texto, mio && !emoji && { color: '#fff' }, emoji && { fontSize: 40, lineHeight: 48 }]}>{item.texto}</Text> : null}
          <View style={s.pie}>
            <Text style={[s.hora, mio && !emoji && { color: 'rgba(255,255,255,.75)' }]}>{hora(item.creado)}</Text>
            {mio && Platform.OS === 'web' ? (
              <Pressable onPress={() => borrar(item)} hitSlop={8} accessibilityLabel="Borrar mensaje"><Ionicons name="trash-outline" size={13} color={emoji ? colors.muted : 'rgba(255,255,255,.75)'} /></Pressable>
            ) : null}
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {mensajes === null ? <ActivityIndicator style={{ flex: 1 }} color={colors.violet} /> : (
        <FlatList
          inverted={mensajes.length > 0}
          data={mensajes}
          keyExtractor={(m) => m.id}
          renderItem={render}
          contentContainerStyle={{ padding: compacto ? 10 : 14, flexGrow: 1 }}
          ListEmptyComponent={vacio || <Vacio icono="chatbubbles-outline" titulo="Todavía no hay mensajes" texto="Escribí el primero." />}
        />
      )}
      {error ? <Text style={s.error}>{error}</Text> : null}
      {emojis && (
        <View style={s.emojis}>
          {EMOJIS.map((e) => <Pressable key={e} onPress={() => { setEmojis(false); mandar({ texto: e }); }} style={s.emoji} accessibilityLabel={`Enviar ${e}`}><Text style={{ fontSize: compacto ? 22 : 26 }}>{e}</Text></Pressable>)}
        </View>
      )}
      <View style={[s.barra, compacto && { padding: 6 }]}>
        <Pressable onPress={mandarImagen} style={s.icono} accessibilityLabel="Enviar imagen"><Ionicons name="image-outline" size={22} color={colors.violet} /></Pressable>
        <Pressable onPress={() => setEmojis(!emojis)} style={s.icono} accessibilityLabel="Emojis"><Ionicons name={emojis ? 'close-circle-outline' : 'happy-outline'} size={22} color={colors.violet} /></Pressable>
        <TextInput value={texto} onChangeText={setTexto} placeholder="Escribí un mensaje…" placeholderTextColor="#a59cb8" accessibilityLabel="Mensaje"
          style={s.input} multiline blurOnSubmit={false} onSubmitEditing={mandarTexto}
          onKeyPress={(e) => { if (Platform.OS === 'web' && e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) { e.preventDefault(); mandarTexto(); } }} />
        <Pressable onPress={mandarTexto} disabled={!texto.trim() || enviando} style={[s.enviar, (!texto.trim() || enviando) && { opacity: 0.4 }]} accessibilityLabel="Enviar">
          {enviando ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="send" size={17} color="#fff" />}
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  burbuja: { maxWidth: '78%', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 18 },
  mia: { backgroundColor: colors.violet, borderBottomRightRadius: 6 },
  otra: { backgroundColor: colors.surface, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: colors.line },
  emojiBox: { backgroundColor: 'transparent', paddingHorizontal: 2 },
  autor: { fontFamily: fonts.bold, fontSize: 12, color: colors.mint, marginBottom: 2 },
  texto: { fontSize: 15, color: colors.ink, lineHeight: 21 },
  imagen: { width: 240, height: 240, borderRadius: 14, maxWidth: '100%' },
  pie: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', marginTop: 2, paddingHorizontal: 2 },
  hora: { fontSize: 11, color: colors.muted },
  error: { color: colors.danger, textAlign: 'center', padding: 6 },
  emojis: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 2, padding: 6, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line },
  emoji: { padding: 5, borderRadius: 12 },
  barra: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, padding: 10, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line },
  icono: { padding: 8 },
  input: { flex: 1, maxHeight: 110, minHeight: 40, backgroundColor: colors.bg, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 9, fontSize: 15, color: colors.ink, outlineStyle: 'none' },
  enviar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
});
