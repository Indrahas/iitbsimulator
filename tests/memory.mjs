// Just enough of Redis for the tests of the chat
export function memory() {
  const all = new Map(),
    of = (k, d) => (all.has(k) || all.set(k, d), all.get(k)),
    C = {
      INCR: (k) => (all.set(k, +(all.get(k) || 0) + 1), all.get(k)),
      GET: (k) => all.get(k) ?? null,
      SET: (k, v) => (all.set(k, v), 'OK'),
      EXISTS: (k) => +all.has(k),
      EXPIRE: () => 1,
      LPUSH: (k, v) => of(k, []).unshift(v),
      LRANGE: (k, a, b) => of(k, []).slice(a, b + 1),
      LTRIM: (k, a, b) => (all.set(k, of(k, []).slice(a, b + 1)), 'OK'),
      LREM: (k, _, v) => (
        all.set(
          k,
          of(k, []).filter((x) => x !== v),
        ),
        1
      ),
      SADD: (k, v) => (of(k, new Set()).add(v), 1),
      SCARD: (k) => of(k, new Set()).size,
    };
  const db = async (...cmds) => cmds.map(([c, ...a]) => C[c](...a));
  db.all = all;
  return db;
}
