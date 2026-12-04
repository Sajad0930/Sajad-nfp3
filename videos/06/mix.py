# Lantern Log Ep.1 final mix: the voice+music mix + effects (each set relative to that mix at its cue), loudnorm -14.
import subprocess, re, json
M = "videos/06/audio/mix-voice-music.wav"
def mean(f, ss=None, t=None):
    a = ["ffmpeg", "-v", "info"] + (["-ss", str(ss), "-t", str(t)] if ss is not None else []) + ["-i", f, "-af", "volumedetect", "-f", "null", "-"]
    return float(re.search(r"mean_volume: ([-0-9.]+)", subprocess.run(a, capture_output=True, text=True).stderr).group(1))
cues = [  # name, start, dB vs the mix, pre-filter
    ["wind", 0.0, -16, "afade=t=in:d=1,aloop=loop=1:size=576000,atrim=0:16,afade=t=out:st=14.5:d=1.5"],
    ["enginedie", 13.4, -12, ""],
    ["door", 132.6, -10, ""],
    ["wind", 133.2, -9, "aloop=loop=1:size=576000,atrim=0:20,afade=t=in:d=0.6,afade=t=out:st=18.5:d=1.5"],
    ["click", 160.75, -6, ""],
    ["horn", 174.2, -6, ""],
    ["sting", 189.85, -8, ""],
]
ins, ch = ["-i", M], []
for i, (n, st, rel, pre) in enumerate(cues, start=1):
    f = f"public/v06/sfx/{n}.wav"
    gain = 10 ** ((mean(M, st, 3) + rel - mean(f)) / 20)
    ins += ["-i", f]
    ms = int(round(st * 1000))
    ch.append(f"[{i}]{pre + ',' if pre else ''}adelay={ms}|{ms},volume={gain:.3f}[x{i}]")
    print(f"{n:10s} @{st:7.2f} gain {gain:.2f}")
n = len(cues)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", M], capture_output=True, text=True).stdout)
fc = ";".join(ch) + ";" + "".join(f"[x{i}]" for i in range(1, n + 1)) + f"amix=inputs={n}:normalize=0[fx];[0][fx]amix=inputs=2:normalize=0,atrim=0:{dur},alimiter=limit=0.84:level=false[m]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", "out/v06/final-raw.wav"], check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", "out/v06/final-raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
d = json.loads(j[j.rindex("{"):j.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/v06/final-raw.wav", "-af", ln, "-ar", "48000", "videos/06/audio/mix-final.wav"], check=True)
print("done")
