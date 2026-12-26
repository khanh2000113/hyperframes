"""Derive the silent and PCM masters and verify the delivered streams."""
import json
from pathlib import Path
import shutil
import subprocess
import wave

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parents[1] / "out/test 08.1"
STEM = "series3_pilot_01_4_everyday_phrasal_verbs_v2"
VIDEO = OUT / f"{STEM}.mp4"
SILENT = OUT / f"{STEM}_visual_master.mp4"
AUDIO = OUT / f"{STEM}_sfx.wav"


def run(*args):
    return subprocess.check_output(args)


def stream_hash(path):
    return run("ffmpeg", "-v", "error", "-i", str(path), "-map", "0:v:0", "-c", "copy",
               "-f", "streamhash", "-hash", "sha256", "-").decode().strip()


def main():
    run("ffmpeg", "-v", "error", "-y", "-i", str(VIDEO), "-map", "0:v:0", "-c:v", "copy",
        "-movflags", "+faststart", str(SILENT))
    shutil.copyfile(ROOT / "work/sfx.wav", AUDIO)
    probe = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-of", "json", str(SILENT)))
    assert len(probe["streams"]) == 1 and probe["streams"][0]["codec_type"] == "video"
    identity = stream_hash(VIDEO)
    assert identity == stream_hash(SILENT)
    with wave.open(str(AUDIO), "rb") as track:
        frames, channels, rate, width = track.getnframes(), track.getnchannels(), track.getframerate(), track.getsampwidth()
    assert (frames, channels, rate, width) == (28 * 48000, 2, 48000, 2)
    decoded = run("ffmpeg", "-v", "error", "-i", str(VIDEO), "-an", "-vf",
                  "select='eq(n,0)+eq(n,839)',scale=270:480,format=gray",
                  "-fps_mode", "passthrough", "-c:v", "rawvideo", "-threads", "1", "-f", "rawvideo", "-")
    size = 270 * 480
    assert len(decoded) == 2 * size
    diff = [abs(a-b) for a,b in zip(decoded[:size], decoded[size:])]
    details = {"master": str(VIDEO), "silentVisualMaster": str(SILENT), "separateSfxTrack": str(AUDIO),
               "fileBytes": {p.name: p.stat().st_size for p in [VIDEO, SILENT, AUDIO]},
               "videoPacketStreamHash": identity, "silentMasterPictureIdentical": True,
               "seamMeanLumaDifferenceAt270x480": sum(diff) / size,
               "seamSharePixelsWithin8Luma": sum(p <= 8 for p in diff) / size,
               "wav": {"sampleRate": rate, "channels": channels, "sampleFrames": frames, "bitDepth": 8*width}}
    (OUT / "delivery_validation.json").write_text(json.dumps(details, indent=2)+"\n")
    print(json.dumps(details, indent=2))


if __name__ == "__main__":
    main()

