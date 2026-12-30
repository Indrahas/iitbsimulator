await (await import('/tests/helpers/ready.js')).ready();
const IN = await import('/js/inside.js'),
  K = await import('/js/kit.js'),
  C = campus;
for (let i = 0; i < 60; i++) C.step(1 / 60);
return JSON.stringify({
  light: IN.lightStats,
  lost: K.lettering.lost,
  unsure: K.UNSURE.length,
  people: C.life.folk.all.length,
  prof: C.life.folk.all.filter((a) => a.prof).length,
  places: IN.PLACES.length,
  cars: Object.keys(C.props || {}).join(),
  failed: performance
    .getEntriesByType('resource')
    .filter((r) => r.responseStatus >= 400 && !r.name.endsWith('/api/chat')) // the test server has no chat
    .map((r) => r.name),
});
