# Lantern Log Ep.3 narration: one take per caption, placed at the caption's start (times = src/v08/Episode.tsx).
# Voice = the channel narrator (same as Ep.1/Ep.2). Takes are cached in out/v08/vo/NN.mp3.
# Run: python3 videos/08/vo.py  → then python3 videos/08/mix.py (mixes them in with ducking)
import json, os, subprocess, sys, urllib.request

VOICE = "CwhRBWXzGAHq8TQ4Fs17"
LINES = [
    (0.9, "[quiet] Three seventeen A.M."),
    (4.3, "[tense] Every sound in the city…"),
    (9.1, "[whispers] …just died."),
    (16.0, "[whispers] Not quieter."),
    (21.0, "[whispers] Gone."),
    (31.0, "[quiet] The clock stopped at three seventeen."),
    (37.0, "You clap."),
    (42.0, "[whispers] Nothing."),
    (47.0, "Harder."),
    (51.8, "[whispers] Nothing."),
    (56.0, "[tense] You scream."),
    (64.0, "[whispers] Nothing."),
    (69.4, "[whispers] Not even inside your own head."),
    (81.0, "You knock a glass off the table."),
    (93.0, "[quiet] It shatters…"),
    (98.0, "[whispers] …in perfect silence."),
    (107.0, "[tense] Then you see it."),
    (116.0, "At the very end of the street."),
    (124.0, "[whispers] Tall. Thin. No face."),
    (133.0, "[quiet] It isn't looking at you."),
    (142.0, "[whispers] It's listening."),
    (153.0, "[scared] Did it just… move closer?"),
    (166.0, "[tense] Someone starts a car."),
    (176.8, "[whispers] Three seconds."),
    (181.5, "[quiet] The car is empty."),
    (191.0, "[whispers] The only rule."),
    (193.6, "[intense] Don't make a sound."),
    (199.0, "[whispers] It doesn't see you. It hears you."),
    (211.0, "You need somewhere thick."),
    (217.2, "[whispers] Somewhere deep."),
    (224.0, "[whispers] Every step on snow. Never on glass."),
    (241.0, "A bunker."),
    (245.6, "Concrete. One door."),
    (251.0, "[whispers] Close it… very… slowly."),
    (260.5, "[quiet] Hour twenty-four."),
    (266.0, "Rule one: breathe through cloth."),
    (277.0, "Rule two: move like a ghost."),
    (288.0, "Rule three: write. Never speak."),
    (300.5, "[quiet] Hour forty-eight."),
    (304.0, "[tense] It's closer."),
    (310.0, "Right across the street."),
    (316.5, "[quiet] Snow piles up on its shoulders."),
    (324.0, "[whispers] It hasn't moved in a whole day."),
    (335.5, "[quiet] Hour sixty."),
    (339.4, "[tense] Your hands are shaking."),
    (344.4, "[scared] The flashlight slips."),
    (349.4, "[whispers] The only sound in sixty hours."),
    (355.6, "[whispers] Don't breathe."),
    (363.0, "[scared] It's coming."),
    (376.0, "[whispers] Don't. Breathe."),
    (384.0, "[whispers] A shadow under the door."),
    (390.5, "[whispers] It's right outside."),
    (400.0, "[whispers] It's listening for you."),
    (407.5, "[strained] Your lungs are on fire."),
    (416.0, "[relieved] It leaves."),
    (425.5, "[quiet] Hour seventy-two."),
    (429.4, "[relieved] The sound comes back."),
    (435.4, "Wind. Water. Birds."),
    (440.4, "[warm] You made it."),
    (445.6, "One more night below. Just to be safe."),
    (450.6, "[quiet] The first thing you hear…"),
    (455.6, "[whispers] …is breathing."),
    (458.3, "[whispers] Not yours."),
    (464.0, "Would you last seventy-two hours?"),
    (466.6, "[quiet] Night four. It learned to listen."),
]
D = "out/v08/vo"


def tts(text, out):
    body = json.dumps({"text": text, "model_id": "eleven_v4", "language_code": "en", "voice_settings": {"stability": 0.45, "similarity_boost": 0.8}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128", data=body, headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
    with urllib.request.urlopen(req, timeout=120) as r:
        open(out, "wb").write(r.read())


def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)


if __name__ == "__main__":
    os.makedirs(D, exist_ok=True)
    redo = {int(x) for x in sys.argv[1:]}
    meta = []
    for i, (t, text) in enumerate(LINES):
        f = f"{D}/{i:02d}.mp3"
        if not os.path.exists(f) or i in redo:
            tts(text, f)
        d = dur(f)
        nxt = LINES[i + 1][0] if i + 1 < len(LINES) else 480
        meta.append({"i": i, "t": t, "d": round(d, 2), "text": text, "f": f})
        if t + d > nxt - 0.15:
            print(f"!! {i:02d} {d:.2f}s runs into the next line ({nxt - t:.2f}s window): {text}")
    json.dump(meta, open(f"{D}/vo.json", "w"), indent=1)
    print("lines", len(meta), "total speech", round(sum(m["d"] for m in meta), 1), "s")
