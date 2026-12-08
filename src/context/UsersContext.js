import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

// Perfiles públicos (nombre y foto) de los lectores del club, para mostrar avatares en el chat.
const UsersContext = createContext({});

export function UsersProvider({ children }) {
  const [usuarios, setUsuarios] = useState({});
  useEffect(() => onSnapshot(collection(db, 'users'), (snap) => {
    const m = {};
    snap.forEach((d) => { m[d.id] = d.data(); });
    setUsuarios(m);
  }, () => {}), []);
  return <UsersContext.Provider value={usuarios}>{children}</UsersContext.Provider>;
}

export const useUsuarios = () => useContext(UsersContext);
