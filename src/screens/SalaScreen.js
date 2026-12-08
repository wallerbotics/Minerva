import React, { useLayoutEffect } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import ChatRoom from '../components/ChatRoom';
import ConvAvatar from '../components/ConvAvatar';
import { useAuth } from '../context/AuthContext';
import { useUsuarios } from '../context/UsersContext';
import { useChats } from '../context/ChatContext';
import { presentar } from '../lib/chat';
import { colors, fonts } from '../theme';

export default function SalaScreen({ route, navigation }) {
  const { cid } = route.params;
  const { user } = useAuth();
  const usuarios = useUsuarios();
  const { conversaciones } = useChats();
  const conv = (conversaciones || []).find((c) => c.id === cid);
  const info = conv ? presentar(conv, user.uid, usuarios) : { titulo: 'Chat', icono: 'chatbubbles', color: colors.violet };
  const sub = conv && conv.tipo === 'privado'
    ? (info.leyendo ? `📖 Leyendo ${info.leyendo.titulo}` : 'Chat privado')
    : conv ? `${(conv.miembros || []).length} miembros` : '';

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <ConvAvatar info={info} size={34} />
          <View>
            <Text style={{ color: '#fff', fontFamily: fonts.bold, fontSize: 16 }} numberOfLines={1}>{info.titulo}</Text>
            {sub ? <Text style={{ color: '#cdb8f2', fontSize: 12 }} numberOfLines={1}>{sub}</Text> : null}
          </View>
        </View>
      ),
    });
  }, [navigation, info.titulo, info.foto, sub]);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <View style={{ flex: 1, width: '100%', maxWidth: 820, alignSelf: 'center' }}>
        <ChatRoom cid={cid} />
      </View>
    </KeyboardAvoidingView>
  );
}
