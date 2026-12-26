"""Extract evidence from the encoded master and verify every delivered stream."""
from array import array
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import wave

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out"
WORK = HERE / "work"
MASTER = OUT / "make_four_useful_expressions.mp4"
STILLS = (173,405,620,780)
STORY = (0,30,59,93,122,173,238,272,332,405,476,520,570,620,656,710,739,780,840,871,916,944,952,959)
GAIT = (214,223,236,248,260,272,284,296,308,321,335,508,514,518,525,530,535,541,548,552,557,563,
        568,575,581,588,594,597,603,610,620,629,668,683,696,713)
CONTACT = (122,165,209,332,405,620,729,739,747,755,780,793)
SEAM = (944,945,949,952,955,958,959,0,1,8,17,23)

def run(*args):
    return subprocess.run(args,check=True,capture_output=True).stdout

def ff(*args):
    return run("ffmpeg","-hide_banner","-nostdin","-v","error","-y",*args)

def sheet(name,frames,width,height,columns,rows,crop=None):
    manifest = WORK/(name+".txt")
    manifest.write_text("".join(f"file 'decoded-{f:04}.png'\n" for f in frames),encoding="ascii")
    filters = [] if crop is None else ["crop="+crop]
    filters.extend([f"scale={width}:{height}", "setsar=1",
                    f"tile={columns}x{rows}:padding=3:margin=4:color=0xbba99b"])
    ff("-f","concat","-safe","0","-i",str(manifest),"-vf",",".join(filters),
       "-frames:v","1",str(WORK/(name+".png")))

def main():
    probe = json.loads(run("ffprobe","-v","error","-count_frames","-show_streams","-show_format","-of","json",str(MASTER)))
    video,audio=probe["streams"]
    assert (video["codec_name"],video["width"],video["height"],video["avg_frame_rate"],int(video["nb_read_frames"]))==("h264",1080,1920,"30/1",960)
    assert float(video["duration"])==32 and float(probe["format"]["duration"])==32
    assert audio["codec_name"]=="aac" and int(audio["sample_rate"])==48000 and audio["channels"]==2
    ff("-xerror","-i",str(MASTER),"-map","0:v:0","-map","0:a:0","-f","null","-")
    options = re.search(rb"rc=crf[ -~]*?crf=([0-9.]+)",MASTER.read_bytes())
    assert options and float(options.group(1))==18

    frames = sorted(set(STORY+STILLS+GAIT+CONTACT+SEAM))
    select = "+".join(f"eq(n\\,{f})" for f in frames)
    ff("-i",str(MASTER),"-vf","select="+select,"-fps_mode","passthrough","-start_number","0",
       "-threads","2",str(WORK/"capture-%03d.png"))
    for i,f in enumerate(frames):
        (WORK/f"capture-{i:03}.png").replace(WORK/f"decoded-{f:04}.png")
    for i,f in enumerate(STILLS,1):
        shutil.copyfile(WORK/f"decoded-{f:04}.png",OUT/f"make_four_qc_{i:02}.png")
    sheet("story-sheet",STORY,156,277,6,4)
    sheet("gait-sheet",GAIT,172,128,6,6,"1080:804:0:713")
    sheet("contact-sheet",CONTACT,206,157,4,3,"1080:820:0:690")
    sheet("loop-sheet",SEAM,130,231,6,2)

    def pixels(f):
        return ff("-i",str(WORK/f"decoded-{f:04}.png"),"-f","rawvideo","-pix_fmt","rgb24","-")
    first,last=pixels(0),pixels(959)
    difference = sum(abs(a-b) for a,b in zip(first,last))/len(first)
    exact = sum(a==b for a,b in zip(first,last))/len(first)
    pcm = array("f")
    pcm.frombytes(ff("-i",str(MASTER),"-map","0:a:0","-acodec","pcm_f32le","-f","f32le","-"))
    peak=max(map(abs,pcm))
    assert peak<.5
    cues=json.loads((OUT/"make_four_sfx_cues.json").read_text(encoding="utf-8"))["cues"]
    detected=[]
    for cue in cues:
        s=cue["startSample"]
        end=s+cue["lengthSamples"]
        event_peak = max(map(abs, pcm[2*s:2*end]))
        detected.append(dict(frame=cue["frame"],event=cue["event"],maxDecodedAmplitude=event_peak))
    authored = array("h")
    with wave.open(str(WORK/"sfx.wav"),"rb") as foley:
        authored.frombytes(foley.readframes(foley.getnframes()))
    # Compare short windows on the real encoded stream and the input stems at six frame events.
    alignment = []
    for event in ("gold-touch","check","arrival-left-2","cake-land","unwrap","bookmark"):
        cue = next(c for c in cues if c["event"]==event)
        start = cue["startSample"]
        count = min(3000,cue["lengthSamples"])
        def similarity(offset):
            a = authored[2*start:2*(start+count):8]
            b = pcm[2*(start+offset):2*(start+offset+count):8]
            denominator = math.sqrt(sum(x*x for x in a)*sum(y*y for y in b))
            return sum(x*y for x,y in zip(a,b))/denominator if denominator else 0
        zero = similarity(0)
        alternate = max(similarity(-1600),similarity(1600))
        alignment.append(dict(event=event,frame=cue["frame"],decodedCorrelationAtDeclaredTime=round(zero,4),
                              bestOneFrameShiftCorrelation=round(alternate,4)))
    evidence=dict(video=video,audio=audio,container=probe["format"],crf=float(options.group(1)),
                  decodeAllStreams=True,decodedPeakDbfs=20*math.log10(peak),eventWindowPeaks=detected,sampleAlignment=alignment,
                  loop=dict(firstFrame=0,lastFrame=959,meanAbsoluteRgbDifference=difference,
                            identicalChannelSamplesFraction=exact,
                            first20msPeak=max(map(abs,pcm[:1920])),
                            last20msPeak=max(map(abs,pcm[2*(32*48000-960):2*32*48000]))),
                  frames=frames)
    (WORK/"master-verification.json").write_text(json.dumps(evidence,indent=2)+"\n")
    print(json.dumps({k:evidence[k] for k in ("crf","decodedPeakDbfs","loop")},indent=2))

if __name__ == "__main__":
    main()
