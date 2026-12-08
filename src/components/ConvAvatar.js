import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from './ui';

export default function ConvAvatar({ info, size = 48 }) {
  if (info.icono) {
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: info.color, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={info.icono} size={size * 0.46} color="#fff" />
      </View>
    );
  }
  return <Avatar nombre={info.titulo} foto={info.foto} size={size} />;
}
