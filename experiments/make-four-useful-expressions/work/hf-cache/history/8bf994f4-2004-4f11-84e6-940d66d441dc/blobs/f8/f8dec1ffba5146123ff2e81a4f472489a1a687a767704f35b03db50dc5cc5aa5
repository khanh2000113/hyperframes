"""Build original, deterministic stereo birthday Foley from exact frame events."""
from array import array
import json
import math
from pathlib import Path
import random
import wave

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out"
RATE = 48000
FRAMES = 960
FPS = 30
TAU = math.tau

PROFILES = {
    "sole": (110, .17, 31, 0.33),
    "soft-box": (162, .26, 24, .42),
    "hard-box": (276, .35, 31, .50),
    "paper": (83, .85, 7, .20),
    "unwrap": (110, .92, 6, .27),
    "snap": (386, .29, 22, .61),
    "ceramic": (780, .20, 19, .68),
    "click": (540, .44, 42, .53),
    "sweep": (42, .91, 6, .18),
    "brake": (76, .87, 9, .20),
    "spark": (831, .07, 7, .57),
}

def foley(kind, length, seed):
    rng = random.Random(seed)
    length_samples = round(length * RATE)
    f, noise_level, decay, tone_level = PROFILES[kind]
    result = array("f")
    state = 0.
    for i in range(length_samples):
        t = i / RATE
        u = i / length_samples
        noise = rng.uniform(-1, 1)
        state = .77 * state + .23 * noise
        textured = .66 * state + .34 * (noise-state)
        if kind in ("paper", "unwrap", "brake", "sweep"):
            flutter = (.37 + .63 * abs(math.sin(TAU*19*t+1))) * (.65 + .35*math.cos(TAU*33*t))
            textured *= flutter
        signal = (tone_level * (math.sin(TAU * f * (t - .22*t*t)) + .26 * math.sin(TAU * f * 1.61 * t))
                  + noise_level * textured)
        attack = .018 if kind == "sweep" else .0035
        env = min(t / attack, 1) * math.exp(-decay*t) * min(1,(1-u)*6)
        result.append(signal * env)
    peak = max(map(abs, result))
    return array("f", (sample / peak for sample in result))

def main():
    records = json.loads((HERE/"work/events.json").read_text(encoding="utf-8"))
    duration = FRAMES * RATE // FPS
    mix = (array("f", [0]) * duration, array("f", [0]) * duration)
    cues = []
    for source in records:
        kind, length, gain, pan = source.pop("sfx")
        start = source["startSample"]
        seed = 421 + source["frame"] * 13
        audio = foley(kind,length,seed)
        if start + len(audio) > duration:
            raise ValueError(f"Foley extends beyond the loop: {source['event']}")
        for channel, sign in enumerate((-1,1)):
            level = gain * math.sqrt((1 + sign*pan) / 2)
            for i, value in enumerate(audio,start):
                mix[channel][i] += value * level
        maximum = max(range(len(audio)), key=lambda i: abs(audio[i]))
        cues.append(dict(**source,material=kind,source="Original procedural Foley, sound.py",
                         lengthSamples=len(audio),sourcePeakSample=start+maximum,gain=gain,pan=pan,seed=seed))
    peak = max(max(map(abs, channel)) for channel in mix)
    assert peak < 0.35
    with wave.open(str(HERE/"work/sfx.wav"),"wb") as writer:
        writer.setparams((2,2,RATE,0,"NONE","not compressed"))
        samples = array("h", (round(v*32767) for pair in zip(*mix) for v in pair))
        writer.writeframes(samples.tobytes())
    report = dict(frames=FRAMES,fps=FPS,channels=2,sampleRate=RATE,sourcePeakDbfs=20*math.log10(peak),
                  narration=False,music=False,cues=cues)
    (OUT/"make_four_sfx_cues.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print(f"{len(cues)} events, peak {report['sourcePeakDbfs']:.2f} dBFS")

if __name__ == "__main__":
    main()
