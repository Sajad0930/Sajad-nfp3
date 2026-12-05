# Lantern Log Ep.3 «72 Hours of Absolute Silence» — the whole soundtrack, built in code (no voice, no paid credits).
# Score: a low drone that swells and drops; hits on reveals; the few real sounds (city, car, flashlight, door,
# heartbeat, the return of sound, breathing) are synthesized or come from the kit's free libraries.
# Times match src/v08/Episode.tsx.  Run: python3 videos/08/mix.py → out/v08/mix-final.wav
import subprocess, json
import numpy as np

SR = 48000
DUR = 480.0
N = int(SR * DUR)
rng = np.random.default_rng(8)
L = np.zeros(N, np.float32)
R = np.zeros(N, np.float32)


def db(x):
    return 10 ** (x / 20)


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return a[:, 0].copy(), a[:, 1].copy()


def add(sig, t0, gain_db=0.0, pan=0.0):
    """mono or (l, r) signal at time t0 (s), peak-relative gain in dB"""
    if isinstance(sig, tuple):
        l, r = sig
    else:
        l = r = sig
    i0 = int(t0 * SR)
    if i0 >= N:
        return
    n = min(len(l), N - i0)
    g = db(gain_db)
    L[i0:i0 + n] += l[:n] * g * (1 - max(0, pan))
    R[i0:i0 + n] += r[:n] * g * (1 + min(0, pan))


def norm(x):
    m = np.max(np.abs(x)) if not isinstance(x, tuple) else max(np.max(np.abs(x[0])), np.max(np.abs(x[1])))
    if isinstance(x, tuple):
        return (x[0] / m, x[1] / m)
    return x / m


def band(n, lo, hi, tilt=0.0):
    """band-limited noise (FFT shaped), unit peak"""
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    if tilt:
        m *= np.where(f > 0, (np.maximum(f, 1) / max(lo, 1)) ** tilt, 0)
    y = np.fft.irfft(X * m, n).astype(np.float32)
    return y / (np.max(np.abs(y)) + 1e-9)


def env(n, a, r, shape=1.0):
    """attack a, release r (s) envelope of n samples"""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (n / SR - t) / max(r, 1e-4))
    return np.clip(e, 0, 1) ** shape


def tt(n):
    return np.arange(n) / SR


def fade(sig, a=0.01, r=0.01):
    return sig * env(len(sig), a, r)


def hit(level=0.0, f0=70, f1=34, dur=3.0, noise=0.25):
    n = int(dur * SR)
    t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t * 3)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 1.4)
    s += noise * band(n, 30, 400) * np.exp(-t * 6)
    return norm(fade(s.astype(np.float32), 0.004, 0.4))


def thump(f=52, dur=0.35):
    n = int(dur * SR)
    t = tt(n)
    s = np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 30))) * np.exp(-t * 16)
    s += 0.25 * band(n, 40, 300) * np.exp(-t * 40)
    return norm(fade(s.astype(np.float32), 0.002, 0.05))


def echo(x, taps=((0.06, 0.45), (0.13, 0.3), (0.21, 0.2), (0.33, 0.12), (0.5, 0.06))):
    out = np.concatenate([x, np.zeros(int(0.7 * SR), np.float32)])
    for d, g in taps:
        i = int(d * SR)
        out[i:i + len(x)] += x * g
    return out


# ───────────────────────────── 0 – 9 s: the city is alive, then every sound dies
DIE = 9.0
wl, wr = load("public/v07/sfx/wind.wav")
city_n = int(DIE * SR)
wind = (np.tile(wl, 2)[:city_n], np.tile(wr, 2)[:city_n])
add((fade(wind[0], 1.0, 0.004), fade(wind[1], 1.0, 0.004)), 0, -14)
rum = band(city_n, 25, 180) * 0.7 + band(city_n, 180, 900) * 0.15
add(fade(rum * env(city_n, 1.2, 0.004), 0.01, 0.004), 0, -20)
sl, sr_ = load("public/v07/sfx/siren.wav")
sir = (np.tile(sl, 2)[: int(6.5 * SR)], np.tile(sr_, 2)[: int(6.5 * SR)])
cut = int((DIE - 2.5) * SR)
add((fade(sir[0][:cut], 1.5, 0.004), fade(sir[1][:cut], 1.5, 0.004)), 2.5, -30, pan=-0.3)
# a far car passing
cn = int(DIE * SR)
car = band(cn, 40, 600) * np.sin(np.pi * np.clip(tt(cn) / DIE, 0, 1)) ** 2
add(fade(car, 0.5, 0.004), 0, -24, pan=0.3)
# the death of sound: a dull pressure thump, then a tinnitus ring fading out
add(hit(f0=60, f1=30, dur=2.5, noise=0.1), DIE, -10)
rn = int(9 * SR)
ring = np.sin(2 * np.pi * 7400 * tt(rn)) * np.exp(-tt(rn) * 0.45)
add(fade(ring.astype(np.float32), 0.05, 1.5), DIE, -36)

