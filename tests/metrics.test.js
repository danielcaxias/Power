import test from 'node:test';
import assert from 'node:assert/strict';
import { workoutVolume, averageSpeed, sumDuration, filterByPeriod, muscleVolume } from '../src/domain/metrics.js';

test('calcula volume como carga vezes repetições', () => {
  assert.equal(workoutVolume({exercises:[{sets:[{reps:10,loadKg:20},{reps:8,loadKg:25}]}]}),400);
});
test('não conta carga corporal como carga externa ausente', () => {
  assert.equal(workoutVolume({exercises:[{sets:[{reps:12,loadKg:0}]}]}),0);
});
test('calcula velocidade média e rejeita entradas inválidas', () => {
  assert.equal(averageSpeed(2,20),6);
  assert.equal(averageSpeed(0,20),null);
});
test('soma duração numérica', () => {
  assert.equal(sumDuration([{durationMin:10},{durationMin:15}]),25);
});
test('filtra registros pelo período', () => {
  const now=new Date('2026-12-04T12:00:00Z');
  const rows=[{date:'2026-12-03T12:00:00Z'},{date:'2026-10-01T12:00:00Z'}];
  assert.equal(filterByPeriod(rows,30,now).length,1);
});
test('agrega séries por grupo muscular', () => {
  const result=muscleVolume([{exercises:[{muscle:'Peito',sets:[{},{},{}]},{muscle:'Costas',sets:[{}]}]}]);
  assert.deepEqual(result,{Peito:3,Costas:1});
});
