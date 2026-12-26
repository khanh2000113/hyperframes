"""Check the encoded delivery and build the compact sheet from decoded MP4 frames."""
import array
import json
import math
from pathlib import Path
import re
import subprocess
import wave

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out/test 05.1"
VIDEO = OUT / "reanimate_typography_object_morphing_test_05_1.mp4"
RATE = 48000
FRAMES = 360
SHEET = [18,36,49,65,79,92,110,124,134,145,167,195,217,236,252,267,290,309,325,352]


def ffmpeg(*args):
    return subprocess.run(["ffmpeg", "-hide_banner", *args], cwd=HERE, check=True, capture_output=True)


def correlation(left, right):
    power = math.sqrt(sum(a*a for a in left)*sum(b*b for b in right))
    return sum(a*b for a,b in zip(left,right))/power if power else 0


def inspect_audio():
    encoded = array.array("f")
    encoded.frombytes(ffmpeg("-v","error","-i",str(VIDEO),"-map","0:a:0","-f","f32le","-").stdout)
    with wave.open(str(HERE/"work/sfx.wav"),"rb") as src:
        reference = array.array("h")
        reference.frombytes(src.readframes(src.getnframes()))
    onsets = json.loads((OUT/"sfx_cue_sheet.json").read_text())["cues"]
    matches = []
    for cue in onsets:
        start=cue["startSample"]
        end=start+min(cue["lengthSamples"],3600)
        source=reference[start*2:end*2:2]
        sample_matches = [
            (correlation(source,encoded[(start+delta)*2:(end+delta)*2:2]),delta)
            for delta in range(-12,13)
        ]
        score,lag=max(sample_matches)
        matches.append({"event":cue["event"],"frame":cue["frame"],"startSample":start,
                        "bestLagSamples":lag,"waveformCorrelation":round(score,5)})
    peak=max(map(abs,encoded))
    # Oversample decoded PCM for intersample peak estimation.
    oversampled=array.array("f")
    oversampled.frombytes(ffmpeg("-v","error","-i",str(VIDEO),"-map","0:a:0","-ar","192000","-f","f32le","-").stdout)
    true_peak=max(map(abs,oversampled))
    clipped=sum(abs(v)>=1 for v in encoded)
    return {"decodedSamplesPerChannel":len(encoded)//2,"rmsDbfs":20*math.log10(math.sqrt(sum(v*v for v in encoded)/len(encoded))),
            "samplePeakDbfs":20*math.log10(peak),"oversampledPeakDbtp":20*math.log10(true_peak),
            "clippedSamples":clipped,"minimumCueCorrelation":min(m["waveformCorrelation"] for m in matches),
            "maximumAbsoluteLagSamples":max(abs(m["bestLagSamples"]) for m in matches),"cueMatches":matches}


def inspect_picture():
    gray=ffmpeg("-v","error","-i",str(VIDEO),"-map","0:v:0","-vf","scale=54:96,format=gray",
                "-f","rawvideo","-threads","1","-").stdout
    size=54*96
    foreground=[sum(value<112 for value in gray[i:i+size]) for i in range(0,len(gray),size)]
    blank=[f for f,count in enumerate(foreground) if count<8]
    black=ffmpeg("-nostats","-i",str(VIDEO),"-an","-vf","blackdetect=d=0:pix_th=0.10","-f","null","-")
    intervals=[line for line in black.stderr.decode(errors="replace").splitlines() if "black_start:" in line]
    return {"decodedFrames":len(foreground),"threshold":"Fewer than 8 downsampled 54×96 luma pixels below 112.",
            "minimumForegroundPixels":min(foreground),"blankFrameIndexes":blank,"ffmpegBlackIntervals":intervals}


def sheet():
    selection="+".join(f"eq(n,{frame})" for frame in SHEET)
    font="../../experiments/typography-transfer-02/public/be-vietnam-pro-600.ttf"
    labels=[f"drawtext=fontfile={font}:text='F{frame:03d}':x=8:y=3:fontsize=13:fontcolor=white:enable='eq(n,{i})'"
            for i,frame in enumerate(SHEET)]
    filters=[f"select='{selection}'","scale=162:288","pad=166:310:2:20:color=0x242329",*labels,"tile=5x4"]
    ffmpeg("-loglevel","error","-y","-i",str(VIDEO),"-vf",",".join(filters),"-frames:v","1","-q:v","2",str(OUT/"qc_contact_sheet.jpg"))


def main():
    probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-count_frames","-show_format","-show_streams","-of","json",str(VIDEO)]))
    v,a=probe["streams"]
    names=["codec_name","width","height","r_frame_rate","avg_frame_rate","nb_read_frames","duration","pix_fmt"]
    picture={k:v[k] for k in names}
    audio={k:a[k] for k in ["codec_name","profile","sample_rate","channels","channel_layout","duration"]}
    stream_bytes=VIDEO.read_bytes()
    crf=re.search(rb"crf=([0-9.]+)",stream_bytes)
    blank=inspect_picture()
    sound=inspect_audio()
    result={"path":str(VIDEO),"fileBytes":VIDEO.stat().st_size,"durationSeconds":float(probe["format"]["duration"]),
            "picture":picture,"audio":audio,"x264CrfFromSei":float(crf.group(1)) if crf else None,
            "blankFrameDetection":blank,"decodedAudio":sound}
    (OUT/"render_validation.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    assert (v["width"],v["height"],v["avg_frame_rate"],v["nb_read_frames"],v["codec_name"])==(1080,1920,"30/1","360","h264")
    assert result["durationSeconds"]==12 and result["x264CrfFromSei"]==18
    assert (audio["codec_name"],audio["channels"],audio["sample_rate"])==("aac",2,"48000")
    assert not blank["blankFrameIndexes"] and not blank["ffmpegBlackIntervals"] and blank["decodedFrames"]==FRAMES
    assert sound["clippedSamples"]==0 and sound["oversampledPeakDbtp"]<0 and sound["minimumCueCorrelation"]>.80
    sheet()
    print(json.dumps({k:v for k,v in result.items() if k!="decodedAudio"},indent=2))
    print({k:v for k,v in sound.items() if k!="cueMatches"})


if __name__=="__main__":
    main()


