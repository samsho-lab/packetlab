export function simulate({ count = 40, window = 5, loss = 0.2, delay = 3, timeout = 12, seed = 7, maxTicks = 100000 } = {}) {
  if (![count, window, delay, timeout, maxTicks].every(Number.isSafeInteger) ||
      count < 1 || window < 1 || delay < 1 || timeout < 1 || maxTicks < 1 ||
      count > 10000 || window > 10000 || maxTicks > 1000000 ||
      !Number.isFinite(loss) || loss < 0 || loss > 1 || !Number.isSafeInteger(seed)) {
    throw new Error('Invalid network parameters');
  }
  let state = seed >>> 0;
  const random = () => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; };
  const pending = new Map(), received = new Set(), acked = new Set(), events = new Map(), timeline = [];
  let next = 0, base = 0, transmissions = 0, dropped = 0, duplicates = 0, now = 0;
  function send(kind, id) {
    if (kind === 'data') transmissions++;
    if (random() < loss) { dropped++; return; }
    const at = now + delay + Math.floor(random() * delay);
    if (!events.has(at)) events.set(at, []);
    events.get(at).push({ kind, id });
  }
  for (now = 0; now < maxTicks; now++) {
    for (const event of events.get(now) || []) {
      if (event.kind === 'data') {
        if (received.has(event.id)) duplicates++;
        received.add(event.id);
        send('ack', event.id);
      } else {
        acked.add(event.id); pending.delete(event.id);
      }
    }
    events.delete(now);
    while (acked.has(base)) base++;
    for (const [id, lastSent] of pending) {
      if (now - lastSent >= timeout) { send('data', id); pending.set(id, now); }
    }
    while (next < count && next < base + window) {
      send('data', next); pending.set(next, now); next++;
    }
    if (timeline.length < 5000) timeline.push({ tick: now, delivered: received.size, acknowledged: acked.size, inFlight: pending.size });
    if (acked.size === count) break;
  }
  return { complete: acked.size === count, ticks: Math.min(now + 1, maxTicks), transmissions,
    retransmissions: transmissions - next, dropped, duplicates, delivered: received.size,
    acknowledged: acked.size, timeline, timelineTruncated: now >= 5000 };
}
