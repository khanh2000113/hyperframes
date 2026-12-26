"""Mix zero-offset Foley from the frame clock and baseline offline sound bank."""
import argparse
import array
import importlib.util
import json
import math
from pathlib import Path
import subprocess
import sys
import wave

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out/test 05.1"
BANK = Path("C:/Github/MOTION_GRAPHIC_V3/pilot-01/assets/sfx")
RATE = 48000
FPS = 30
FRAMES = 360
spec = importlib.util.spec_from_file_location("series2", HERE.parent / "character-typography-04/sound.py")
baseline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(baseline)


def material(kind, samples, seed):
    if not kind.endswith(".wav"):
        return baseline.sfx.synth(kind, samples, seed), "TEST 04/03 offline Series 2 Foley"
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(BANK / kind),
                                   "-t", str(samples / RATE), "-ac", "1", "-ar", str(RATE),
                                   "-f", "f32le", "-"])
    decoded = array.array("f")
    decoded.frombytes(raw)
    peak = max(map(abs, decoded))
    prepared = [v / peak * min(1, (len(decoded) - 1 - i) / 500)
                for i, v in enumerate(decoded)]
    return prepared, str(BANK / kind)


def main():
    clock = json.loads((HERE / "events.json").read_text(encoding="utf-8-sig"))
    mix = [[0.] * (RATE * FRAMES // FPS) for _ in range(2)]
    cues = []
    for label, event in clock.items():
        if "sfx" not in event:
            continue
        frame = event["frame"]
        kind, length, gain, pan = event["sfx"]
        start = frame * (RATE // FPS)
        seed = 50845 + frame
        source, asset = material(kind, round(length * RATE), seed)
        for channel, sign in enumerate((-1, 1)):
            amplitude = gain * math.sqrt((1 + sign * pan) / 2)
            for i, sample in enumerate(source):
                mix[channel][start + i] += sample * amplitude
        peak_offset = max(range(len(source)), key=lambda i: abs(source[i]))
        cues.append(dict(event=label, frame=frame, seconds=frame/FPS, startSample=start,
                         sourcePeakSample=start+peak_offset, source=asset, material=kind,
                         lengthSamples=len(source), gain=gain, pan=pan,
                         seed=seed if not kind.endswith(".wav") else None))
    peak = max(max(map(abs, channel)) for channel in mix)
    if peak >= 1:
        raise RuntimeError("Source mixer clipped")
    pcm = array.array("h", (round(v*32767) for pair in zip(*mix) for v in pair))
    temp = HERE / "work"
    temp.mkdir(exist_ok=True)
    with wave.open(str(temp / "sfx.wav"), "wb") as stream:
        stream.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
        stream.writeframes(pcm.tobytes())
    output = dict(fps=FPS, frames=FRAMES, sampleRate=RATE, channels=2, sourcePeakDbfs=20*math.log10(peak),
                  cues=sorted(cues,key=lambda cue:cue["frame"]))
    (OUT / "sfx_cue_sheet.json").write_text(json.dumps(output, indent=2)+"\n", encoding="utf-8")


if __name__ == "__main__":
    main()

