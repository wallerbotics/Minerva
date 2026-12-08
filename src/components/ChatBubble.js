import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useUsuarios } from '../context/UsersContext';
import { useChats } from '../context/ChatContext';
import { presentar } from '../lib/chat';
import { navRef } from '../lib/navRef';
import ChatRoom from './ChatRoom';
import ConvAvatar from './ConvAvatar';
import { colors, fonts } from '../theme';

const TAM = 62;
const MARGEN = 12;
const OCULTAR_EN = ['Club', 'Sala', 'Nuevo', 'Lector'];

/** Burbuja de chat flotante estilo Messenger: se arrastra, se pega al borde y abre una ventanita. */
export default function ChatBubble({ rutaActual }) {
  const { user } = useAuth();
  const usuarios = useUsuarios();
  const { conversaciones, noLeida, totalNoLeidas, mini, setMini, burbujaOculta, setBurbujaOculta } = useChats();
  const { width, height } = useWindowDimensions();
  const pos = useRef(new Animated.ValueXY({ x: width - TAM - MARGEN, y: height * 0.55 })).current;
  const ultimaPos = useRef({ x: width - TAM - MARGEN, y: height * 0.55 });
  const [arrastrando, setArrastrando] = useState(false);
  const [sobreCerrar, setSobreCerrar] = useState(false);
  const escala = useRef(new Animated.Value(0)).current;

  const conActividad = (conversaciones || []).filter((c) => c.ultimo);
  const destacada = mini
    ? (conversaciones || []).find((c) => c.id === mini)
    : conActividad.find(noLeida) || conActividad[0];
  const visible = !!destacada && !burbujaOculta && !OCULTAR_EN.includes(rutaActual);
  const info = destacada ? presentar(destacada, user.uid, usuarios) : null;

  useEffect(() => { Animated.spring(escala, { toValue: visible ? 1 : 0, useNativeDriver: Platform.OS !== 'web', friction: 6 }).start(); }, [visible, escala]);

  // Si cambia el tamaño de la ventana, la burbuja vuelve a pegarse a su borde.
  useEffect(() => {
    const derecha = ultimaPos.current.x > width / 2 - TAM / 2;
    const x = derecha ? width - TAM - MARGEN : MARGEN;
    const y = Math.min(Math.max(ultimaPos.current.y, 80), height - TAM - 90);
    ultimaPos.current = { x, y };
    pos.setValue({ x, y });
  }, [width, height, pos]);

  const zonaCerrar = { x: width / 2, y: height - 70 };
  const cercaDeCerrar = (x, y) => Math.hypot(x + TAM / 2 - zonaCerrar.x, y + TAM / 2 - zonaCerrar.y) < 70;

  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
    onPanResponderGrant: () => { pos.setOffset(ultimaPos.current); pos.setValue({ x: 0, y: 0 }); },
    onPanResponderMove: (_, g) => {
      if (Math.abs(g.dx) + Math.abs(g.dy) > 6 && !arrastrando) setArrastrando(true);
      pos.setValue({ x: g.dx, y: g.dy });
      setSobreCerrar(cercaDeCerrar(ultimaPos.current.x + g.dx, ultimaPos.current.y + g.dy));
    },
    onPanResponderRelease: (_, g) => {
      pos.flattenOffset();
      const movido = Math.abs(g.dx) + Math.abs(g.dy) > 6;
      setArrastrando(false);
      setSobreCerrar(false);
      if (!movido) { // toque: abrir o cerrar la ventanita
        pos.setValue(ultimaPos.current);
        if (mini) setMini(null); else if (destacada) setMini(destacada.id);
        return;
      }
      const x0 = ultimaPos.current.x + g.dx;
      const y0 = ultimaPos.current.y + g.dy;
      if (cercaDeCerrar(x0, y0)) {
        setMini(null);
        setBurbujaOculta(true);
        ultimaPos.current = { x: width - TAM - MARGEN, y: height * 0.55 };
        pos.setValue(ultimaPos.current);
        return;
      }
      const destino = { x: x0 + TAM / 2 < width / 2 ? MARGEN : width - TAM - MARGEN, y: Math.min(Math.max(y0, 80), height - TAM - 90) };
      ultimaPos.current = destino;
      Animated.spring(pos, { toValue: destino, useNativeDriver: false, friction: 7 }).start();
    },
  }), [width, height, mini, destacada, arrastrando]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!destacada) return null;

  const angosta = width < 600;
  const ancho = angosta ? width - 24 : 360;
  const alto = Math.min(height * (angosta ? 0.55 : 0.7), 520);
  const { x: bx, y: by } = ultimaPos.current;
  const aLaDerecha = bx > width / 2;
  const limitar = (v, min, max) => Math.max(min, Math.min(v, max));
  // En pantallas anchas la ventanita se abre al costado de la burbuja; en el celular, arriba o abajo.
  const izquierda = angosta ? 12 : aLaDerecha ? bx - ancho - 12 : bx + TAM + 12;
  const arriba = angosta
    ? limitar(by > height / 2 ? by - alto - 12 : by + TAM + 12, 64, height - alto - 72)
    : limitar(by + TAM / 2 - alto / 2, 64, height - alto - 72);
  const recientes = conActividad.slice(0, 6);

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {mini && visible ? (
        <View style={[s.ventana, { width: ancho, height: alto, left: izquierda, top: arriba }]}>
          <View style={s.cabecera}>
            <ConvAvatar info={info} size={30} />
            <Text style={s.cabeceraTitulo} numberOfLines={1}>{info.titulo}</Text>
            <Pressable onPress={() => { setMini(null); navRef.navigate('Sala', { cid: destacada.id }); }} hitSlop={8} accessibilityLabel="Abrir en pantalla completa"><Ionicons name="expand-outline" size={20} color="#fff" /></Pressable>
            <Pressable onPress={() => setMini(null)} hitSlop={8} accessibilityLabel="Cerrar ventanita"><Ionicons name="remove" size={24} color="#fff" /></Pressable>
          </View>
          {recientes.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips} contentContainerStyle={{ gap: 8, paddingHorizontal: 10, alignItems: 'center' }}>
              {recientes.map((c) => {
                const i = presentar(c, user.uid, usuarios);
                return (
                  <Pressable key={c.id} onPress={() => setMini(c.id)} accessibilityLabel={`Cambiar a ${i.titulo}`} style={[s.chip, c.id === destacada.id && s.chipOn]}>
                    <ConvAvatar info={i} size={26} />
                    {noLeida(c) ? <View style={s.chipPunto} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
          <ChatRoom cid={destacada.id} compacto />
        </View>
      ) : null}

      {arrastrando ? (
        <View pointerEvents="none" style={[s.cerrar, { left: zonaCerrar.x - 30, top: zonaCerrar.y - 30 }, sobreCerrar && s.cerrarOn]}>
          <Ionicons name="close" size={30} color="#fff" />
        </View>
      ) : null}

      <Animated.View
        {...pan.panHandlers}
        accessibilityRole="button"
        accessibilityLabel={`Chat con ${info.titulo}${totalNoLeidas ? `, ${totalNoLeidas} sin leer` : ''}`}
        style={[s.burbuja, { transform: [...pos.getTranslateTransform(), { scale: escala }] }, Platform.OS === 'web' && { cursor: arrastrando ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none' }]}
      >
        <View style={s.anillo}><ConvAvatar info={info} size={TAM - 6} /></View>
        {totalNoLeidas > 0 ? <View style={s.badge}><Text style={s.badgeTxt}>{totalNoLeidas > 9 ? '9+' : totalNoLeidas}</Text></View> : null}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  burbuja: { position: 'absolute', left: 0, top: 0, width: TAM, height: TAM, borderRadius: TAM / 2, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
  anillo: { width: TAM, height: TAM, borderRadius: TAM / 2, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, backgroundColor: colors.danger, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  badgeTxt: { color: '#fff', fontSize: 11, fontFamily: fonts.bold },
  ventana: { position: 'absolute', backgroundColor: colors.bg, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 12, borderWidth: 1, borderColor: colors.line },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.violetDark, paddingHorizontal: 12, paddingVertical: 10 },
  cabeceraTitulo: { flex: 1, color: '#fff', fontFamily: fonts.bold, fontSize: 15 },
  chips: { maxHeight: 44, minHeight: 44, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.line, flexGrow: 0 },
  chip: { padding: 2, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
  chipOn: { borderColor: colors.mint },
  chipPunto: { position: 'absolute', top: 0, right: 0, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.danger, borderWidth: 1.5, borderColor: '#fff' },
  cerrar: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(31,22,48,.65)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,.6)' },
  cerrarOn: { backgroundColor: colors.danger, transform: [{ scale: 1.2 }] },
});
