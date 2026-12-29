// the picture gets lighter when it runs slowly, sharper again when it runs well, and is left alone where the device itself holds the speed at 30
window.requestAnimationFrame = () => 0;
const C = campus,
  run = (f, n) => {
    for (let i = 0; i < n; i++) C.pace(1 / f(C.level));
    return C.level;
  };
C.setLevel(0);
const slow = run((l) => 18 + l * 5, 45 * 40), // a weak chip: every step helps, until it is fast enough
  fine = run(() => 60, 45 * 90);
C.setLevel(0);
const capped = run(() => 30, 45 * 60); // power saving: nothing helps
const kept = localStorage.getItem('iitb-speed-full');
C.setLevel(0);
return { ok: slow >= 4 && fine < slow && capped === 0 && kept === '0', slow, fine, capped, kept };
