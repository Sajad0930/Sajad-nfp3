# Lantern Log Ep.2 final mix: voice+music (out/v07/voice-music.wav) + effects placed on words, loudnorm -14.
import subprocess, re, json
M = "out/v07/voice-music.wav"
VO = json.load(open("src/v07/vo.json"))
def at(line, txt, k=0):
    return [w for w in VO["words"] if w["line"] == line and txt.lower() in w["w"].lower()][k]["s"]
def seg(n): return [s for s in VO["segs"] if s["n"] == n][0]
def mean(f, ss=None, t=None):
    a = ["ffmpeg", "-v", "info"] + (["-ss", str(ss), "-t", str(t)] if ss is not None else []) + ["-i", f, "-af", "volumedetect", "-f", "null", "-"]
    return float(re.search(r"mean_volume: ([-0-9.]+)", subprocess.run(a, capture_output=True, text=True).stderr).group(1))
S = "public/v07/sfx/"
cues = [  # file, start, dB vs mix there, pre-filter
    ["buzz", seg(2)["start"] - 0.1, -8, ""],
    ["buzz", seg(5)["start"] - 0.1, -10, ""],
    ["siren", at(9, "sirens") - 0.2, -10, ""],
    ["door", at(9, "shutters"), -10, ""],
    ["riser", seg(12)["start"] - 1.8, -10, ""],
    ["boom", at(12, "slams"), -4, ""],
    ["wind", seg(12)["start"], -12, "aloop=loop=7:size=528000,atrim=0:79,afade=t=in:d=1,afade=t=out:st=76:d=3"],
    ["whoosh", at(13, "sign") , -8, ""],
    ["click", at(17, "power"), -4, ""],
    ["notif", at(18, "message"), -6, ""],
    ["wind", seg(23)["start"], -22, "aloop=loop=12:size=528000,atrim=0:136,afade=t=in:d=2,afade=t=out:st=133:d=3"],
    ["steps", seg(30)["start"], -12, ""],
    ["static", seg(35)["start"], -10, ""],
    ["static", seg(43)["start"], -8, ""],
    ["static", seg(44)["start"], -6, ""],
    ["wind", seg(46)["start"], -18, "aloop=loop=3:size=528000,atrim=0:33,afade=t=in:d=2,afade=t=out:st=30:d=3"],
    ["static", seg(54)["start"], -6, ""],
    ["riser", seg(55)["start"] - 1.2, -8, ""],
    ["wind", seg(56)["start"] - 0.5, -6, "aloop=loop=2:size=528000,atrim=0:19,afade=t=in:d=0.5,afade=t=out:st=17:d=2"],
    ["thud", at(61, "pound"), -6, ""],
    ["thud", at(61, "pound") + 0.45, -6, ""],
    ["thud", at(61, "pound") + 0.9, -6, ""],
    ["door", at(62, "turns"), -6, ""],
    ["boom", at(63, "slam"), -8, ""],
    ["wind", seg(67)["start"], -24, "aloop=loop=3:size=528000,atrim=0:24,afade=t=in:d=3,afade=t=out:st=20:d=4"],
    ["static", seg(70)["start"] + 0.2, -8, ""],
    ["static", seg(73)["start"], -6, ""],
    ["sting", seg(72)["start"], -8, ""],
]
ins, ch = ["-i", M], []
for i, (n, st, rel, pre) in enumerate(cues, start=1):
    f = S + n + ".wav"
    gain = 10 ** ((mean(M, st, 3) + rel - mean(f)) / 20)
    ins += ["-i", f]
    ms = int(round(max(0, st) * 1000))
    ch.append(f"[{i}]{pre + ',' if pre else ''}aresample=48000,adelay={ms}|{ms},volume={gain:.3f}[x{i}]")
n = len(cues)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", M], capture_output=True, text=True).stdout)
fc = ";".join(ch) + ";" + "".join(f"[x{i}]" for i in range(1, n + 1)) + f"amix=inputs={n}:normalize=0[fx];[0][fx]amix=inputs=2:normalize=0,atrim=0:{dur},alimiter=limit=0.84:level=false[m]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", "out/v07/final-raw.wav"], check=True)
j = subprocess.run(["ffmpeg", "-nostats", "-i", "out/v07/final-raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
d = json.loads(j[j.rindex("{"):j.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/v07/final-raw.wav", "-af", ln, "-ar", "48000", "videos/07/mix-final.wav"], check=True)
print("done", n, "effects")
