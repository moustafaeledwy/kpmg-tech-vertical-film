"""Mix: "Brand New Beginning" by Oman (Epidemic Sound, licensed by the user) + light foley from events.json → out/mix.wav. No voice.
The picture is cut to the track's grid (120 BPM, bars from 0.000 s). Foley stays under the music: soft whooshes on pans,
small clicks on reveals, low thumps on the numerals and the KPMG boxes.
python mix.py   (run core/render/events.mjs first)"""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.abspath(os.path.join(HERE, '../..')))
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add

rng = np.random.default_rng(31)
ev = json.load(open(os.path.join(HERE, 'events.json')))
DUR = ev['dur']
N = int(DUR * SR)

def snap(v=1.0):
    d = .05; tt = t_(d)
    return norm(hp(noise(d), 2000) * env_exp(d, .0015) + np.sin(2 * np.pi * 2400 * tt) * env_exp(d, .006) * .5) * v
def tick(v=1.0):
    d = .03; tt = t_(d); return norm(np.sin(2 * np.pi * 3200 * tt) * env_exp(d, .004)) * v
def thump(v=1.0):
    d = .5; tt = t_(d); return norm(np.sin(2 * np.pi * 55 * tt * (1 - .2 * tt)) * env_exp(d, .12) + lp(noise(d), 200) * env_exp(d, .02) * .3) * v
def swish(d=.45, v=1.0):
    tt = t_(d); x = noise(d); out = np.zeros_like(x); hop = 240
    for i in range(0, len(x), hop):
        f = 600 + 5000 * np.sin(np.pi * i / len(x))
        s = bp(x[max(0, i - 1200):i + hop], f * .7, min(f * 1.4, 18000))[-hop:]; out[i:i + len(s)] = s
    return norm(out * np.sin(np.pi * tt / d) ** 2) * v

FOLEY = {'snap': (lambda e: snap(), .1), 'tick': (lambda e: tick(), .06), 'thump': (lambda e: thump(), .4), 'swish': (lambda e: swish(), .16)}   # town hall: soft
fol = np.zeros((N, 2))
for e in ev['ev']:
    fn, gain = FOLEY[e['type']]; x = fn(e).astype(np.float64)
    at = e['t'] - (len(x) / SR / 2 if e['type'] == 'swish' else 0)     # a whoosh peaks on its cut
    add(fol, x, at, gain, pan=float(rng.uniform(-.2, .2)))

mus, msr = sf.read(os.path.join(HERE, 'music', 'brand-new-beginning.wav'))
assert msr == SR, msr
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
f = int(2.0 * SR); mus[-f:] *= np.linspace(1, 0, f)[:, None]      # the track's own ring-out, eased out at the last frame

mix = mus + fol
mix *= .5 / np.abs(mix).max()
assert np.isfinite(mix).all()
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='FLOAT')
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print('music %.1f dB  foley %.1f dB  (foley under music by %.1f dB)' % (db(mus), db(fol), db(mus) - db(fol)))
