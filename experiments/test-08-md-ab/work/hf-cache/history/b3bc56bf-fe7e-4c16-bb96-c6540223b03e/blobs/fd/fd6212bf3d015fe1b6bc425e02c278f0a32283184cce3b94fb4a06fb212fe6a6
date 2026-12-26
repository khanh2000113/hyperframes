"""Verify the two encoded clips and create the single synchronized review render."""
import array
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import wave

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out/test 08-md-ab"
PILOT = HERE.parents[1] / "out/test 08/series3_pilot_01_4_everyday_phrasal_verbs.mp4"
A = OUT / "test_08_md_ab_A_baseline.mp4"
B = OUT / "test_08_md_ab_B_motion_design.mp4"
PAIR = OUT / "test_08_md_ab_side_by_side.mp4"
FRAMES, RATE = 179, 48000


def ff(*args):
    return subprocess.check_output(["ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", *map(str, args)], cwd=HERE)


def sample_frames(path, filt, fmt="rawvideo"):
    return ff("-i", path, "-map", "0:v:0", "-vf", filt, "-fps_mode", "passthrough",
              "-an", "-f", fmt, "-threads", "1", "-")


def inspect(path, width, audio_tracks):
    movie = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames",
                           "-show_format", "-show_streams", "-of", "json", str(path)]))
    v, *tracks = movie["streams"]
    assert len(tracks) == audio_tracks
    assert (v["width"], v["height"], v["avg_frame_rate"], v["nb_read_frames"], v["codec_name"]) == (width, 1920, "30/1", "179", "h264")
    assert abs(float(v["duration"]) - FRAMES/30) < 0.00001
    assert all((t["codec_name"], t["sample_rate"], t["channels"]) == ("aac", "48000", 2) for t in tracks)
    assert all(abs(float(t["duration"]) - FRAMES/30) < .002 for t in tracks)
    crf = re.search(rb"crf=([0-9.]+)", path.read_bytes())
    gray = sample_frames(path, f"scale={width // 10}:192,format=gray")
    step = (width // 10) * 192
    assert len(gray) == step * FRAMES
    blank = [i for i in range(FRAMES) if sum(v < 112 for v in gray[i*step:(i+1)*step]) < 8]
    assert not blank
    aud = []
    for index, t in enumerate(tracks):
        pcm = array.array("f")
        pcm.frombytes(ff("-i", path, "-map", f"0:a:{index}", "-ar", "192000", "-f", "f32le", "-"))
        peak = max(map(abs, pcm))
        clip = sum(abs(s) >= 1 for s in pcm)
        assert peak < 1 and clip == 0
        aud.append({"codec": t["codec_name"], "profile": t.get("profile"), "rate": t["sample_rate"], "channels": t["channels"],
                    "durationSeconds": float(t["duration"]), "peakDbtp": 20 * math.log10(peak), "overSampledClips": clip})
    return {"path":str(path), "bytes":path.stat().st_size,"frames":int(v["nb_read_frames"]), "fps":v["avg_frame_rate"],
            "width":width, "height":v["height"], "durationSeconds":float(v["duration"]), "codec":v["codec_name"],
            "x264Crf":float(crf.group(1)) if crf else None, "blankFrames":blank, "audio":aud}


def compare_audio():
    encoded = array.array("f")
    encoded.frombytes(ff("-i", B, "-vn", "-f", "f32le", "-"))
    with wave.open(str(HERE/"work/sfx.wav"),"rb") as src:
        reference = array.array("h")
        reference.frombytes(src.readframes(src.getnframes()))
    cues = json.loads((OUT/"sfx_cue_sheet.json").read_text(encoding="utf8"))["cues"]
    results = []
    for cue in cues:
        start=cue["startSample"]
        end=start+min(cue["lengthSamples"],3600)
        source=reference[start*2:end*2:2]
        aa=sum(a*a for a in source)
        def compare(delta):
            actual=encoded[(start+delta)*2:(end+delta)*2:2]
            return sum(a*b for a,b in zip(actual,source))/math.sqrt(aa*sum(b*b for b in actual))
        correlation,lag=max((compare(delta),delta) for delta in range(-24,25))
        assert correlation > .90
        results.append({"event":cue["event"], "sourceFrame":cue["frame"]+211, "lagSamples":lag,
                        "correlation":round(correlation,5)})
    return results


def make_pair():
    # The two audio streams allow comparisons without stacking both mixes over each other.
    ff("-y", "-i", A, "-i", B, "-filter_complex_threads", "2", "-filter_complex", "[0:v][1:v]hstack=inputs=2[v]",
       "-map", "[v]", "-map", "1:a:0", "-map", "0:a:0", "-metadata:s:a:0", "handler_name=B motion design",
       "-metadata:s:a:1", "handler_name=A baseline", "-disposition:a:0", "default", "-disposition:a:1", "0",
       "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy",
       "-movflags", "+faststart", PAIR)


def sheet():
    frames=[235,249,262,285,299,314,326,344,374]
    select="+".join(f"eq(n,{f-211})" for f in frames)
    for video,id in [(A,"A"),(B,"B")]:
        labels=[f"drawtext=fontfile=be-vietnam-pro-600.ttf:text='{id}  F{f}':x=8:y=3:fontsize=14:fontcolor=white:enable='eq(n,{i})'"
                for i,f in enumerate(frames)]
        chain=",".join([f"select='{select}'","scale=174:309","pad=178:336:2:23:color=0x242329",*labels,"tile=9x1"])
        ff("-y","-i",video,"-vf",chain,"-frames:v","1","-q:v","2",HERE/f"work/sheet-{id}.jpg")
    ff("-y","-i",HERE/"work/sheet-A.jpg","-i",HERE/"work/sheet-B.jpg","-filter_complex","vstack",
       "-frames:v","1","-q:v","2",OUT/"before_after_contact_sheet.jpg")


def main():
    data={"A":inspect(A,1080,1),"B":inspect(B,1080,1)}
    assert data["B"]["x264Crf"] == 18
    pilot_hash=hashlib.sha256(PILOT.read_bytes()).hexdigest()
    assert pilot_hash=="3d36c7a52f60fe3bea95063712919d03c47edaf94bf3712d4a2ffede5223dca7"
    left=sample_frames(PILOT,"trim=start_frame=211:end_frame=390,setpts=PTS-STARTPTS,format=yuv420p","framemd5")
    right=sample_frames(A,"format=yuv420p","framemd5")
    stamps=lambda m:[line.split(b",")[-1].strip().decode() for line in m.splitlines() if not line.startswith(b"#")]
    assert len(stamps(left))==FRAMES and stamps(left)==stamps(right)
    data["baselineMasterSha256"]=pilot_hash
    data["baselineDecodedPictureExact"]=True
    data["encodedCueMatches"]=compare_audio()
    make_pair()
    data["sideBySide"]=inspect(PAIR,2160,2)
    sheet()
    (OUT/"export_validation.json").write_text(json.dumps(data,indent=2)+"\n",encoding="utf8")
    print(json.dumps({k:v for k,v in data.items() if k!="encodedCueMatches"},indent=2))
    print(data["encodedCueMatches"])


if __name__=="__main__":
    main()
