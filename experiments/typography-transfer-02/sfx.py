"""Synthesize the frame-cued SFX bed without third-party assets."""
import array
import json
import math
from pathlib import Path
import random
import wave

RATE = 48000
FPS = 30
OUT = Path(__file__).resolve().parents[2] / ".reanimate" / "typography-transfer-02"
CUES = [
    (1, "sweep", .47, .12, -.58, "Conveyor opening pass"),
    (25, "thud", .25, .24, -.10, "Pullback brakes into readable STOP"),
    (40, "tick", .09, .17, .20, "Baseline takes over"),
    (49, "sweep", .62, .13, .60, "TRANSLATING arcs left"),
    (70, "tick", .115, .22, -.27, "Rotating display settles"),
    (78, "thud", .22, .18, .10, "Rule snaps upward and field expands"),
    (89, "tick", .10, .18, -.32, "First WORD enters"),
    (96, "tick", .08, .14, .24, "BY enters"),
    (103, "tick", .12, .20, .51, "Second WORD enters"),
    (135, "suction", 1.10, .13, -.24, "Split and glyph aperture draw inward"),
    (171, "thud", .24, .24, .05, "Aperture clears into the card"),
    (184, "tick", .11, .18, -.17, "First grouped line arrives"),
    (192, "tick", .13, .19, .22, "Second card row arrives"),
    (205, "sweep", .46, .13, .44, "Card becomes the outgoing moving plane"),
    (214, "thud", .26, .25, .00, "Final lockup emerges"),
    (248, "suction", .27, .10, -.18, "Final scale accelerates"),
    (256, "tick", .18, .21, .15, "Overshoot reverses into close"),
]


def sound(kind, count, seed):
    rng = random.Random(seed)
    lp, phase = 0., 0.
    values = []
    for i in range(count):
        t, u = i / RATE, i / (count - 1)
        noise = rng.uniform(-1, 1)
        if kind in {"sweep", "suction"}:
            ascending = kind == "suction"
            cutoff = 160 + 2600 * (u if ascending else 1 - u) ** 2
            lp += (noise - lp) * (1 - math.exp(-2 * math.pi * cutoff / RATE))
            phase += (52 + (105 * u if ascending else 108 * (1 - u))) * 2 * math.pi / RATE
            envelope = (u ** 2.2 * (1 - u) ** .35 if ascending else math.sin(math.pi * u) ** 1.6)
            value = (lp * .88 + math.sin(phase) * .12) * envelope
        elif kind == "thud":
            phase += (47 + 94 * math.exp(-40 * t)) * 2 * math.pi / RATE
            body = (math.sin(phase) + .16 * math.sin(2 * phase)) * math.exp(-19 * t)
            value = body + .31 * noise * math.exp(-120 * t)
        else:
            lp += (noise - lp) * .22
            resonance = math.sin(2 * math.pi * (710 * t - 2700 * t * t))
            value = (.68 * (noise - lp) * math.exp(-130 * t)
                     + .32 * resonance * math.exp(-40 * t))
        values.append(value * min(1, i / 62, (count - 1 - i) / 220))
    peak = max(map(abs, values))
    return [value / peak for value in values]


def main():
    left, right = [0.] * (9 * RATE), [0.] * (9 * RATE)
    for frame, kind, duration, gain, pan, _ in CUES:
        start = frame * RATE // FPS
        lpan = math.sqrt((1 - pan) / 2)
        rpan = math.sqrt((1 + pan) / 2)
        for i, sample in enumerate(sound(kind, round(RATE * duration), 920 + frame), start):
            left[i] += gain * lpan * sample
            right[i] += gain * rpan * sample
    bus_gain = 1.46
    samples = array.array("h", (round(sample * bus_gain * 32767) for pair in zip(left, right) for sample in pair))
    with wave.open(str(OUT / "sfx.wav"), "wb") as wavefile:
        wavefile.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
        wavefile.writeframes(samples.tobytes())
    (OUT / "sfx-cues.json").write_text(json.dumps([
        dict(frame=f, kind=k, durationSeconds=d, gain=g, pan=p, cue=c) for f, k, d, g, p, c in CUES
    ], indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()

