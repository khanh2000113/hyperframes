"""Deterministic multitrack Series 2 sound design, synthesized entirely offline."""
import array
import json
import math
from pathlib import Path
import random
import wave

RATE = 48000
FPS = 30
DURATION = 11
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / ".reanimate" / "character-typography-03"
BUS_GAIN = 1.22
CUES = [
    (5, "shoe", .115, .090, -.52, -.52, "First visible running plant"),
    (12, "shoe", .103, .084, -.45, -.45, "Running plant"),
    (19, "shoe", .100, .103, -.37, -.37, "Running plant"),
    (26, "scrape", .19, .126, -.25, -.16, "Braking foot drags before contact"),
    (30, "thud", .23, .234, -.18, -.18, "Hands load the S outline"),
    (32, "rubber", .32, .136, -.13, .06, "S vector bows and recoils"),
    (38, "chit", .10, .115, .27, .30, "Impact reaches the far glyphs"),
    (63, "chit", .10, .118, -.37, -.37, "First separated glyphs release"),
    (72, "chit", .092, .108, .42, .42, "Counterbeat from BY"),
    (85, "shoe", .19, .181, -.20, -.20, "Foot loads the W"),
    (108, "scrape", .28, .128, -.37, -.19, "W rolls out under the planted foot"),
    (127, "rubber", .23, .121, -.24, -.10, "Launch compression"),
    (136, "sweep", 1.20, .157, -.58, .61, "Jump and camera cross the O counter"),
    (174, "sweep", .27, .098, .28, .64, "Inner edge clears the full frame"),
    (192, "thud", .24, .186, -.30, -.24, "Destination landing"),
    (200, "shoe", .103, .096, -.17, -.10, "Approach step"),
    (215, "chit", .103, .110, .11, .10, "First grip shape reaches the C"),
    (221, "tension", .80, .132, .35, -.23, "C slides left under locked hands"),
    (246, "snap", .21, .25, -.02, -.01, "CHUNKS magnet catches at the alignment"),
    (253, "chit", .10, .132, .11, .11, "Second magnetic catch"),
    (261, "chit", .10, .122, .34, .34, "Third magnetic catch"),
    (277, "chit", .13, .123, -.19, -.19, "IN settles against the final grid"),
    (288, "shoe", .22, .162, -.42, -.42, "Foot lands on the I cap"),
    (310, "resolve", .46, .161, -.12, .19, "Coordinated final weight transfer and glyph recoil"),
]


def synth(kind, count, seed):
    random_gen = random.Random(seed)
    values = []
    low = high = phase = 0.
    for i in range(count):
        time = i / RATE
        u = i / (count - 1)
        noise = random_gen.uniform(-1, 1)
        low += (.035 + .28 * u) * (noise - low)
        high += .38 * (noise - high)
        freq = 55 + 93 * math.exp(-27 * time)
        if kind in {"tension", "rubber"}:
            freq = 74 + 174*u*u + 17*math.sin(u*19)
        phase += freq * 2 * math.pi / RATE
        tone = math.sin(phase)
        if kind == "sweep":
            envelope = math.sin(math.pi*u) ** 1.65
            attack = .25 + .75*u
            signal = (low*.75 + .1*(noise-high) + .15*tone) * envelope * attack
        elif kind == "tension":
            flutter = .72 + .28*math.sin(2*math.pi*(10*time+8*time*time))
            signal = (low*.75 + tone*.22) * math.sin(math.pi*u)**.92 * flutter
        elif kind == "rubber":
            signal = (tone*.24 + .18*math.sin(phase*2.21) + .58*low) * math.sin(math.pi*u)**1.35
        elif kind == "scrape":
            signal = (.8*high + .2*tone) * math.sin(math.pi*u)**.63 * (1-u)**.5
        elif kind == "shoe":
            signal = tone*.49*math.exp(-33*time) + .58*low*math.exp(-19*time) + .15*noise*math.exp(-150*time)
        elif kind == "thud":
            signal = (.84*tone + .11*math.sin(phase*2.15))*math.exp(-19*time) + .35*low*math.exp(-54*time)
        else:
            pitch = {"chit":779, "snap":332, "resolve":236}[kind]
            partial = math.sin(2*math.pi*pitch*time) + .28*math.sin(2*math.pi*pitch*1.556*time)
            decay = {"chit":68, "snap":31, "resolve":16}[kind]
            signal = .55*partial*math.exp(-decay*time) + (noise-high)*math.exp(-220*time)*(.73 if kind!="resolve" else .22)
            if kind == "snap":
                signal += tone*.40*math.exp(-24*time)
        values.append(signal * min(1,i/64,(count-1-i)/173))
    peak = max(map(abs,values))
    return [v/peak for v in values]


def main():
    left = [0.] * (RATE*DURATION)
    right = left.copy()
    cues = []
    for frame,kind,length,gain,pan_start,pan_end,reason in CUES:
        start = frame * RATE // FPS
        count = round(length * RATE)
        samples = synth(kind,count,14831+frame)
        peak_offset = max(range(count),key=lambda i:abs(samples[i]))
        for i,sample in enumerate(samples):
            u = i / (count-1)
            pan = pan_start + (pan_end-pan_start)*u
            value = sample*gain*BUS_GAIN
            left[start+i] += value*math.sqrt((1-pan)/2)
            right[start+i] += value*math.sqrt((1+pan)/2)
        cues.append(dict(frame=frame,seconds=frame/FPS,kind=kind,durationSeconds=length,
                         gain=gain,pan=[pan_start,pan_end],sfx=reason,
                         sourcePeakSeconds=(start+peak_offset)/RATE))
    pcm = array.array("h",(round(sample*32767) for pair in zip(left,right) for sample in pair))
    with wave.open(str(OUT/"sfx.wav"),"wb") as f:
        f.setparams((2,2,RATE,0,"NONE","not compressed"))
        f.writeframes(pcm.tobytes())
    data = dict(sampleRate=RATE,channels=2,procedural=True,busGain=BUS_GAIN,cues=cues)
    (ROOT/"out"/"reanimate_character_sfx_cues.json").write_text(json.dumps(data,indent=2)+"\n",encoding="utf-8")


if __name__ == "__main__":
    main()

