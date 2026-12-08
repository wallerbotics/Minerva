// Biblioteca personal en el navegador: los PDF se guardan en IndexedDB (no salen del dispositivo).
const DB = 'minerva';
const STORE = 'pdfs';

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: 'id' });
      store.createIndex('uid', 'uid');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(modo, fn) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, modo);
    const res = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(res && 'result' in res ? res.result : res);
    t.onerror = () => reject(t.error);
  });
}

const sinBlob = ({ blob, ...meta }) => meta;

export async function listar(uid) {
  const todos = await tx('readonly', (s) => s.index('uid').getAll(uid));
  return todos.map(sinBlob).sort((a, b) => (b.ultimaLectura || b.agregado) - (a.ultimaLectura || a.agregado));
}

export async function agregar(uid, asset) {
  const blob = asset.file || (await (await fetch(asset.uri)).blob());
  const libro = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    uid,
    nombre: (asset.name || 'Documento.pdf').replace(/\.pdf$/i, ''),
    tamano: blob.size,
    agregado: Date.now(),
    ultimaLectura: null,
    blob,
  };
  await tx('readwrite', (s) => s.put(libro));
  return sinBlob(libro);
}

export async function abrir(id) {
  const libro = await tx('readonly', (s) => s.get(id));
  if (!libro) throw new Error('No se encontró el libro.');
  libro.ultimaLectura = Date.now();
  await tx('readwrite', (s) => s.put(libro));
  return { ...sinBlob(libro), uri: URL.createObjectURL(libro.blob) };
}

export async function borrar(id) {
  await tx('readwrite', (s) => s.delete(id));
}
