import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useUsuarios } from '../context/UsersContext';
import { Avatar, Vacio } from '../components/ui';
import { elegirImagen } from '../lib/image';
import { hora } from '../lib/format';
import { colors, fonts, radius } from '../theme';

const EMOJIS = ['📚', '🦉', '❤️', '😂', '🤯', '👏', '🔥', '😢', '🤔', '✨', '👀', '🙌'];

export default function ChatScreen() {
  const { user } = useAuth();
  const usuarios = useUsuarios();
  const [mensajes, setMensajes] = useState(null);
  const [texto, setTexto] = useState('');
  const [emojis, setEmojis] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);

  useEffect(() => {
    const q = query(collection(db, 'chats'), orderBy('creado', 'desc'), limit(150));
    return onSnapshot(q, (snap) => {
      setMensajes(snap.docs.map((d) => ({ id: d.id, ...d.data(), creado: d.data().creado ? d.data().creado.toDate() : new Date() })));
      setError('');
    }, () => { setMensajes([]); setError('No se pudo conectar con el club de lectura.'); });
  }, []);

  const enviar = async (contenido) => {
    if (!contenido.texto && !contenido.imagen) return;
    setEnviando(true);
    try {
      await addDoc(collection(db, 'chats'), { ...contenido, uid: user.uid, nombre: user.displayName || 'Lector', creado: serverTimestamp() });
      setError('');
    } catch (e) { setError('No se pudo enviar el mensaje.'); }
    setEnviando(false);
  };

  const enviarTexto = () => { const t = texto.trim(); if (!t) return; setTexto(''); enviar({ texto: t.slice(0, 1000) }); };

  const enviarImagen = async () => {
    try { const img = await elegirImagen({ ancho: 900, calidad: 0.55 }); if (img) enviar({ imagen: img }); } catch (e) { setError(e.message); }
  };

  const borrar = (m) => {
    const hacer = () => deleteDoc(doc(db, 'chats', m.id)).catch(() => setError('No se pudo borrar.'));
    if (Platform.OS === 'web') { if (window.confirm('¿Borrar este mensaje?')) hacer(); }
    else Alert.alert('Borrar mensaje', '¿Querés borrarlo para todos?', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Borrar', style: 'destructive', onPress: hacer }]);
  };

  const render = ({ item, index }) => {
    const mio = item.uid === user.uid;
    const sig = mensajes[index - 1];
    const ant = mensajes[index + 1];
    const primeroDelGrupo = !ant || ant.uid !== item.uid;
    const ultimoDelGrupo = !sig || sig.uid !== item.uid;
    const perfil = usuarios[item.uid] || {};
    return (
      <View style={[s.fila, mio && { justifyContent: 'flex-end' }, { marginTop: primeroDelGrupo ? 10 : 2 }]}>
        {!mio && <View style={{ width: 34 }}>{ultimoDelGrupo ? <Avatar nombre={perfil.nombre || item.nombre} foto={perfil.avatar} size={32} /> : null}</View>}
        <Pressable onLongPress={mio ? () => borrar(item) : undefined} delayLongPress={350} style={[s.burbuja, mio ? s.mia : s.otra, item.imagen && { padding: 4 }]}>
          {!mio && primeroDelGrupo ? <Text style={s.autor}>{perfil.nombre || item.nombre}</Text> : null}
          {item.imagen ? <Image source={{ uri: item.imagen }} style={s.imagen} resizeMode="cover" /> : null}
          {item.texto ? <Text style={[s.texto, mio && { color: '#fff' }, /^\p{Extended_Pictographic}+$/u.test(item.texto) && { fontSize: 34 }]}>{item.texto}</Text> : null}
          <View style={s.pie}>
            <Text style={[s.hora, mio && { color: 'rgba(255,255,255,.75)' }]}>{hora(item.creado)}</Text>
            {mio && Platform.OS === 'web' ? (
              <Pressable onPress={() => borrar(item)} hitSlop={8} accessibilityLabel="Borrar mensaje"><Ionicons name="trash-outline" size={13} color="rgba(255,255,255,.75)" /></Pressable>
            ) : null}
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <View style={s.contenedor}>
        {mensajes === null ? <ActivityIndicator style={{ flex: 1 }} color={colors.violet} size="large" /> : (
          <FlatList
            inverted={mensajes.length > 0}
            data={mensajes}
            keyExtractor={(m) => m.id}
            renderItem={render}
            contentContainerStyle={{ padding: 14, flexGrow: 1 }}
            ListEmptyComponent={<Vacio icono="chatbubbles-outline" titulo="El club está en silencio" texto="Contá qué estás leyendo y arrancá la charla." />}
          />
        )}
        {error ? <Text style={s.error}>{error}</Text> : null}
        {emojis && (
          <View style={s.emojis}>
            {EMOJIS.map((e) => <Pressable key={e} onPress={() => { setEmojis(false); enviar({ texto: e }); }} style={s.emoji}><Text style={{ fontSize: 26 }}>{e}</Text></Pressable>)}
          </View>
        )}
        <View style={s.barra}>
          <Pressable onPress={enviarImagen} style={s.icono} accessibilityLabel="Enviar imagen"><Ionicons name="image-outline" size={24} color={colors.violet} /></Pressable>
          <Pressable onPress={() => setEmojis(!emojis)} style={s.icono} accessibilityLabel="Emojis"><Ionicons name={emojis ? 'close-circle-outline' : 'happy-outline'} size={24} color={colors.violet} /></Pressable>
          <TextInput ref={input} value={texto} onChangeText={setTexto} placeholder="Escribí al club de lectura…" placeholderTextColor="#a59cb8" style={s.input} multiline onSubmitEditing={enviarTexto} blurOnSubmit={false}
            onKeyPress={(e) => { if (Platform.OS === 'web' && e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) { e.preventDefault(); enviarTexto(); } }} />
          <Pressable onPress={enviarTexto} disabled={!texto.trim() || enviando} style={[s.enviar, (!texto.trim() || enviando) && { opacity: 0.4 }]} accessibilityLabel="Enviar">
            {enviando ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="send" size={18} color="#fff" />}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  contenedor: { flex: 1, width: '100%', maxWidth: 820, alignSelf: 'center' },
  fila: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  burbuja: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18 },
  mia: { backgroundColor: colors.violet, borderBottomRightRadius: 6 },
  otra: { backgroundColor: colors.surface, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: colors.line },
  autor: { fontFamily: fonts.bold, fontSize: 12, color: colors.mint, marginBottom: 2 },
  texto: { fontSize: 15, color: colors.ink, lineHeight: 21 },
  imagen: { width: 240, height: 240, borderRadius: 14, maxWidth: '100%' },
  pie: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', marginTop: 2, paddingHorizontal: 4 },
  hora: { fontSize: 11, color: colors.muted },
  error: { color: colors.danger, textAlign: 'center', padding: 6 },
  emojis: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4, padding: 8, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line },
  emoji: { padding: 6, borderRadius: 12 },
  barra: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, padding: 10, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line },
  icono: { padding: 8 },
  input: { flex: 1, maxHeight: 120, minHeight: 42, backgroundColor: colors.bg, borderRadius: radius.lg, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: colors.ink, outlineStyle: 'none' },
  enviar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
});
