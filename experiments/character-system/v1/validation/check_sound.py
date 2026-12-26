"""Run the unmodified TEST 05.1 sound mixer against V1's serialized cue map."""
import array
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import wave

sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
BASE=HERE.parents[2]/"typography-object-morphing-05-1"
spec=importlib.util.spec_from_file_location("test051_mixer",BASE/"sound.py")
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def pcm(path):
    with wave.open(str(path),"rb") as f:
        samples=array.array("h")
        samples.frombytes(f.readframes(f.getnframes()))
        return samples,(f.getnchannels(),f.getframerate(),f.getnframes())


with tempfile.TemporaryDirectory(dir=HERE) as temporary:
    root=Path(temporary)
    module.HERE=module.OUT=root
    (root/"events.json").write_text(sys.stdin.read(),encoding="utf-8")
    module.main()
    actual,format_info=pcm(root/"work/sfx.wav")
    baseline=BASE/"work/sfx.wav"
    difference=None
    if baseline.is_file():
        original,original_format=pcm(baseline)
        assert format_info==original_format
        difference=max(abs(a-b) for a,b in zip(actual,original))
        assert difference<=1
    assert format_info==(2,48000,576000)
    assert max(map(abs,actual))<32767
    print(json.dumps(dict(channels=format_info[0],sampleRate=format_info[1],frames=format_info[2],
                          peakPcm16=max(map(abs,actual)),maxPcm16DifferenceVsTest051=difference)))

