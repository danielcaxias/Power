import { STORES, readAllData, replaceAllData } from './db.js';
export const BACKUP_FORMAT = 'power-backup';
export const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

export function validateBackup(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Arquivo não reconhecido como backup do Power.');
  if (payload.format !== BACKUP_FORMAT) throw new Error('Este arquivo não é um backup válido do Power.');
  if (payload.schemaVersion !== BACKUP_VERSION) throw new Error('Versão de backup não compatível. Não alteramos seus dados.');
  if (!payload.data || typeof payload.data !== 'object') throw new Error('O backup não contém dados.');
  for (const store of STORES) {
    const records = payload.data[store];
    if (!Array.isArray(records)) throw new Error('Coleção ausente ou inválida: ' + store);
    if (records.length > 50000) throw new Error('O backup contém registros demais em ' + store + '.');
    const ids = new Set();
    for (const record of records) {
      if (!record || typeof record !== 'object' || Array.isArray(record) || typeof record.id !== 'string' || !record.id.trim() || record.id.length > 128) throw new Error('Registro com identificador inválido em ' + store + '.');
      if (ids.has(record.id)) throw new Error('ID duplicado em ' + store + ': ' + record.id);
      ids.add(record.id);
      if (JSON.stringify(record).length > 1000000) throw new Error('Um registro excede o tamanho permitido.');
    }
  }
  return true;
}

export async function createBackup() {
  return {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_VERSION,
    appVersion: '0.1.0',
    exportedAt: new Date().toISOString(),
    data: await readAllData()
  };
}
export async function restoreBackup(payload) {
  validateBackup(payload);
  await replaceAllData(payload.data);
}
export function downloadBackup(payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'power-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  link.click();
  URL.revokeObjectURL(url);
}
export async function readBackupFile(file) {
  if (!file || file.size > MAX_BACKUP_BYTES) throw new Error('Arquivo ausente ou maior que 20 MB.');
  const text = await file.text();
  let payload;
  try { payload = JSON.parse(text); } catch { throw new Error('O arquivo não contém JSON válido.'); }
  validateBackup(payload);
  return payload;
}
