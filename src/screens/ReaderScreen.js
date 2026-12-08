import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Sharing from 'expo-sharing';
import { Boton, Vacio } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import * as Biblioteca from '../lib/library';
import { colors } from '../theme';

export default function ReaderScreen({ route }) {
  const { user, actualizarPerfil } = useAuth();
  const [libro, setLibro] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { Biblioteca.abrir(route.params.id, user.uid).then((l) => { actualizarPerfil({ leyendo: { titulo: l.nombre } }).catch(() => {}); return l; }).then(setLibro).catch((e) => setError(e.message)); }, [route.params.id, user.uid]);

  if (error) return <Vacio icono="alert-circle-outline" titulo="No se pudo abrir" texto={error} />;
  if (!libro) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={colors.violet} size="large" /></View>;

  // iOS muestra PDF dentro de un WebView; Android no, así que se abre con el lector del sistema.
  if (Platform.OS === 'ios') return <WebView source={{ uri: libro.uri }} originWhitelist={['*']} allowFileAccess style={{ flex: 1 }} />;
  return (
    <Vacio icono="book-outline" titulo={libro.nombre} texto="Abrilo con tu lector de PDF favorito.">
      <Boton titulo="Abrir PDF" icono="open-outline" onPress={() => Sharing.shareAsync(libro.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' })} />
    </Vacio>
  );
}
