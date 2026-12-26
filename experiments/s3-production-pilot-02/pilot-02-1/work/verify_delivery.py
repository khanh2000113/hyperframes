"""Check the final file and compare each encoded Foley hit with the local mix."""
import array
import json
import math
from pathlib import Path
import subprocess
import wave

root = Path(__file__).resolve().parents[1]
master = root / "S3_PILOT_02_1_stop_translating_in_your_head.mp4"
probe = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(master)
]))
video, audio = probe["streams"]
assert (video["codec_name"], video["width"], video["height"], video["pix_fmt"]) == (
    "h264", 1080, 1920, "yuv420p")
assert video["avg_frame_rate"] == "30/1" and int(video["nb_frames"]) == 750
assert (audio["codec_name"], int(audio["sample_rate"]), audio["channels"]) == ("aac", 48000, 2)
assert all(float(track["start_time"]) == 0 for track in [video, audio])
assert all(float(item["duration"]) == 25 for item in [video, audio, probe["format"]])

subprocess.run([
    "ffmpeg", "-v", "error", "-xerror", "-i", str(master), "-map", "0", "-f", "null", "NUL"
], check=True)
with wave.open(str(root / "work/sfx.wav"), "rb") as wave_source:
    dry = array.array("h", wave_source.readframes(wave_source.getnframes()))
decoded = array.array("h", subprocess.check_output([
    "ffmpeg", "-v", "error", "-i", str(master), "-map", "0:a", "-f", "s16le", "-"
]))
cue_sheet = json.loads((root / "sfx_cue_sheet.json").read_text())
alignment = []
for cue in cue_sheet["cues"]:
    peak = cue["sourcePeakSample"]
    start = max(cue["startSample"], peak - 240)
    end = min(cue["startSample"] + cue["lengthSamples"], start + 960)
    source = dry[2*start:2*end]
    energy = sum(value * value for value in source)

    def correlation(offset):
        compare = decoded[2*(start+offset):2*(end+offset)]
        dot = sum(a*b for a,b in zip(source, compare))
        norm = energy * sum(b*b for b in compare)
        return dot / math.sqrt(norm) if norm else 0

    offset = max(range(-48, 49), key=correlation)
    score = correlation(offset)
    assert abs(offset) <= 12 and score > .9, (cue["event"], offset, score)
    alignment.append({"event": cue["event"], "offsetSamples": offset, "correlation": round(score, 4)})
evidence = {
    "video": {key:video[key] for key in ["codec_name","width","height","pix_fmt","avg_frame_rate","nb_frames","duration"]},
    "audio": {key:audio[key] for key in ["codec_name","sample_rate","channels","duration"]},
    "fullDecode": "pass",
    "cueAlignment": alignment,
}
(root / "work/delivery-verification.json").write_text(json.dumps(evidence, indent=2)+"\n")
print(json.dumps(evidence, indent=2))


