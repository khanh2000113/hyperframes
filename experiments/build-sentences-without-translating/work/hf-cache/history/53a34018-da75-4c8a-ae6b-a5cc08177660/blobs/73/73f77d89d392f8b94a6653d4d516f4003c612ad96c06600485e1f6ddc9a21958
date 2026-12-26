"""Verify the delivered H.264 master and extract its review frames."""
from array import array
from bisect import bisect_right
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out"
WORK = HERE / "work"
VIDEO = OUT / "build_sentences_without_translating.mp4"
FPS = 30
FRAMES = 900
RATE = 48_000

def run(*argv):
    return subprocess.run([str(arg) for arg in argv], capture_output=True, check=True)

def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))

def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def grab(frame, output, preview=False):
    scale = ",scale=225:400" if preview else ""
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", VIDEO, "-vf",
        f"select=eq(n\\,{frame}){scale}", "-frames:v", 1, "-update", 1, output)

probe = json.loads(run("ffprobe", "-v", "error", "-count_frames", "-show_streams",
                       "-show_format", "-of", "json", VIDEO).stdout)
video = next(stream for stream in probe["streams"] if stream["codec_type"] == "video")
audio = next(stream for stream in probe["streams"] if stream["codec_type"] == "audio")
assert (video["width"], video["height"], video["codec_name"]) == (1080, 1920, "h264")
assert video["r_frame_rate"] == video["avg_frame_rate"] == "30/1"
assert int(video["nb_read_frames"]) == FRAMES and float(video["duration"]) == FRAMES / FPS
assert audio["codec_name"] == "aac" and audio["channels"] == 2 and int(audio["sample_rate"]) == RATE
assert abs(float(audio["duration"]) - FRAMES / FPS) < 1/FPS
payload = VIDEO.read_bytes()
crf = re.search(rb"rc=crf[^\x00]{0,200}?crf=([\d.]+)", payload)
assert crf and float(crf[1]) == 18
run("ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", VIDEO, "-map", "0:v:0", "-map", "0:a:0",
    "-f", "null", "-")

raw_audio = run("ffmpeg", "-nostdin", "-v", "error", "-i", VIDEO, "-map", "0:a:0",
                "-f", "f32le", "-acodec", "pcm_f32le", "-").stdout
samples = array("f")
samples.frombytes(raw_audio)
peak = max(map(abs, samples))
assert 0 < peak < .4
sfx = read(WORK / "sfx_cue_sheet.json")
cue_times = [c["startSample"] for c in sfx["cues"]]
for cue in sfx["cues"]:
    start = cue["startSample"]
    assert start == cue["frame"] * (RATE // FPS)
    assert max(map(abs, samples[2*start:2*(start+cue["lengthSamples"])]))>.008
quiet = 0
for frame in range(FRAMES):
    start = frame * (RATE // FPS)
    previous = bisect_right(cue_times, start) - 1
    previous_end = (cue_times[previous] + sfx["cues"][previous]["lengthSamples"]) if previous >= 0 else -RATE
    next_start = cue_times[previous+1] if previous+1 < len(cue_times) else FRAMES * RATE // FPS + RATE
    if start > previous_end + RATE*.035 and start+RATE//FPS < next_start - RATE*.035:
        frame_peak = max(map(abs, samples[2*start:2*(start+RATE//FPS)]))
        quiet += frame_peak<.002
assert quiet > FPS*15
sfx["masterDecodedPeakDbfs"] = round(20*math.log10(peak), 2)
sfx["quietFramesOutsideCueMargins"] = quiet
sfx["timebase"] = "Zero-based at 30 frames/s, 1600 stereo sample frames per video frame."
write(OUT / "build_sentences_sfx_cues.json", sfx)

qc = [(250,"coffee sentence", "I'd like a coffee, please."),
      (450,"station sentence","I'm looking for the station."),
      (674,"help sentence and pointing","Could you help me find it?"),
      (829,"bookmark and takeaway","SAVE THIS SPEAKING TRICK!")]
still_paths = []
for index, (frame, label, text) in enumerate(qc, 1):
    still = OUT / f"build_sentences_qc_{index:02d}.png"
    grab(frame, still)
    still_paths.append({"path":str(still), "frame":frame, "seconds":frame/FPS, "shows":label, "copy":text})

preview = WORK / "decoded"
preview.mkdir(exist_ok=True)
contact_frames = [0,54,74,79,90,120,147,168,181,198,209,250,289,303,332,382,394,408,418,
                  450,500,510,526,552,570,586,598,607,618,647,652,674,746,767,786,807,823,829,
                  851,869,884,899]
expression = "+".join(f"eq(n\\,{frame})" for frame in contact_frames)
run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", VIDEO, "-vf", f"select={expression},scale=225:400",
    "-fps_mode", "passthrough", "-start_number", 0, preview / "review-%02d.png")
endpoints = run("ffmpeg", "-nostdin", "-v", "error", "-i", VIDEO, "-vf",
                "select=eq(n\\,0)+eq(n\\,899),scale=270:480,format=rgb24",
                "-fps_mode", "passthrough", "-f", "rawvideo", "-").stdout
half = len(endpoints)//2
first, last = endpoints[:half], endpoints[half:]
loop_mean = sum(abs(a-b) for a,b in zip(first,last)) / half
loop_changed = sum(abs(a-b)>8 for a,b in zip(first,last)) / half
assert loop_mean < 1.0 and loop_changed < .03

copy = read(WORK / "lesson-copy.json")
fact = read(HERE / "fact-check.json")
vo = read(HERE / "vo-cues.json")
exact = [q["full"] for q in copy]
assert [q["renderedSentence"] for q in fact["examples"]] == exact
assert [q["text"] for q in vo["lines"] if q["language"]=="en"] == exact
assert [q["chunk"] for q in fact["examples"]] == [q["chunk"] for q in copy]
assert all(0<=cue["startFrame"]<cue["endFrame"]<=FRAMES for cue in vo["lines"])
assert all(a["endFrame"]<=b["startFrame"] for a,b in zip(vo["lines"],vo["lines"][1:]))
write(OUT / "build_sentences_fact_check.json", fact)
write(OUT / "build_sentences_vo_cues.json", vo)

evidence = {
    "master": str(VIDEO), "sizeBytes": len(payload), "sha256": hashlib.sha256(payload).hexdigest(),
    "ffprobe": {"codec":video["codec_name"], "width":video["width"], "height":video["height"],
                "pixelFormat":video["pix_fmt"], "reportedFps":video["avg_frame_rate"],
                "decodedFrames":int(video["nb_read_frames"]), "durationSeconds":float(video["duration"]),
                "audioCodec":audio["codec_name"], "channels":audio["channels"], "sampleRate":int(audio["sample_rate"]),
                "audioDurationSeconds":float(audio["duration"])},
    "encoderCrfFromH264Sei": float(crf[1]), "fullDecodePassed": True,
    "stills": still_paths,
    "decodedReviewFrameMap": contact_frames,
    "loop": {"framesCompared":[0,899], "meanAbsoluteRgbChannelErrorOn255Scale":round(loop_mean,6),
             "percentChannelSamplesDifferingByMoreThan8Levels":round(loop_changed*100,6)},
    "audio": {"samplePeakDbfs":sfx["masterDecodedPeakDbfs"],"sourcePeakDbfs":sfx["sourcePeakDbfs"],
              "cues":len(sfx["cues"]),"quietFramesOutsideCueMargins":quiet},
}
write(WORK / "decoded-evidence.json", evidence)
print(json.dumps(evidence, indent=2))

