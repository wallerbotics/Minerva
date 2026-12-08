// Modelo de chats de Minerva (Firestore, sin Cloud Storage):
//  conversations/{cid}            { tipo, nombre, miembros[], creado, ultimo{texto,uid,nombre,creado}, libro? }
//  conversations/{cid}/mensajes/{mid}  { texto? | imagen?, uid, nombre, creado }
// tipo: 'publico' (Club general, id "general"), 'libro' (sala de un libro, id "libro_<slug>"),
//       'privado' (id "<uidA>_<uidB>" ordenados) o 'grupo'.
import { addDoc, arrayUnion, collection, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'libro';

export const idPrivado = (a, b) => [a, b].sort().join('_');
export const idLibro = (titulo) => `libro_${slug(titulo)}`;

export async function asegurarGeneral(uid) {
  const ref = doc(db, 'conversations', 'general');
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { tipo: 'publico', nombre: 'Club general', miembros: [uid], creado: serverTimestamp(), ultimo: null });
  } else if (!(snap.data().miembros || []).includes(uid)) {
    await updateDoc(ref, { miembros: arrayUnion(uid) });
  }
  return 'general';
}

export async function abrirPrivado(uid, otro) {
  const cid = idPrivado(uid, otro);
  const ref = doc(db, 'conversations', cid);
  const snap = await getDoc(ref).catch(() => null);
  if (!snap || !snap.exists()) {
    await setDoc(ref, { tipo: 'privado', nombre: null, miembros: [uid, otro].sort(), creado: serverTimestamp(), ultimo: null });
  }
  return cid;
}

export async function crearGrupo(uid, nombre, miembros) {
  const ref = await addDoc(collection(db, 'conversations'), {
    tipo: 'grupo', nombre: nombre.trim().slice(0, 60), miembros: Array.from(new Set([uid, ...miembros])), creado: serverTimestamp(), ultimo: null,
  });
  return ref.id;
}

export async function unirseASalaDeLibro(uid, titulo) {
  const cid = idLibro(titulo);
  const ref = doc(db, 'conversations', cid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { tipo: 'libro', nombre: titulo.slice(0, 80), libro: titulo.slice(0, 80), miembros: [uid], creado: serverTimestamp(), ultimo: null });
  } else if (!(snap.data().miembros || []).includes(uid)) {
    await updateDoc(ref, { miembros: arrayUnion(uid) });
  }
  return cid;
}

export async function unirse(cid, uid) {
  await updateDoc(doc(db, 'conversations', cid), { miembros: arrayUnion(uid) });
}

export async function enviar(cid, user, contenido) {
  const nombre = user.displayName || 'Lector';
  await addDoc(collection(db, 'conversations', cid, 'mensajes'), { ...contenido, uid: user.uid, nombre, creado: serverTimestamp() });
  const resumen = contenido.imagen ? '📷 Imagen' : contenido.texto.slice(0, 120);
  await updateDoc(doc(db, 'conversations', cid), { ultimo: { texto: resumen, uid: user.uid, nombre, creado: serverTimestamp() } }).catch(() => {});
}

/** Nombre y foto a mostrar para una conversación, según quién la mira. */
export function presentar(conv, uid, usuarios) {
  if (conv.tipo === 'privado') {
    const otro = (conv.miembros || []).find((m) => m !== uid) || uid;
    const p = usuarios[otro] || {};
    return { titulo: p.nombre || 'Lector', foto: p.avatar || null, icono: null, otro, leyendo: p.leyendo || null };
  }
  if (conv.tipo === 'publico') return { titulo: conv.nombre || 'Club general', icono: 'people', color: '#5b16b0' };
  if (conv.tipo === 'libro') return { titulo: conv.nombre, icono: 'book', color: '#1fae73', subtitulo: 'Sala del libro' };
  return { titulo: conv.nombre || 'Grupo', icono: 'chatbubbles', color: '#e0739f', subtitulo: `${(conv.miembros || []).length} miembros` };
}

export const ms = (t) => (t && t.toMillis ? t.toMillis() : t instanceof Date ? t.getTime() : 0);
