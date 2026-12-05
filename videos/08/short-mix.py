# Lantern Log Ep.3 Short: the episode mix cut on the same segments as src/v08/Short.tsx (sped-up parts keep pitch),
# + the whispered line, then loudness to -14 LUFS.  Run after mix.py:  python3 videos/08/short-mix.py
import re, subprocess, json
import numpy as np

SR = 48000
SRC = "out/v08/mix-final.wav"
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

w = read("out/v08s/whisper.mp3", af="highpass=f=90,acompressor=threshold=-24dB:ratio=3:attack=5:release=80")
w *= 10 ** (-14 / 20) / (np.sqrt(np.mean(w ** 2)) + 1e-9)  # whisper ~ -14 dBFS RMS (pre-normalisation)
i = int(10.3 * SR)
out[i:i + len(w)] += w[: len(out) - i]

out *= 10 ** (-1.5 / 20) / np.max(np.abs(out))
raw = "out/v08s/short-raw.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", raw], input=out.tobytes(), check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
d = json.loads(j[j.rindex("{"): j.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", ln, "-ar", "48000", "out/v08s/short-mix.wav"], check=True)
print("segments", len(SEG), "raw I", d["input_i"])