# ───────────────────────────── the drone (9 s – end), with a tension curve
TENSE = [  # (time, level dB) breakpoints of the drone
    (9, -60), (11, -42), (30, -44), (55, -42), (86, -38), (90.55, -34), (90.6, -80), (92.5, -80), (95, -44),
    (105, -46), (107, -38), (140, -36), (152, -32), (165, -40), (169, -60), (175.5, -80), (176.4, -44), (190, -48),
    (210, -44), (240, -44), (260, -46), (300, -42), (330, -38), (335, -44), (345.5, -38), (346.2, -80), (348.5, -80),
    (352, -40), (362, -32), (372.6, -28), (373.2, -80), (375, -80), (376, -40), (414, -32), (416, -46), (424.5, -50),
    (429, -80), (445, -80), (446, -46), (454.6, -40), (455, -36), (460.6, -32), (460.65, -90), (462, -90), (462.3, -42),
    (476, -46), (480, -90),
]
tb = np.array([p[0] for p in TENSE])
lv = np.array([p[1] for p in TENSE])
t_all = np.arange(N) / SR
drone_g = db(np.interp(t_all, tb, lv)).astype(np.float32)
d = np.zeros(N, np.float32)
for f, ph, lfo in ((41.2, 0.0, 0.05), (55.0, 1.3, 0.07), (61.7, 2.1, 0.031), (82.4, 0.7, 0.043), (123.5, 1.9, 0.023)):
    d += (np.sin(2 * np.pi * f * t_all + ph) * (0.6 + 0.4 * np.sin(2 * np.pi * lfo * t_all + ph))).astype(np.float32)
d /= np.max(np.abs(d))
# airy noise layer: built in 60 s blocks with crossfades
air = np.zeros(N, np.float32)
blk = 60 * SR
xf = SR
for s in range(0, N, blk):
    n = min(blk + xf, N - s)
    b = band(n, 60, 700, tilt=-0.6) * env(n, 1.0, 1.0)
    air[s:s + n] += b
air /= np.max(np.abs(air))
drone = (d * 0.8 + air * 0.35) * drone_g
add((drone * 1.0, drone * 0.92), 0, 14)
# a high dissonant «string» layer for the worst moments
STR = [(105, -90), (118, -90), (135, -50), (152, -44), (164, -90), (300, -90), (318, -54), (334, -90), (355, -90), (360, -48), (372.6, -38), (373.2, -90), (376, -90), (390, -50), (414, -42), (416, -90), (455, -90), (457, -46), (460.6, -40), (460.65, -90)]
sg = db(np.interp(t_all, [p[0] for p in STR], [p[1] for p in STR])).astype(np.float32)
vib = 1 + 0.004 * np.sin(2 * np.pi * 5.1 * t_all)
strings = (np.sin(2 * np.pi * 880 * vib * t_all) + 0.8 * np.sin(2 * np.pi * 932.3 * t_all + 1) + 0.5 * np.sin(2 * np.pi * 1318.5 * vib * t_all + 2)).astype(np.float32) / 2.3
add((strings * sg, strings * sg * 0.9), 0, 10)

# ───────────────────────────── hits on the reveals
for t0, g in ((107.0, -8), (145.0, -12), (193.4, -10), (357.5, -8), (372.6, -4), (458.3, -6), (462.2, -10)):
    add(hit(), t0, g)
