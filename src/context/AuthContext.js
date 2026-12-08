import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut } from 'firebase/auth';
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

const AuthContext = createContext(null);

const MENSAJES = {
  'auth/invalid-email': 'El correo no es válido.',
  'auth/missing-password': 'Ingresá tu contraseña.',
  'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
  'auth/email-already-in-use': 'Ese correo ya tiene una cuenta.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/too-many-requests': 'Demasiados intentos. Probá de nuevo en unos minutos.',
  'auth/network-request-failed': 'Sin conexión. Revisá tu internet.',
};
export const mensajeDeError = (e) => MENSAJES[e && e.code] || 'Algo salió mal. Probá de nuevo.';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = cargando
  const [perfil, setPerfil] = useState(null);

  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u || null)), []);

  useEffect(() => {
    if (!user) { setPerfil(null); return undefined; }
    return onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) { setPerfil(snap.data()); return; }
      // Cuentas creadas antes de Minerva 2.0 no tienen perfil público: se crea al entrar.
      setPerfil(null);
      if (!snap.metadata.hasPendingWrites) {
        const nombre = (user.displayName || (user.email || 'Lector').split('@')[0]).slice(0, 60);
        setDoc(doc(db, 'users', user.uid), { nombre, avatar: null, creado: serverTimestamp() }).catch(() => {});
      }
    }, () => setPerfil(null));
  }, [user]);

  const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);

  const registrar = async ({ nombre, email, password, avatar }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: nombre.trim() });
    await setDoc(doc(db, 'users', cred.user.uid), { nombre: nombre.trim(), avatar: avatar || null, creado: serverTimestamp() });
    setUser({ ...cred.user, displayName: nombre.trim() });
  };

  const actualizarPerfil = async (cambios) => {
    if (!user) return;
    if (cambios.nombre) await updateProfile(auth.currentUser, { displayName: cambios.nombre });
    await setDoc(doc(db, 'users', user.uid), cambios, { merge: true });
  };

  const salir = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, perfil, login, registrar, actualizarPerfil, salir }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
