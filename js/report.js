// Report a problem: a form with a picture of what you see. It goes to the makers through /api/report where that is set up
// (see api/_report.mjs), and otherwise, or if you prefer, to a new issue on GitHub that is already filled in.
import { chip, lite, mobile } from './core.js';
const OPEN = false; // turn on once everybody can open the repository. Until then a report is shared by hand
const REPO = 'https://github.com/vineetgala/iitb-virtual-campus',
  KINDS = [
    ['broken', 'Something is broken', 'What happened? What did you do just before?', 'bug.yml'],
    ['place', 'A place looks wrong', 'What is different on the real campus? A photo helps a lot.', 'place.yml'],
    ['slow', 'It runs badly', 'When does it get slow? Which phone or computer is it?', 'bug.yml'],
    ['idea', 'I have an idea', 'What would you like to see?', 'idea.yml'],
    ['remove', 'Please take something out', 'What should go, and why?', 'place.yml'],
  ],
  errors = [];
addEventListener('error', (e) => e.message && errors.push(String(e.message).slice(0, 200)));
addEventListener('unhandledrejection', (e) => errors.push(String(e.reason?.message || e.reason).slice(0, 200)));
const $ = (i) => document.getElementById(i);
// view: draws a frame and gives the canvas. facts: lines about where you are
export function makeReport({ view, facts, opened, toast }) {
  const box = $('report'),
    say = (t) => ($('rnote').textContent = t);
  let shot = null, // the picture as a jpeg address
    direct = false,
    github = OPEN,
    busy = false;
  // everything becomes a jpeg of at most 1280 pixels, which also drops the place and time a phone hides in its photos
  const shrink = (img, w, h) => {
    const k = Math.min(1, 1280 / Math.max(w, h)),
      c = document.createElement('canvas');
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  };
  const show = (c) => {
    shot = c && c.toDataURL('image/jpeg', 0.82);
    $('rpic').hidden = !shot;
    if (shot) $('rimg').src = shot;
    $('rdrop').hidden = !shot;
    $('rpick').textContent = shot ? 'Use another picture' : 'Add a picture';
  };
  const take = async (f) => {
    if (!f || !/^image\//.test(f.type)) return;
    try {
      const b = await createImageBitmap(f);
      show(shrink(b, b.width, b.height));
      say('');
    } catch {
      say('This picture could not be opened. Try a JPEG or PNG.');
    }
  };
  const kind = () => KINDS.find((k) => k[0] === $('rkind').value);
  const about = () =>
    [
      ...facts(),
      `Screen: ${innerWidth} x ${innerHeight} at ${devicePixelRatio}`,
      `Graphics: ${chip || 'not given'}${lite ? ' (light version)' : ''}`,
      `Browser: ${navigator.userAgent}`,
      ...errors.slice(-3).map((e) => `Error: ${e}`),
    ].join('\n');
  const close = () => {
    if (box.contains(document.activeElement)) document.activeElement.blur(); // or the keys stay with the form
    box.hidden = true;
    say('');
  };
  $('rkind').innerHTML = KINDS.map((k) => `<option value="${k[0]}">${k[1]}</option>`).join('');
  $('rkind').onchange = () => ($('rwhat').placeholder = kind()[2]);
  $('reportx').onclick = close;
  $('rpick').onclick = () => $('rfile').click();
  $('rfile').onchange = (e) => (take(e.target.files[0]), (e.target.value = ''));
  $('rdrop').onclick = () => show(null);
  box.addEventListener('paste', (e) => {
    const f = [...(e.clipboardData?.files || [])].find((f) => /^image\//.test(f.type));
    if (f) {
      e.preventDefault();
      take(f);
    }
  });
  const text = () => {
    const t = $('rwhat').value.trim();
    if (t.length < 5) {
      say('Write a few words first.');
      $('rwhat').focus();
      return null;
    }
    return t;
  };
  $('rsend').onclick = async () => {
    const what = text();
    if (!what || busy) return;
    busy = $('rsend').disabled = true;
    say('Sending');
    try {
      const r = await fetch('/api/report', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind()[0], what, contact: $('rwho').value.trim(), about: about(), shot, web: $('rweb').value }),
      });
      if (!r.ok) throw r.status;
      $('rwhat').value = '';
      close();
      toast('<strong>Sent. Thank you!</strong>Somebody will look at it.');
    } catch (e) {
      say(
        e === 429
          ? 'That is a lot of reports in a short time. Try again in a minute.'
          : 'It could not be sent. The other button works too.',
      );
    }
    busy = $('rsend').disabled = false;
  };
  // the share sheet of the phone with text and picture, or the text copied and the picture saved
  const share = async (what) => {
    const t = `${kind()[1]}: ${what}\n\n${about()}`;
    try {
      const files = shot ? [new File([await (await fetch(shot)).blob()], 'iitb-campus.jpg', { type: 'image/jpeg' })] : [];
      if (mobile && navigator.canShare?.({ text: t, files })) {
        await navigator.share({ text: t, files });
        return say('Thank you!');
      }
      await navigator.clipboard.writeText(t);
      if (shot) Object.assign(document.createElement('a'), { href: shot, download: 'iitb-campus.jpg' }).click();
      say(`The text is copied${shot ? ' and the picture is saved' : ''}. Send it to the person who gave you the link.`);
    } catch (e) {
      if (e?.name !== 'AbortError') say('That did not work here. Take a screenshot of this form and send that.');
    }
  };
  $('rgit').onclick = async () => {
    const what = text();
    if (!what) return;
    if (!github) return share(what);
    const [, name, , form] = kind(),
      q = new URLSearchParams({
        template: form,
        title: what.split('\n')[0].slice(0, 70),
        what: `${what}`.slice(0, 3000),
        details: `${name}\n${about()}`,
      });
    // an address cannot carry a picture, so it goes to the clipboard. The new tab has to open in the same click
    let copied = Promise.resolve(false);
    if (shot && window.ClipboardItem)
      try {
        copied = navigator.clipboard
          .write([
            new ClipboardItem({
              'image/png': (async () => {
                const i = new Image();
                i.src = shot;
                await i.decode();
                return new Promise((r) => shrink(i, i.naturalWidth, i.naturalHeight).toBlob(r, 'image/png'));
              })(),
            }),
          ])
          .then(() => true)
          .catch(() => false);
      } catch {}
    const saved = await Promise.race([copied, new Promise((r) => setTimeout(() => r(false), 900))]);
    const a = document.createElement('a');
    a.href = `${REPO}/issues/new?${q}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.click();
    say(
      saved
        ? 'The picture is copied. Paste it into the form on GitHub.'
        : shot
          ? 'Add the picture on GitHub yourself: hold or right-click it here to save it.'
          : 'GitHub opens in a new tab.',
    );
    const l = Object.assign(document.createElement('a'), { href: a.href, target: '_blank', rel: 'noopener', textContent: 'Open GitHub' });
    $('rnote').append(' ', l);
  };
  return {
    get on() {
      return !box.hidden;
    },
    close,
    set github(v) {
      github = v;
    },
    open() {
      show(shrink(...view()));
      opened();
      box.hidden = false;
      $('rkind').onchange();
      $('rgit').textContent = github ? 'Continue on GitHub' : 'Share the report';
      $('rpub').textContent = github
        ? 'GitHub needs a free account, and everyone can read what you write there.'
        : 'Send it to the person who gave you the link.';
      $('rabout').textContent = about();
      if (!mobile) $('rwhat').focus(); // on a phone the keyboard would cover the form
      fetch('/api/report')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .then((j) => {
          direct = !!j?.on;
          $('rsend').hidden = $('rwhol').hidden = !direct;
          $('rgit').classList.toggle('go', !direct);
        });
    },
  };
}
