"""Build local-only QC files from the decoded delivery and supplied reference."""
import array
import json
import math
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "out"
WORK = ROOT / ".reanimate" / "typography-transfer-02"
REF = ROOT / "references" / "Typo AI with sound.mov"
VIDEO = OUT / "reanimate_typography_transfer_02.mp4"
CHECKPOINTS = [30, 75, 151, 225]
PAIRS = [
    (0, 6, "Oversized glyphs drive the lateral crop"),
    (46, 76, "Rotated secondary type and the rising baseline"),
    (72, 117, "Independent word beats and a continuous inversion field"),
    (151, 173, "Contracted square holds before the turn"),
    (166, 196, "Two rows share the rotating surface"),
    (268, 256, "Late scale surge restores display hierarchy"),
]


def capture(*args):
    return subprocess.check_output(args, cwd=ROOT)


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *args], check=True, cwd=ROOT)


def still(video, frame, output, resize=None):
    vf = f"select=eq(n\\,{frame})"
    if resize:
        vf += f",scale={resize}:-2"
    ffmpeg("-i", str(video), "-vf", vf, "-frames:v", "1", "-update", "1", str(output))


def comparison():
    font = "C\\:/Windows/Fonts/arial.ttf"
    rows = []
    for index, (source, target, description) in enumerate(PAIRS):
        src = WORK / f"compare-source-{index}.png"
        dst = WORK / f"compare-target-{index}.png"
        row = WORK / f"comparison-{index}.png"
        still(REF, source, src, 290)
        still(VIDEO, target, dst, 290)

        def label(message, x, y, size):
            return f"drawtext=fontfile='{font}':text='{message}':x={x}:y={y}:fontsize={size}:fontcolor=0xF7F6F2"

        graph = (
            "[0:v]format=rgb24,pad=314:560:12:151:color=0x141416[a];"
            "[1:v]format=rgb24,pad=314:560:12:36:color=0x141416[b];"
            "[a][b]hstack,pad=628:606:0:40:color=0x141416,"
            + label(f"{index + 1:02}   {description}", 12, 11, 22) + ","
            + label(f"SOURCE  {source/30:.3f} s  /  F{source:03}", 12, 49, 18) + ","
            + label(f"TRANSFER  {target/30:.3f} s  /  F{target:03}", 326, 49, 18)
        )
        ffmpeg("-i", str(src), "-i", str(dst), "-filter_complex", graph,
               "-frames:v", "1", "-update", "1", str(row))
        rows.append(row)
    inputs = [token for path in rows for token in ("-i", str(path))]
    ffmpeg(*inputs, "-filter_complex", f"vstack=inputs={len(rows)}",
           "-frames:v", "1", "-update", "1", str(OUT / "reanimate_typography_comparison.png"))


def video_stats():
    probe = json.loads(capture("ffprobe", "-v", "error", "-count_frames",
                               "-show_streams", "-show_format", "-of", "json", str(VIDEO)))
    v, a = probe["streams"]
    assert (v["codec_name"], v["width"], v["height"], v["avg_frame_rate"], v["nb_read_frames"]) == (
        "h264", 1080, 1920, "30/1", "270"
    )
    assert float(v["duration"]) == float(probe["format"]["duration"]) == 9
    assert (a["codec_name"], a["sample_rate"], a["channels"]) == ("aac", "48000", 2)
    ffmpeg("-xerror", "-i", str(VIDEO), "-f", "null", "NUL")
    raw = capture("ffmpeg", "-v", "error", "-i", str(VIDEO), "-an", "-vf", "scale=72:128,format=gray",
                  "-c:v", "rawvideo", "-threads:v", "1", "-f", "rawvideo", "-")
    size = 72 * 128
    frames = [raw[pos:pos+size] for pos in range(0, len(raw), size)]
    assert len(frames) == 270
    flat = [i for i, f in enumerate(frames) if max(f) - min(f) < 12]
    mean_diffs = [round(sum(abs(a - b) for a, b in zip(frames[i - 1], f)) / size, 2)
                  for i, f in enumerate(frames) if i]
    loudness = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(VIDEO), "-vn", "-af", "ebur128=peak=true",
         "-f", "null", "NUL"], cwd=ROOT, check=True, capture_output=True, text=True
    ).stderr
    integrated = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", loudness)[-1])
    true_peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", loudness)[-1])
    pcm = array.array("h", capture("ffmpeg", "-v", "error", "-i", str(VIDEO), "-vn", "-f", "s16le", "-"))
    cues = json.loads((WORK / "sfx-cues.json").read_text(encoding="utf-8"))
    for cue in cues:
        start = cue["frame"] * 3200
        window = pcm[start:start + min(9600, round(cue["durationSeconds"] * 96000))]
        cue["decodedFirst100msPeakDbfs"] = round(20 * math.log10(max(map(abs, window)) / 32768), 2)
    configuration = VIDEO.read_bytes()
    settings = re.search(rb"rc=crf[^\x00]{0,52}", configuration)
    assert settings and b"crf=18.0" in settings.group()
    assert true_peak < 0
    return {
        "metadata": {"codec": v["codec_name"], "pixelFormat": v["pix_fmt"], "fps": 30,
                     "width": 1080, "height": 1920, "framesDecoded": 270, "seconds": 9,
                     "audioCodec": "aac", "audioRateHz": 48000, "audioChannels": 2,
                     "encoderSettings": settings.group().decode("ascii", errors="replace")},
        "flatFrameIndices": flat, "fullDecode": "passed",
        "largestLumaChanges": sorted(
            [dict(frame=i + 1, mean8BitLumaDelta=d) for i, d in enumerate(mean_diffs)],
            key=lambda item: item["mean8BitLumaDelta"], reverse=True,
        )[:10],
        "audio": {"integratedLufs": integrated, "truePeakDbtp": true_peak,
                  "decodedClippedSamples": sum(abs(value) >= 32767 for value in pcm), "cues": cues},
    }


if __name__ == "__main__":
    for i, frame in enumerate(CHECKPOINTS, 1):
        still(VIDEO, frame, OUT / f"reanimate_typography_qc_{i:02}.png")
    comparison()
    print(json.dumps(video_stats(), indent=2))

