import { Platform } from 'react-native';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getAuth, browserLocalPersistence, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// La configuración web de Firebase es pública por diseño: la seguridad la dan las reglas de Firestore.
const firebaseConfig = {
  apiKey: 'AIzaSyD33v7nCUTB9_J0UANMHIHUzQFbpNwaojk',
  authDomain: 'minerva-71d8d.firebaseapp.com',
  projectId: 'minerva-71d8d',
  storageBucket: 'minerva-71d8d.firebasestorage.app',
  messagingSenderId: '566501806925',
  appId: '1:566501806925:web:f8534a6f6f8afc46271d04',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let auth;
try {
  auth = initializeAuth(app, {
    persistence: Platform.OS === 'web' ? browserLocalPersistence : getReactNativePersistence(AsyncStorage),
  });
} catch {
  auth = getAuth(app);
}

export { app, auth };
export const db = getFirestore(app);
