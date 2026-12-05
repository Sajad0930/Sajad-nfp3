# Lantern Log Ep.3 Short: the episode mix cut on the same segments as src/v08/Short.tsx (sped-up parts keep pitch),
# + the whispered line, then loudness to -14 LUFS.  Run after mix.py:  python3 videos/08/short-mix.py
import re, subprocess, json
import numpy as np

SR = 48000
SRC = "out/v08/bed-final.wav"  # music + effects, no voice
SEG = []
for m in re.finditer(r"^\s*\[([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+),", open("src/v08/Short.tsx").read(), re.M):
    SEG.append(tuple(float(x) for x in m.groups()))
SEG.append((58.8, 61.0, 462.0, 464.2))  # the end card: the title hit


def read(path, ss=None, t=None, af=None):
    a = ["ffmpeg", "-v", "error"] + (["-ss", str(ss), "-t", str(t)] if ss is not None else []) + ["-i", path]
    if af:
        a += ["-af", af]
    a += ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()


def tempo(r):
    f = []
    while r > 2.0:
        f.append("atempo=2.0")
        r /= 2.0
    f.append(f"atempo={r:.5f}")
    return ",".join(f)


out = np.zeros((int(61.0 * SR), 2), np.float32)
for s0, s1, e0, e1 in SEG:
    r = (e1 - e0) / (s1 - s0)
    x = read(SRC, e0, e1 - e0 + 0.05, None if abs(r - 1) < 1e-3 else tempo(r))
    n = int((s1 - s0) * SR)
    x = x[:n]
    f = min(len(x), int(0.012 * SR))
    x[:f] *= np.linspace(0, 1, f)[:, None]
    x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(s0 * SR)
    out[i:i + len(x)] += x

# narration: episode takes where the words are the same (out/v08/vo/NN.mp3), new takes for the rest
import os, sys
sys.path.insert(0, "videos/08")
from vo import tts
SV = [  # (time, episode take number or new text)
    (0.2, 0), (1.7, 1), (3.6, "[whispers] …dies."), (4.25, 6), (5.5, 10), (6.8, "[quiet] Glass. Shatters."),
    (8.7, "[whispers] Far down the street…"), (10.3, "whisper"), (14.3, "Run. Silently."), (17.1, "[whispers] Close the door… slowly."),
    (19.7, "[quiet] Hour twenty-four. Forty-eight."), (22.4, 40), (27.0, "[whispers] It never moves."), (32.3, "[tense] Hands shaking…"),
    (35.4, 45), (37.95, 46), (39.4, "[scared] It turns its head."), (42.3, 50), (45.2, 49), (50.3, 54), (52.7, 55), (54.0, 56),
    (55.7, "[whispers] Then… breathing."), (57.6, "[whispers] Not his."), (59.1, "[whispers] It learned to listen."),
]
os.makedirs("out/v08s/vo", exist_ok=True)
VO = np.zeros_like(out)
for k, (t, src) in enumerate(SV):
    if src == "whisper":
        f = "out/v08s/whisper.mp3"
    elif isinstance(src, int):
        f = f"out/v08/vo/{src:02d}.mp3"
    else:
        f = f"out/v08s/vo/{k:02d}.mp3"
        if not os.path.exists(f):
            tts(src, f)
    v = read(f, af="silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse")
    nxt = SV[k + 1][0] if k + 1 < len(SV) else 61.0
    room = nxt - t - 0.08
    if len(v) / SR > room:  # too long for its slot: speed it up a little (pitch kept)
        r = min(1.35, len(v) / SR / room)
        v = read(f, af=f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo={r:.3f}")
        print(f"take {k} sped ×{r:.2f}")
    v *= 10 ** (-13 / 20) / (np.sqrt(np.mean(v[np.abs(v).max(1) > 0.01] ** 2)) + 1e-9)
    i = int(t * SR)
    VO[i:i + len(v)] += v[: len(VO) - i]
b = SR // 50
on = (np.abs(VO[: len(VO) // b * b]).max(1).reshape(-1, b).max(1) > 0.01).astype(np.float32)
for k in range(1, len(on)):
    on[k] = max(on[k], on[k - 1] * 0.9)
duck = 10 ** (-9 * np.repeat(np.minimum(1, on * 1.5), b) / 20)
duck = np.concatenate([duck, np.ones(len(out) - len(duck))]).astype(np.float32)
out = out * duck[:, None] + VO

out *= 10 ** (-1.5 / 20) / np.max(np.abs(out))
raw = "out/v08s/short-raw.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw], input=out.tobytes(), check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
d = json.loads(j[j.rindex("{"): j.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", ln, "-ar", "48000", "out/v08s/short-mix.wav"], check=True)
print("segments", len(SEG), "raw I", d["input_i"])