add(hit(f0=90, f1=40, dur=2.0, noise=0.5), 151.9, -8)  # it moved closer
gl = band(int(0.25 * SR), 800, 9000) * np.sign(np.sin(2 * np.pi * 37 * tt(int(0.25 * SR))))
add(fade(gl, 0.002, 0.05), 151.9, -24)
st = load("public/v07/sfx/sting.wav")
add(st, 174.0, -6)
add(hit(f0=80, f1=30, dur=3.5, noise=0.4), 174.0, -2)
# the time-skip cards: a clock ticking forward
tk = load("public/sfx-lib/ticks.wav")
for a in (260, 300, 335, 425):
    add(tk, a + 0.05, -22)
    add(hit(f0=55, f1=35, dur=2.0, noise=0.05), a, -18)

# ───────────────────────────── the car (169 – 175.5)
a, b = 169.0, 175.5
n = int((b - a) * SR)
t = tt(n)
crank = (band(n, 80, 2500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * t)))) * (t < 0.9)
f_idle = 34 + 6 * np.exp(-np.maximum(t - 0.9, 0) * 2)
saw = 2 * ((np.cumsum(f_idle) / SR) % 1) - 1
idle = (saw * 0.6 + band(n, 30, 250) * 0.4) * (0.75 + 0.25 * np.sin(2 * np.pi * 24 * t)) * (t >= 0.85)
eng = (crank * 0.6 + idle).astype(np.float32)
eng[int(5.0 * SR):] *= np.exp(-tt(n - int(5.0 * SR)) * 6)  # dies just after the creature is there
add(fade(eng, 0.005, 0.004), a, -9, pan=-0.2)
# the 1 · 2 · 3: three heart thumps
for i, c in enumerate((170.6, 171.6, 172.6)):
    add(thump(48), c, -12 + i * 2)

# ───────────────────────────── the flashlight (346.2): the only real sound in sixty hours
HIT = 346.2
m0 = load("public/kenney/impact/impactMetal_medium_000.ogg")
m1 = load("public/kenney/impact/impactMetal_light_002.ogg")
m2 = load("public/kenney/impact/impactMetal_light_003.ogg")
gc = load("public/kenney/impact/impactGlass_light_001.ogg")
clat = np.zeros(int(2.5 * SR), np.float32)
for sig, dt, g in ((m0, 0.0, 1.0), (m1, 0.22, 0.6), (m2, 0.38, 0.4), (m1, 0.5, 0.25), (m2, 0.58, 0.15)):
    s = sig[0]
    i = int(dt * SR)
    clat[i:i + len(s)] += s[: len(clat) - i] * g
clat = norm(echo(clat))
add(clat, HIT, -1.5)
# ice cracking
cr = np.zeros(int(1.6 * SR), np.float32)
for k in range(26):
    i = int((0.1 + rng.random() * 1.2) * SR)
    nn = int(0.012 * SR)
    cr[i:i + nn] += band(nn, 2000, 9000) * (0.3 + rng.random() * 0.7)
add(norm(cr), HIT + 0.15, -18)
add(gc, HIT + 0.2, -16)
add(hit(f0=50, f1=30, dur=3.0, noise=0.1), HIT, -12)

# ───────────────────────────── the shadow under the door: heartbeat, door pressure
BEATS = []
t0 = 377.0
while t0 < 421:
    BEATS.append(t0)
    t0 += 0.72 - ((t0 - 377) / 33) * 0.27 if t0 < 410 else 0.45 + ((t0 - 410) / 11) * 0.55
for bt in BEATS:
    g = -16 + 6 * min(1, (bt - 377) / 33) - (max(0, bt - 414) * 1.5)
    add(thump(50), bt, g)
    add(thump(62), bt + 0.17, g - 5)
for a in (398.0, 405.0):
    s = load("public/kenney/impact/impactSoft_heavy_001.ogg")
    add(s, a, -12, pan=0.5)
    add(hit(f0=45, f1=28, dur=1.6, noise=0.3), a, -10, pan=0.4)
    creak_n = int(1.2 * SR)
    creak = np.sin(2 * np.pi * np.cumsum(180 + 40 * np.sin(2 * np.pi * 3 * tt(creak_n))) / SR) * band(creak_n, 100, 1200)
    add(fade(norm(creak.astype(np.float32)), 0.2, 0.4), a + 0.1, -30, pan=0.5)
# footsteps leaving (in snow, outside)
for i, a in enumerate(np.arange(415.2, 418.8, 0.6)):
    s = load(f"public/kenney/impact/footstep_snow_00{i % 5}.ogg")
    add(s, a, -24 - i * 2.5, pan=0.6)
