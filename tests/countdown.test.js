import test from 'node:test';
import assert from 'node:assert/strict';
import { createCountdown } from '../src/features/countdown.js';

test('timer de zero segundos conclui imediatamente', () => {
  const ticks=[]; let completed=0;
  const timer=createCountdown({onTick:value=>ticks.push(value),onComplete:()=>completed++});
  timer.start(0);
  assert.deepEqual(ticks,[0]);
  assert.equal(completed,1);
  assert.equal(timer.getRemaining(),0);
});
test('parar o timer zera o valor restante', () => {
  const ticks=[];
  const timer=createCountdown({onTick:value=>ticks.push(value)});
  timer.start(30);
  timer.stop();
  assert.equal(timer.getRemaining(),0);
  assert.equal(ticks.at(-1),0);
});
