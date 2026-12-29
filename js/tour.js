// The first minute: small steps that tick themselves off as you do them. It never blocks anything and can be skipped at any time.
const KEY = 'iitb-campus-toured';
const remember = () => {
  try {
    localStorage.setItem(KEY, '1');
  } catch {}
};
export const toured = () => {
  try {
    return !!localStorage.getItem(KEY);
  } catch {
    return false;
  }
};
// did: what the visitor has done so far, counted by main.js
const STEPS = (touch) => [
  {
    h: 'Look around',
    p: touch
      ? 'Slide a finger anywhere on the <b>right side</b> of the screen.'
      : 'Move the <b>mouse</b>. Click once and it stays with the game.',
    ok: (d) => d.turned > 1.2,
  },
  {
    h: 'Move',
    p: touch ? 'Left thumb on the <b>stick</b>. Push it to the edge to run.' : '<b>W A S D</b> to walk, hold <b>Shift</b> to run.',
    ok: (d) => d.walked > 5,
  },
  { h: 'Jump', p: touch ? 'Tap the <b>arrow</b>, bottom right.' : 'Press <b>Space</b>.', ok: (d) => d.jumped > 0 },
  {
    h: 'Do things',
    p: `Go near a parked cycle, a person or a big tree. A <b>blue button</b> says what you can do.${touch ? ' Tap it.' : ' Press <b>E</b>.'}`,
    ok: (d) => d.acted > 0,
  },
  {
    h: 'Everything else',
    p: touch
      ? 'Tap <b>Controls</b>, top left: cycle, tum-tum, drone, map, time of day, monsoon and the missions.'
      : 'The keys are at the <b>bottom left</b>, and <b>H</b> hides them. Press <b>Esc</b> for time of day, monsoon and the missions.',
    ok: (d) => d.menu > 0,
  },
  {
    h: 'Good to know',
    p: '<b>Do</b> talk to people, ride the cow, climb trees, swim in the lake.<br /><b>Don’t</b> pick a fight near a watchman, or expect anybody to stay when you arrive on a leopard.',
  },
];
export function makeTour({ box, touch, did, onEnd }) {
  const steps = STEPS(touch),
    $ = (q) => box.querySelector(q),
    next = $('#tournext'),
    skip = $('#tourskip'),
    dots = $('#tourdots');
  let i = -1,
    done = 0,
    from = null,
    first = null;
  const since = (q) => Object.fromEntries(Object.keys(did).map((k) => [k, did[k] - q[k]]));
  const label = (b, t, k) => (b.innerHTML = t + (touch ? '' : `<kbd>${k}</kbd>`));
  const show = () => {
    const s = steps[i],
      last = i === steps.length - 1;
    done = 0;
    from = { ...did };
    box.classList.remove('ok');
    $('h2').textContent = s.h;
    $('p').innerHTML = s.p;
    label(next, last ? 'Got it' : 'Next', 'Enter');
    label(skip, 'Skip the tour', 'X');
    skip.hidden = last;
    dots.innerHTML = steps.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('');
    box.hidden = false;
  };
  const T = {
    get on() {
      return i >= 0;
    },
    get step() {
      return i;
    },
    start() {
      first = { ...did };
      i = 0;
      show();
    },
    next() {
      if (i < 0) return;
      do i++;
      while (steps[i]?.ok?.(since(first))); // did it already, on their own
      if (i >= steps.length) T.end();
      else show();
    },
    end() {
      if (i < 0) return;
      i = -1;
      box.hidden = true;
      remember();
      onEnd?.();
    },
    tick(dt) {
      if (i < 0) return;
      if (done) {
        if ((done -= dt) <= 0) T.next();
        return;
      }
      const s = steps[i];
      if (!s.ok) return;
      if (s.ok(since(from))) {
        done = 0.9;
        box.classList.add('ok');
      }
    },
  };
  next.onclick = T.next;
  skip.onclick = T.end;
  return T;
}
