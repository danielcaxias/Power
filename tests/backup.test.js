import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBackup, BACKUP_FORMAT, BACKUP_VERSION } from '../src/core/backup.js';
import { STORES } from '../src/core/db.js';
const valid = () => ({format:BACKUP_FORMAT,schemaVersion:BACKUP_VERSION,data:Object.fromEntries(STORES.map(store=>[store,[]]))});
test('aceita backup válido vazio',()=>assert.equal(validateBackup(valid()),true));
test('recusa formato desconhecido',()=>assert.throws(()=>validateBackup({format:'other'}),/não é um backup válido/));
test('recusa versão não suportada sem alterar dados',()=>assert.throws(()=>validateBackup({...valid(),schemaVersion:99}),/não compatível/));
test('recusa coleção ausente',()=>{const value=valid();delete value.data.workouts;assert.throws(()=>validateBackup(value),/Coleção ausente/);});
test('recusa IDs duplicados',()=>{const value=valid();value.data.routines=[{id:'x',name:'Rotina A',exerciseIds:[]},{id:'x',name:'Rotina B',exerciseIds:[]}];assert.throws(()=>validateBackup(value),/ID duplicado/);});
test('recusa registro sem ID',()=>{const value=valid();value.data.cardio=[{type:'corrida'}];assert.throws(()=>validateBackup(value),/identificador inválido/);});

test('recusa série com carga fora do intervalo',()=>{const value=valid();value.data.workouts=[{id:'w1',name:'Upper',date:'2026-12-04T10:00:00.000Z',exercises:[{name:'Supino',sets:[{reps:10,loadKg:5000}]}]}];assert.throws(()=>validateBackup(value),/Carga inválido/);});
test('aceita treino com séries válidas',()=>{const value=valid();value.data.workouts=[{id:'w1',name:'Upper',date:'2026-12-04T10:00:00.000Z',exercises:[{name:'Supino',sets:[{reps:10,loadKg:50}]}]}];assert.equal(validateBackup(value),true);});
test('recusa cardio sem duração válida',()=>{const value=valid();value.data.cardio=[{id:'c1',type:'Corrida',date:'2026-12-04T10:00:00.000Z',durationMin:0}];assert.throws(()=>validateBackup(value),/Duração do cardio inválido/);});
