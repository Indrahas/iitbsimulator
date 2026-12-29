await (await import('/tests/helpers/ready.js')).ready();
await import('/tests/helpers/inside.js');
await import('/tests/helpers/walk.js');
campus.setHour(10.5);
let sd = 11;
const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
return [
  ['atrium', 281, 180, 55.3, 25],
  ['new stair', 279.5, 172, 57, 8],
  ['landing', 279.5, 169, 58.2, 8],
  ['bridge room', 279, 162, 61.1, 14],
  ['lobby', 235, 39, 57.9, 18],
  ['gratitude', 242, 50, 57.9, 14],
  ['porch', 225, 37, 57.5, 14],
  ['cafe yard', 312, 147, 55.8, 16],
  ['foyer base', 306, 123.5, 55.9, 10],
  ['big tree', 320, 136, 56.2, 8],
]
  .map(([n, x, z, y, r]) => {
    const q = prowl(x, z, y, 22, { r, R, lens: 1 });
    return [
      n,
      'wall',
      q.inWall,
      'cam',
      q.camIn,
      'drop',
      q.drop,
      'nan',
      q.nan,
      'cells',
      q.cells,
      JSON.stringify(q.levels),
      JSON.stringify(q.where.slice(0, 2)),
    ].join(' ');
  })
  .join('\n');
