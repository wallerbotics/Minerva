import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { asegurarGeneral, ms } from '../lib/chat';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { user } = useAuth();
  const [conversaciones, setConversaciones] = useState(null);
  const [vistos, setVistos] = useState({});
  const [mini, setMini] = useState(null); // cid abierto en la burbuja
  const [burbujaOculta, setBurbujaOculta] = useState(false);
  const clave = `minerva:vistos:${user.uid}`;

  useEffect(() => { AsyncStorage.getItem(clave).then((r) => r && setVistos(JSON.parse(r))).catch(() => {}); }, [clave]);
  useEffect(() => { asegurarGeneral(user.uid).catch(() => {}); }, [user.uid]);

  useEffect(() => onSnapshot(query(collection(db, 'conversations'), where('miembros', 'array-contains', user.uid)), (snap) => {
    const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    lista.sort((a, b) => (ms(b.ultimo && b.ultimo.creado) || ms(b.creado)) - (ms(a.ultimo && a.ultimo.creado) || ms(a.creado)));
    setConversaciones(lista);
  }, () => setConversaciones([])), [user.uid]);

  // Se guarda el mayor entre la hora local y la del último mensaje, por si el reloj del dispositivo atrasa.
  const marcarVista = useCallback((cid, ultimoMs = 0) => {
    setVistos((v) => {
      const n = { ...v, [cid]: Math.max(Date.now(), ultimoMs, v[cid] || 0) };
      AsyncStorage.setItem(clave, JSON.stringify(n)).catch(() => {});
      return n;
    });
  }, [clave]);

  const noLeida = useCallback((c) => !!(c.ultimo && c.ultimo.uid !== user.uid && ms(c.ultimo.creado) > (vistos[c.id] || 0)), [vistos, user.uid]);
  const totalNoLeidas = useMemo(() => (conversaciones || []).filter(noLeida).length, [conversaciones, noLeida]);

  // Si llega un mensaje nuevo, la burbuja vuelve a aparecer.
  useEffect(() => { if (totalNoLeidas > 0) setBurbujaOculta(false); }, [totalNoLeidas]);

  const value = { conversaciones, noLeida, totalNoLeidas, marcarVista, mini, setMini, burbujaOculta, setBurbujaOculta };
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export const useChats = () => useContext(ChatContext);
