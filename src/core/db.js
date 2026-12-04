const DB_NAME = 'power-local';
const DB_VERSION = 2;
export const STORES = ['routines', 'workouts', 'cardio', 'mobility', 'measurements', 'hiit', 'preferences', 'photos'];
let dbPromise;

function openDatabase() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      for (const store of STORES) {
        if (!database.objectStoreNames.contains(store)) database.createObjectStore(store, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Feche outras abas do Power para atualizar o armazenamento.'));
  });
  return dbPromise;
}

export async function getAll(store) {
  assertStore(store);
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(store, 'readonly').objectStore(store).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function put(store, record) {
  assertStore(store);
  if (!record || typeof record.id !== 'string') throw new TypeError('Registro sem identificador válido.');
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Não foi possível salvar o registro.'));
  });
}

export async function remove(store, id) {
  assertStore(store);
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Não foi possível excluir o registro.'));
  });
}

export async function readAllData() {
  const entries = await Promise.all(STORES.map(async store => [store, await getAll(store)]));
  return Object.fromEntries(entries);
}

export async function replaceAllData(data) {
  for (const store of STORES) {
    if (!Array.isArray(data[store])) throw new TypeError('Backup inválido: coleção ' + store + ' ausente.');
  }
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES, 'readwrite');
    for (const store of STORES) {
      const objectStore = tx.objectStore(store);
      objectStore.clear();
      for (const item of data[store]) objectStore.put(item);
    }
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('A restauração foi cancelada. Os dados anteriores foram preservados.'));
  });
}
function assertStore(store) {
  if (!STORES.includes(store)) throw new TypeError('Coleção de dados desconhecida.');
}