# the silent exhale (just air)
en = int(2.6 * SR)
add(fade(band(en, 300, 2500) * env(en, 0.3, 1.8, 1.5), 0.01, 0.1), 419.0, -32)

# ───────────────────────────── HOUR 72: the sound comes back
BACK = 429.0
nb = int((445 - BACK) * SR)
wb = (np.tile(wl, 2)[:nb], np.tile(wr, 2)[:nb])
add((fade(wb[0], 3.0, 0.6), fade(wb[1], 3.0, 0.6)), BACK, -18)
for k in range(40):  # drips
    a = BACK + 1 + rng.random() * 14.5
    dn = int(0.05 * SR)
    f = 1500 + rng.random() * 1500
    s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * np.exp(-tt(dn) * 60))) / SR) * np.exp(-tt(dn) * 70)
    add(s.astype(np.float32), a, -30 - rng.random() * 8, pan=rng.random() * 1.6 - 0.8)
for k in range(26):  # birds
    a = BACK + 3 + rng.random() * 12
    bn = int((0.08 + rng.random() * 0.1) * SR)
    f0 = 2600 + rng.random() * 1800
    tb_ = tt(bn)
    f = f0 * (1 + 0.35 * np.sin(2 * np.pi * (14 + rng.random() * 10) * tb_)) * (1 - 0.3 * tb_ / tb_[-1])
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tb_ / tb_[-1]) ** 2
    for rep in range(int(1 + rng.random() * 3)):
        add(s.astype(np.float32), a + rep * (bn / SR + 0.05), -28 - rng.random() * 6, pan=rng.random() * 1.6 - 0.8)
# a warm chord: relief
pn = int((445 - BACK) * SR)
tp = tt(pn)
pad = sum(np.sin(2 * np.pi * f * tp + i) * w for i, (f, w) in enumerate(((110, 1), (164.8, 0.8), (220, 0.7), (277.2, 0.5), (329.6, 0.45), (440, 0.2))))
pad = pad * (0.85 + 0.15 * np.sin(2 * np.pi * 0.2 * tp))
add(fade(norm(pad.astype(np.float32)), 3.5, 1.2), BACK, -24)
add(hit(f0=60, f1=40, dur=3, noise=0.05), BACK, -20)

# ───────────────────────────── the last night: lantern out, breathing that isn't yours
OFF = 454.6
for k in range(12):  # flicker crackle
    a = OFF - 1.4 + rng.random() * 1.35
    cn_ = int(0.008 * SR)
    add(band(cn_, 1500, 7000), a, -30)
add(load("public/sfx-lib/click.wav"), OFF, -18)
# breathing: slow, heavy, close (left side, where it stands)
br = np.zeros(int(6.5 * SR), np.float32)
c = 0.6
while c < 5.9:
    inn = int(1.3 * SR)
    ex = int(1.7 * SR)
    ins = band(inn, 700, 3500, tilt=-0.3) * env(inn, 0.9, 0.25, 1.6) * 0.55
    exs = (band(ex, 250, 1600, tilt=-0.5) + 0.3 * band(ex, 1600, 4000)) * env(ex, 0.15, 1.3, 1.3)
    i = int(c * SR)
    br[i:i + inn] += ins[: len(br) - i]
    j = i + inn + int(0.1 * SR)
    br[j:j + ex] += exs[: max(0, len(br) - j)]
    c += 1.3 + 0.1 + 1.7 + 0.4
br = norm(br)
cut_n = int((460.6 - (OFF + 0.6)) * SR)
add(fade(br[:cut_n], 0.05, 0.01), OFF + 0.6, -12, pan=-0.45)

# ───────────────────────────── the score: a slow, cold piano-like motif over the silence (so a phone speaker hears music)
def note(f, dur=3.2):
    n = int(dur * SR)
    t = tt(n)
    x = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0007 * k)) * w * np.exp(-t * (1.1 + 0.9 * k)) for k, w in ((1, 1.0), (2, 0.45), (3, 0.22), (4, 0.1)))
    x += 0.5 * np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t * 0.9)
    return norm(fade(x.astype(np.float32), 0.004, 0.6))
