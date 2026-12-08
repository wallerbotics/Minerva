// Biblioteca personal en el teléfono: los PDF se copian a la carpeta de la app.
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

const clave = (uid) => `minerva:biblioteca:${uid}`;
const carpeta = (uid) => `${FileSystem.documentDirectory}biblioteca/${uid}/`;

async function leer(uid) {
  const raw = await AsyncStorage.getItem(clave(uid));
  return raw ? JSON.parse(raw) : [];
}
const guardar = (uid, lista) => AsyncStorage.setItem(clave(uid), JSON.stringify(lista));

export async function listar(uid) {
  const lista = await leer(uid);
  return lista.sort((a, b) => (b.ultimaLectura || b.agregado) - (a.ultimaLectura || a.agregado));
}

export async function agregar(uid, asset) {
  await FileSystem.makeDirectoryAsync(carpeta(uid), { intermediates: true }).catch(() => {});
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const destino = `${carpeta(uid)}${id}.pdf`;
  await FileSystem.copyAsync({ from: asset.uri, to: destino });
  const libro = {
    id, uid, uri: destino,
    nombre: (asset.name || 'Documento.pdf').replace(/\.pdf$/i, ''),
    tamano: asset.size || 0,
    agregado: Date.now(),
    ultimaLectura: null,
  };
  await guardar(uid, [libro, ...(await leer(uid))]);
  return libro;
}

export async function abrir(id, uid) {
  const lista = await leer(uid);
  const libro = lista.find((l) => l.id === id);
  if (!libro) throw new Error('No se encontró el libro.');
  libro.ultimaLectura = Date.now();
  await guardar(uid, lista);
  return libro;
}

export async function borrar(id, uid) {
  const lista = await leer(uid);
  const libro = lista.find((l) => l.id === id);
  if (libro) await FileSystem.deleteAsync(libro.uri, { idempotent: true });
  await guardar(uid, lista.filter((l) => l.id !== id));
}
