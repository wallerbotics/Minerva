import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { Boton, Titulo, Vacio } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import * as Biblioteca from '../lib/library';
import { unirseASalaDeLibro } from '../lib/chat';
import { hace, tamano } from '../lib/format';
import { colors, fonts, radius, shadow } from '../theme';

const confirmar = (titulo, texto) => new Promise((resolve) => {
  if (Platform.OS === 'web') { resolve(window.confirm(`${titulo}\n\n${texto}`)); return; }
  Alert.alert(titulo, texto, [{ text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) }, { text: 'Borrar', style: 'destructive', onPress: () => resolve(true) }]);
});

const TAPAS = ['#5b16b0', '#1fae73', '#e0739f', '#e3a23b', '#3b7be3', '#8a4fd8', '#c0533a'];

export default function LibraryScreen({ navigation }) {
  const { user } = useAuth();
  const [libros, setLibros] = useState(null);
  const [agregando, setAgregando] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(() => { Biblioteca.listar(user.uid).then(setLibros).catch(() => setLibros([])); }, [user.uid]);
  useFocusEffect(cargar);

  const agregar = async () => {
    setError('');
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true, multiple: false });
    if (res.canceled || !res.assets || !res.assets[0]) return;
    setAgregando(true);
    try { await Biblioteca.agregar(user.uid, res.assets[0]); cargar(); } catch (e) { setError('No se pudo guardar el PDF en este dispositivo.'); }
    setAgregando(false);
  };

  const borrar = async (libro) => {
    if (await confirmar('Borrar libro', `¿Sacar "${libro.nombre}" de tu biblioteca?`)) { await Biblioteca.borrar(libro.id, user.uid); cargar(); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={libros || []}
        keyExtractor={(l) => l.id}
        contentContainerStyle={s.lista}
        ListHeaderComponent={(
          <View style={s.header}>
            <View style={{ flex: 1, minWidth: 220 }}>
              <Titulo>Tu biblioteca</Titulo>
              <Text style={s.sub}>Tus PDF se guardan solo en este dispositivo.</Text>
            </View>
            <Boton titulo="Agregar PDF" icono="add" variante="menta" onPress={agregar} cargando={agregando} />
            {error ? <Text style={{ color: colors.danger, width: '100%' }}>{error}</Text> : null}
          </View>
        )}
        ListEmptyComponent={libros === null ? null : (
          <Vacio icono="library-outline" titulo="Todavía no hay libros" texto="Agregá un PDF y aparece acá para leerlo cuando quieras, incluso sin conexión." />
        )}
        renderItem={({ item, index }) => (
          <Pressable style={({ hovered }) => [s.libro, hovered && { transform: [{ translateY: -2 }] }]} onPress={() => navigation.navigate('Lector', { id: item.id, nombre: item.nombre })}>
            <View style={[s.tapa, { backgroundColor: TAPAS[index % TAPAS.length] }]}>
              <Ionicons name="book" size={22} color="rgba(255,255,255,.9)" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.nombre} numberOfLines={2}>{item.nombre}</Text>
              <Text style={s.meta}>{tamano(item.tamano)} · {item.ultimaLectura ? `leído ${hace(item.ultimaLectura)}` : `agregado ${hace(item.agregado)}`}</Text>
            </View>
            <Pressable onPress={async () => { try { const cid = await unirseASalaDeLibro(user.uid, item.nombre); navigation.navigate('Sala', { cid }); } catch { setError('No se pudo abrir la sala del libro.'); } }} hitSlop={10} accessibilityLabel={`Sala de ${item.nombre}`} style={s.borrar}>
              <Ionicons name="chatbubbles-outline" size={20} color={colors.mint} />
            </Pressable>
            <Pressable onPress={() => borrar(item)} hitSlop={10} accessibilityLabel={`Borrar ${item.nombre}`} style={s.borrar}>
              <Ionicons name="trash-outline" size={20} color={colors.muted} />
            </Pressable>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  lista: { padding: 20, gap: 12, maxWidth: 760, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginBottom: 8 },
  sub: { color: colors.muted, marginTop: 4 },
  libro: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.surface, padding: 14, borderRadius: radius.md, ...shadow, shadowOpacity: 0.06 },
  tapa: { width: 48, height: 64, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  nombre: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  meta: { color: colors.muted, fontSize: 13, marginTop: 4 },
  borrar: { padding: 8, borderRadius: 20 },
});
