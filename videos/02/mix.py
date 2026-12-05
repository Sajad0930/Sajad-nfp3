# V02 mix: music + effects + the shadow's growls (each growl ~3 dB under the music at its cue), then loudnorm -14
import subprocess, re, json
M = "public/v02/music-cut.wav"
def mean(f, ss=None, t=None):
    a = ["ffmpeg", "-v", "info"] + (["-ss", str(ss), "-t", str(t)] if ss is not None else []) + ["-i", f, "-af", "volumedetect", "-f", "null", "-"]
    return float(re.search(r"mean_volume: ([-0-9.]+)", subprocess.run(a, capture_output=True, text=True).stderr).group(1))
# [file, start (s), gain]
fx = [["sfx/alarm.wav", 4.0, 0.7, "atrim=0:1.25,afade=t=out:st=1.15:d=0.1"], ["sfx/slap.wav", 5.227, 1.1, ""], ["sfx/buzz.wav", 16.0, 1.35, ""],
      ["sfx/phonedown.wav", 16.894, 2.4, ""], ["sfx/boom.wav", 17.98, 0.8, ""], ["sfx/paper.wav", 22.52, 1.25, ""],
      ["sfx/thud.wav", 32.29, 2.0, ""], ["sfx/whoosh.wav", 40.17, 2.0, ""]]
growls = [("g01", 0.18), ("g02", 2.08), ("g03", 6.08), ("g04", 8.38), ("g05", 10.13), ("g06", 20.88), ("g07", 33.08), ("g08", 33.88), ("g09", 39.03)]
for g, st in growls:
    f = f"public/v02/sfx/{g}.wav"
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    gm, mm = mean(f), mean(M, st, d)
    target = mm - 3 + (2 if g in ("g08", "g09") else 0)  # 3 dB under the music; «نمی‌تونی» and «برگرد» a little louder
    gain = 10 ** ((target - gm) / 20)
    fx.append([f"sfx/{g}.wav", st, round(gain, 3), ""])
    print(g, f"music {mm:.1f} growl {gm:.1f} → gain {gain:.2f}")
ins, ch = ["-i", M], []
for i, (f, st, gn, pre) in enumerate(fx, start=1):
    ins += ["-i", f"public/v02/{f}"]
    ms = int(round(st * 1000))
    ch.append(f"[{i}]{pre + ',' if pre else ''}adelay={ms}|{ms},volume={gn}[x{i}]")
n = len(fx)
fc = ";".join(ch) + ";" + "".join(f"[x{i}]" for i in range(1, n + 1)) + f"amix=inputs={n}:normalize=0[fx];[0][fx]amix=inputs=2:normalize=0,atrim=0:51,alimiter=limit=0.84:level=false[m]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", "out/v02/mix-raw.wav"], check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", "out/v02/mix-raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
d = json.loads(j[j.rindex("{"):j.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/v02/mix-raw.wav", "-af", ln, "-ar", "48000", "out/v02/mix.wav"], check=True)
print("done")
