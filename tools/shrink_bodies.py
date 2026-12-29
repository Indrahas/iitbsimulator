"""Rewrites data/bodies.json so that it travels about a third smaller: python3 tools/shrink_bodies.py
Positions, normals and corners are stored as steps from the one before, high and low bytes apart. js/bodies.js undoes it.
tools/sculpt/packup.py writes the plain form, so run this after it. A file that is already shrunk is left alone."""
import base64, json, pathlib
import numpy as np

f = pathlib.Path(__file__).parent.parent / 'data/bodies.json'
d = json.loads(f.read_text())
if d.get('steps'):
    raise SystemExit('Already done')
b = base64.b64decode(d['d'])
V, T = d['nv'], d['nt']
step16 = lambda a: np.diff(a.astype('i4'), axis=0, prepend=0).astype('<i2')
def planes(a):  # one column after the other, zigzag, low bytes then high bytes
    out = b''
    for k in range(a.shape[1]):
        v = a[:, k].astype('i4')
        z = (((v << 1) ^ (v >> 15)) & 0xFFFF).astype('<u2').view('u1').reshape(-1, 2)
        out += z[:, 0].tobytes() + z[:, 1].tobytes()
    return out
p = np.frombuffer(b, '<i2', V * 3).reshape(-1, 3)
t = np.frombuffer(b, '<u2', T * 3, V * 6).reshape(-1, 3).astype('i4')
n = np.frombuffer(b, 'i1', V * 3, V * 6 + T * 6).reshape(-1, 3)
q = np.stack([np.diff(t[:, 0], prepend=0), t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]], 1).astype('<i2')
rest = b[V * 6 + T * 6 + V * 3:]
o = planes(step16(p)) + planes(q) + b''.join(np.diff(n[:, k].astype('i4'), prepend=0).astype('i1').tobytes() for k in range(3)) + rest
assert len(o) == len(b)
d['d'] = base64.b64encode(o).decode()
d['steps'] = 1
f.write_text(json.dumps(d, separators=(',', ':')))
print(f.stat().st_size, 'bytes: put this number in FILES in js/core.js')
