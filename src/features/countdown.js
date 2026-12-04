export function createCountdown({ onTick = () => {}, onComplete = () => {} } = {}) {
  let interval = null;
  let endsAt = 0;
  let remaining = 0;
  function clear() { if (interval !== null) clearInterval(interval); interval = null; }
  function tick() {
    remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    onTick(remaining);
    if (remaining <= 0) { clear(); onComplete(); }
  }
  return {
    start(seconds) {
      clear();
      remaining = Math.max(0, Math.floor(Number(seconds) || 0));
      endsAt = Date.now() + remaining * 1000;
      tick();
      if (remaining > 0) interval = setInterval(tick, 250);
    },
    stop() { clear(); remaining = 0; onTick(0); },
    getRemaining() { return remaining; }
  };
}
