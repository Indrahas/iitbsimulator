// wait for the page, then load the test helpers
export async function ready() {
  const t0 = performance.now();
  while (!window.campus && performance.now() - t0 < 25000) await new Promise((r) => setTimeout(r, 200));
  if (!window.init) {
    await import('/tests/helpers/drive.js?' + Date.now());
  }
  init();
  return +((performance.now() - t0) / 1000).toFixed(1);
}
