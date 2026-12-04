import { STORES, readAllData, replaceAllData } from './db.js';
export const BACKUP_FORMAT = 'power-backup';
export const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 100 * 1024 * 1024;

export function validateBackup(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Arquivo não reconhecido como backup do Power.');
  if (payload.format !== BACKUP_FORMAT) throw new Error('Este arquivo não é um backup válido do Power.');
  if (payload.schemaVersion !== BACKUP_VERSION) throw new Error('Versão de backup não compatível. Não alteramos seus dados.');
  if (!payload.data || typeof payload.data !== 'object') throw new Error('O backup não contém dados.');
  for (const store of STORES) {
    const records = payload.data[store] ?? (store === 'photos' || store === 'preferences' ? [] : undefined);
    if (!Array.isArray(records)) throw new Error('Coleção ausente ou inválida: ' + store);
    if (records.length > 50000) throw new Error('O backup contém registros demais em ' + store + '.');
    const ids = new Set();
    for (const record of records) {
      if (!record || typeof record !== 'object' || Array.isArray(record) || typeof record.id !== 'string' || !record.id.trim() || record.id.length > 128) throw new Error('Registro com identificador inválido em ' + store + '.');
      if (ids.has(record.id)) throw new Error('ID duplicado em ' + store + ': ' + record.id);
      ids.add(record.id);
      if (JSON.stringify(record).length > 12000000) throw new Error('Um registro excede o tamanho permitido.');
      validateRecord(store, record);
    }
  }
  return true;
}

function finiteRange(value, min, max, label, optional = false) {
  if (optional && (value === null || value === undefined)) return;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new Error(label + ' inválido no backup.');
}
function validDate(value, label) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) throw new Error('Data inválida em ' + label + '.');
}
function validateRecord(store, record) {
  if (store === 'routines') {
    if (typeof record.name !== 'string' || !record.name.trim() || record.name.length > 80) throw new Error('Nome de rotina inválido.');
    if (!Array.isArray(record.exerciseIds)) throw new Error('Lista de exercícios da rotina inválida.');
  }
  if (store === 'workouts') {
    if (typeof record.name !== 'string' || !record.name.trim() || record.name.length > 80) throw new Error('Nome de treino inválido.');
    validDate(record.date, 'treino');
    if (!Array.isArray(record.exercises) || record.exercises.length > 100) throw new Error('Exercícios do treino inválidos.');
    for (const exercise of record.exercises) {
      if (!exercise || typeof exercise.name !== 'string' || !Array.isArray(exercise.sets) || exercise.sets.length > 100) throw new Error('Entrada de exercício inválida.');
      for (const set of exercise.sets) {
        finiteRange(set.reps, 0, 1000, 'Repetições');
        finiteRange(set.loadKg, 0, 1000, 'Carga');
        finiteRange(set.bodyweightKg, 0, 500, 'Peso corporal', true);
      }
    }
  }
  if (store === 'cardio') {
    if (typeof record.type !== 'string' || !record.type.trim()) throw new Error('Modalidade de cardio inválida.');
    validDate(record.date, 'cardio');
    finiteRange(record.durationMin, 1, 1440, 'Duração do cardio');
    finiteRange(record.distanceKm, 0, 1000, 'Distância', true);
    finiteRange(record.speedKmh, 0, 100, 'Velocidade', true);
  }
  if (store === 'mobility') {
    if (typeof record.name !== 'string' || !record.name.trim()) throw new Error('Nome da sessão de mobilidade inválido.');
    validDate(record.date, 'mobilidade');
    finiteRange(record.durationMin, 1, 600, 'Duração da mobilidade');
  }
  if (store === 'measurements') {
    validDate(record.date, 'medidas');
    for (const [key, min, max] of [['weightKg',1,500],['heightCm',50,260],['bodyFatPct',1,75],['chestCm',1,250],['waistCm',1,250],['hipCm',1,250],['shoulderCm',1,250],['armCm',1,100],['forearmCm',1,100],['thighCm',1,150],['calfCm',1,100],['neckCm',1,100]]) finiteRange(record[key], min, max, key, true);
  }
  if (store === 'photos') {
    if (typeof record.dataUrl !== 'string' || !record.dataUrl.startsWith('data:image/')) throw new Error('Imagem inválida no backup.');
    if (record.dataUrl.length > 11000000) throw new Error('Imagem grande demais no backup.');
  }
  if (store === 'hiit') {
    if (typeof record.name !== 'string' || !record.name.trim()) throw new Error('Nome do protocolo HIIT inválido.');
    finiteRange(record.rounds, 1, 100, 'Repetições do HIIT');
    finiteRange(record.workSeconds, 5, 3600, 'Intervalo de trabalho');
    finiteRange(record.restSeconds, 5, 3600, 'Intervalo de descanso');
  }
}
export async function createBackup() {
  const payload = {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_VERSION,
    appVersion: '0.2.0',
    exportedAt: new Date().toISOString(),
    data: await readAllData()
  };
  validateBackup(payload);
  return payload;
}
export async function restoreBackup(payload) {
  validateBackup(payload);
  const normalized = { ...payload.data };
  for (const store of STORES) if (!Array.isArray(normalized[store])) normalized[store] = [];
  await replaceAllData(normalized);
}
export function downloadBackup(payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'power-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function readBackupFile(file) {
  if (!file || file.size > MAX_BACKUP_BYTES) throw new Error('Arquivo ausente ou maior que 20 MB.');
  const text = await file.text();
  let payload;
  try { payload = JSON.parse(text); } catch { throw new Error('O arquivo não contém JSON válido.'); }
  validateBackup(payload);
  return payload;
}
