import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import * as Biblioteca from '../lib/library';
import { colors } from '../theme';

export default function ReaderScreen({ route }) {
  const { user, actualizarPerfil } = useAuth();
  const [url, setUrl] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let creada;
    Biblioteca.abrir(route.params.id, user.uid).then((l) => { actualizarPerfil({ leyendo: { titulo: l.nombre } }).catch(() => {}); return l; }).then((l) => { creada = l.uri; setUrl(l.uri); }).catch((e) => setError(e.message));
    return () => { if (creada) URL.revokeObjectURL(creada); };
  }, [route.params.id, user.uid]);

  if (error) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.danger }}>{error}</Text></View>;
  if (!url) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={colors.violet} size="large" /></View>;
  return <iframe title={route.params.nombre} src={url} style={{ flex: 1, width: '100%', height: '100%', border: 0, background: '#2b2238' }} />;
}