D3, E3, F3, G3, A3, Bb3, C4, D4 = 146.8, 164.8, 174.6, 196.0, 220.0, 233.1, 261.6, 293.7
MOTIF = [D4, A3, F3, A3, E3, A3, C4, Bb3, D4, A3, F3, A3, G3, F3, E3, None]
for a0, a1, step, g in ((11, 104, 2.4, -16), (210, 258, 2.4, -17), (262, 334, 2.6, -16), (446, 454, 2.0, -18)):
    k = 0
    t0 = a0
    while t0 < a1 - 1:
        f = MOTIF[k % len(MOTIF)]
        if f:
            add(note(f), t0, g + (2 if k % 4 == 0 else 0), pan=0.25 if k % 2 else -0.25)
            if k % 4 == 0:
                add(note(f / 2, 4.0), t0, g - 4)
        k += 1
        t0 += step
# a low pulse under the long stares (street, porthole)
for a0, a1, step, g in ((107, 164, 1.6, -14), (304, 334, 1.5, -15), (362, 372, 1.0, -10)):
    for t0 in np.arange(a0, a1, step):
        add(thump(42, 0.5), float(t0), g)

# ───────────────────────────── soft foley (it's quiet for the creature, not for us)
for i, a0 in enumerate(np.arange(212.4, 235.0, 0.9)):  # tiptoe on snow
    add(load(f"public/kenney/impact/footstep_snow_00{i % 5}.ogg"), float(a0), -26 - (i % 3), pan=-0.2)
dn = int(6.5 * SR)  # the heavy door sliding shut
door = band(dn, 30, 220) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * tt(dn))) * env(dn, 1.0, 1.0)
add(fade(norm(door), 0.3, 0.5), 245.8, -18, pan=0.4)
add(thump(60, 0.6), 252.2, -10, pan=0.4)
for a0 in (266.0, 277.0, 288.0):  # chalk on concrete
    cn2 = int(3.2 * SR)
    sc = band(cn2, 1800, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.3 * tt(cn2)))) ** 2
    add(fade(norm(sc), 0.05, 0.2), a0, -27, pan=-0.4)

# ───────────────────────────── narration (videos/08/vo.py), with the bed ducked under it
VO = np.zeros(N, np.float32)
for m in json.load(open("out/v08/vo/vo.json")):
    v = load(m["f"])[0]
    v = v * (db(-15) / (np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) + 1e-9))
    i = int(m["t"] * SR)
    VO[i:i + len(v)] += v[: N - i]
# envelope: where the voice is, push the bed down ~9 dB (fast attack, slow release)
blkn = SR // 50
e = np.abs(VO[: N // blkn * blkn]).reshape(-1, blkn).max(1) > 0.01
e = e.astype(np.float32)
sm = np.zeros_like(e)
for k in range(len(e)):
    prev = sm[k - 1] if k else 0
    sm[k] = max(e[k], prev * 0.9)  # ~0.3 s release at 50 blocks/s
sm = np.minimum(1, np.convolve(sm, np.ones(3) / 3, "same") * 1.5)
duck = db(-9 * np.repeat(sm, blkn)).astype(np.float32)
duck = np.concatenate([duck, np.ones(N - len(duck), np.float32)])
BED = np.stack([L, R], 1).copy()  # music + effects without the voice (the Short re-cuts this)
L *= duck
R *= duck
L += VO
R += VO

# ───────────────────────────── master
mix = np.stack([L, R], 1)
pk = np.max(np.abs(mix))
mix *= db(-1.5) / pk
raw = "out/v08/mix-raw.wav"
subprocess.run(["mkdir", "-p", "out/v08"])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw], input=mix.astype(np.float32).tobytes(), check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", raw, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
info = json.loads(j[j.rindex("{"): j.rindex("}") + 1])
print("raw: I", info["input_i"], "TP", info["input_tp"], "LRA", info["input_lra"])
# lift the whole film toward -16 LUFS, keep the peaks under -1 dB with a limiter (the silence stays silent)
gain = max(0.0, -16.0 - float(info["input_i"]))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.79:attack=3:release=60:level=false", "-ar", "48000", "-c:a", "pcm_s16le", "out/v08/mix-final.wav"], check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", "out/v08/mix-final.wav", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
info = json.loads(j[j.rindex("{"): j.rindex("}") + 1])
print("final: I", info["input_i"], "TP", info["input_tp"], "gain", round(gain, 1))
BED *= db(-1.5) / pk
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.79:attack=3:release=60:level=false", "-c:a", "pcm_s16le", "out/v08/bed-final.wav"], input=BED.astype(np.float32).tobytes(), check=True)
