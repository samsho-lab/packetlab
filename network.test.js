import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from './network.js';

test('loss-free link delivers every packet once without retries', () => {
  const result = simulate({ loss: 0 });
  assert.equal(result.complete, true); assert.equal(result.delivered, 40);
  assert.equal(result.transmissions, 40); assert.equal(result.duplicates, 0);
});
test('lossy links eventually deliver and retry', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const result = simulate({ loss: 0.4, seed, maxTicks: 10000 });
    assert.equal(result.complete, true); assert.ok(result.retransmissions > 0);
    assert.equal(result.delivered, result.acknowledged);
  }
});
test('all loss terminates at the configured budget', () => {
  const result = simulate({ loss: 1, maxTicks: 100 });
  assert.equal(result.complete, false); assert.equal(result.ticks, 100);
  assert.equal(result.delivered, 0);
});
test('same seed reproduces the entire trace', () => {
  assert.deepEqual(simulate({ seed: 71 }), simulate({ seed: 71 }));
});
test('larger window improves fixed-delay loss-free throughput', () => {
  assert.ok(simulate({ loss: 0, window: 8 }).ticks < simulate({ loss: 0, window: 1 }).ticks);
});
test('in-flight packets respect sender window', () => {
  const result = simulate({ loss: 0.35, window: 3 });
  assert.ok(result.timeline.every(row => row.inFlight <= 3));
});
test('invalid parameters are rejected', () => {
  for (const options of [{ loss: 2 }, { window: 0 }, { count: -1 }, { seed: NaN }]) assert.throws(() => simulate(options));
});
