import React, { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useChats } from '../context/ChatContext';
import { useUsuarios } from '../context/UsersContext';
import { presentar } from '../lib/chat';
import { Boton, Tarjeta } from '../components/ui';
import * as Biblioteca from '../lib/library';
import { hace } from '../lib/format';
import { colors, fonts, radius } from '../theme';

const FRASES = [
  ['Un lector vive mil vidas antes de morir.', 'George R. R. Martin'],
  ['Siempre imaginé que el paraíso sería algún tipo de biblioteca.', 'Jorge Luis Borges'],
  ['Leer es soñar de la mano de otro.', 'Fernando Pessoa'],
  ['Los libros son espejos: solo ves en ellos lo que ya llevas dentro.', 'Carlos Ruiz Zafón'],
];

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [libros, setLibros] = useState([]);
  const frase = FRASES[new Date().getDate() % FRASES.length];
  const nombre = (user.displayName || 'lector').split(' ')[0];

  useFocusEffect(useCallback(() => { Biblioteca.listar(user.uid).then(setLibros).catch(() => {}); }, [user.uid]));
  const { conversaciones, totalNoLeidas } = useChats();
  const usuarios = useUsuarios();
  const reciente = (conversaciones || []).find((c) => c.ultimo);

  const leyendo = libros.find((l) => l.ultimaLectura);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={s.scroll}>
      <View style={s.hero}>
        <View style={{ flex: 1, minWidth: 220 }}>
          <Text style={s.hola}>Hola, {nombre} 👋</Text>
          <Text style={s.heroTexto}>¿Qué vas a leer hoy?</Text>
          <View style={s.cita}>
            <Text style={s.citaTexto}>“{frase[0]}”</Text>
            <Text style={s.citaAutor}>— {frase[1]}</Text>
          </View>
        </View>
        <Image source={require('../../assets/img/owl-waving.png')} style={s.buho} resizeMode="contain" />
      </View>

      <View style={s.grid}>
        <Tarjeta style={s.card}>
          <View style={s.cardHead}><Ionicons name="book-outline" size={20} color={colors.violet} /><Text style={s.cardTitulo}>Seguí leyendo</Text></View>
          {leyendo ? (
            <>
              <Text style={s.libro} numberOfLines={2}>{leyendo.nombre}</Text>
              <Text style={s.meta}>Lo abriste {hace(leyendo.ultimaLectura)}</Text>
              <Boton titulo="Abrir" icono="play" onPress={() => navigation.navigate('Lector', { id: leyendo.id, nombre: leyendo.nombre })} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
            </>
          ) : (
            <>
              <Text style={s.meta}>Todavía no abriste ningún libro.</Text>
              <Boton titulo="Ir a la biblioteca" variante="suave" icono="library-outline" onPress={() => navigation.navigate('Biblioteca')} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
            </>
          )}
        </Tarjeta>

        <Tarjeta style={s.card}>
          <View style={s.cardHead}><Ionicons name="chatbubbles-outline" size={20} color={colors.mint} /><Text style={s.cardTitulo}>Chats{totalNoLeidas ? ` · ${totalNoLeidas} sin leer` : ''}</Text></View>
          {reciente ? (
            <Text style={s.meta} numberOfLines={2}><Text style={{ fontFamily: fonts.bold, color: colors.ink }}>{presentar(reciente, user.uid, usuarios).titulo} · </Text>{reciente.ultimo.nombre}: {reciente.ultimo.texto}</Text>
          ) : <Text style={s.meta}>Escribí en el Club general o abrí un chat privado.</Text>}
          <Boton titulo="Ir a los chats" variante="menta" icono="arrow-forward" onPress={() => navigation.navigate('Club')} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
        </Tarjeta>
      </View>

      <View style={s.stats}>
        <Pressable style={s.stat} onPress={() => navigation.navigate('Biblioteca')}><Text style={s.statNum}>{libros.length}</Text><Text style={s.statTxt}>libros</Text></Pressable>
        <View style={s.stat}><Text style={s.statNum}>{libros.filter((l) => l.ultimaLectura).length}</Text><Text style={s.statTxt}>empezados</Text></View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { padding: 20, gap: 18, maxWidth: 880, width: '100%', alignSelf: 'center' },
  hero: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', backgroundColor: colors.violetDark, borderRadius: 28, padding: 24, gap: 10, overflow: 'hidden' },
  hola: { fontFamily: fonts.bold, fontSize: 28, color: '#fff' },
  heroTexto: { color: '#cdb8f2', fontSize: 17, marginTop: 4 },
  cita: { marginTop: 18, borderLeftWidth: 3, borderColor: colors.mint, paddingLeft: 12 },
  citaTexto: { color: '#f1eafd', fontSize: 15, fontStyle: 'italic', lineHeight: 22 },
  citaAutor: { color: '#a98fdc', fontSize: 13, marginTop: 4 },
  buho: { width: 150, height: 190, alignSelf: 'flex-end', marginBottom: -24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  card: { flex: 1, minWidth: 260 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  cardTitulo: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  libro: { fontFamily: fonts.bold, fontSize: 18, color: colors.violet },
  meta: { color: colors.muted, fontSize: 14, marginTop: 4, lineHeight: 20 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, backgroundColor: colors.violetSoft, borderRadius: radius.md, padding: 16, alignItems: 'center' },
  statNum: { fontFamily: fonts.bold, fontSize: 28, color: colors.violet },
  statTxt: { color: colors.muted },
});
