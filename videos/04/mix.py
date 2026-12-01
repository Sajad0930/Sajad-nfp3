# V04 mix: the score + effects (each set relative to the music at its cue), then loudnorm −14. Run from the repo root.
import subprocess, re, json
M = "public/v04/music.wav"
def mean(f, ss=None, t=None):
    a = ["ffmpeg", "-v", "info"] + (["-ss", str(ss), "-t", str(t)] if ss is not None else []) + ["-i", f, "-af", "volumedetect", "-f", "null", "-"]
    return float(re.search(r"mean_volume: ([-0-9.]+)", subprocess.run(a, capture_output=True, text=True).stderr).group(1))
def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
# [name, start s, dB relative to the music there, pre-filter]
cues = [
    ["army", 0.0, -9, "afade=t=in:d=0.4,afade=t=out:st=4.3:d=0.5"],
    ["paper", 4.75, -6, ""],
    ["wind", 16.85, -10, "afade=t=in:d=0.6,afade=t=out:st=10.4:d=0.6"],
    ["creak", 25.2, -5, ""],
    ["release", 28.237, -1, ""],
    ["shimmer", 28.75, -6, ""],
    *[["pass", c - 0.076, -4, ""] for c in (31.2, 33.6, 38.4, 40.81, 45.6)],
    ["thud", 48.245, 0, ""],
    ["leaves", 48.3, -7, ""],
    ["paper", 52.76, -6, ""],
    ["cheer", 52.9, -9, "afade=t=out:st=2.0:d=0.4"],
]
ins, ch = ["-i", M], []
for i, (n, st, rel, pre) in enumerate(cues, start=1):
    f = f"public/v04/sfx/{n}.wav"
    d = dur(f)
    gain = 10 ** ((mean(M, st, min(d, 3)) + rel - mean(f)) / 20)
    ins += ["-i", f]
    ms = int(round(st * 1000))
    ch.append(f"[{i}]{pre + ',' if pre else ''}adelay={ms}|{ms},volume={gain:.3f}[x{i}]")
    print(f"{n:8s} @{st:6.2f}  gain {gain:.2f}")
n = len(cues)
fc = ";".join(ch) + ";" + "".join(f"[x{i}]" for i in range(1, n + 1)) + f"amix=inputs={n}:normalize=0[fx];[0][fx]amix=inputs=2:normalize=0,atrim=0:60,alimiter=limit=0.84:level=false[m]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", "out/v04/mix-raw.wav"], check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", "out/v04/mix-raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
d = json.loads(j[j.rindex("{"):j.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/v04/mix-raw.wav", "-af", ln, "-ar", "48000", "out/v04/mix.wav"], check=True)
print("done")
