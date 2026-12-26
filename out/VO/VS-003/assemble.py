"""Place whole-scene B0 takes and mux the untouched picture into two audio variants."""
import hashlib
import json
import math
import re
import subprocess
from array import array
from pathlib import Path

from analyze import ROOT, load, measure, save

SOURCE = ROOT.parent/"make_four_expressions_s2_visual.mp4"
STEM = ROOT.parents[2]/"examples/make-four-expressions-s2/assets/sfx.wav"
STEM = STEM if STEM.exists() else None
SOURCE_HASH = "d4921fc1c8bfd52e7cc41f07ec9bd0144ca8a3285220964aba8257fcf5707943"
FPS, RATE, FRAMES = 30, 48000, 960
STEP, LENGTH = RATE//FPS, RATE*32
OUT_VO = ROOT/"make_vs003_B0_VO_ONLY.wav"
OUT_VO_MP4 = ROOT/"make_vs003_B0_VO_ONLY.mp4"
OUT_MIX = ROOT/"make_vs003_B0_FULL_MIX.mp4"
EDITS = ROOT/"qc"/"placement.json"

def run(*args, payload=None):
    job = subprocess.run([str(arg) for arg in args],input=payload,capture_output=True,check=False)
    if job.returncode:
        raise RuntimeError(job.stderr.decode("utf-8","replace"))
    return job

def ff(*args,payload=None):
    return run("ffmpeg","-hide_banner","-nostdin","-threads","2",*args,payload=payload)

def pcm(path, *, channels=1, filters=None):
    cmd = ["-v","error","-i",path,"-map","0:a:0","-ar",str(RATE),"-ac",str(channels)]
    if filters: cmd += ["-af",filters]
    result = array("f")
    result.frombytes(ff(*cmd,"-c:a","pcm_f32le","-f","f32le","-").stdout)
    return result

def pcm_input(channels):
    return ["-f","f32le","-ar",str(RATE),"-ac",str(channels),"-i","-"]

def meter(source, *, channels=1):
    if isinstance(source,Path):
        job=ff("-nostats","-i",source,"-map","0:a:0","-af","ebur128=peak=true","-f","null","-")
    else:
        job=ff("-nostats",*pcm_input(channels),"-af","ebur128=peak=true","-f","null","-",payload=source.tobytes())
    report=job.stderr.decode("utf-8","replace").split("Summary:")[-1]
    loudness=float(re.search(r"I:\s+(-?[\d.]+) LUFS",report)[1])
    true_peak=float(re.search(r"Peak:\s+(-?[\d.]+) dBFS",report)[1])
    return {"integratedLufs":loudness,"truePeakDbtp":true_peak}

def db_to_linear(db):
    return 10**(db/20)

def ramp_edges(data, milliseconds=8):
    ramp=min(len(data)//2,RATE*milliseconds//1000)
    for i in range(ramp):
        gain=.5-.5*math.cos(math.pi*i/ramp)
        data[i]*=gain
        data[-1-i]*=gain
    return data

def split_words(scene):
    cuts = {
        "SEG_02":" I can't","SEG_03":" Make sure","SEG_04":" I made","SEG_05":" You made",
    }
    text=scene["text"]
    marker=cuts.get(scene["id"])
    if not marker: return [text]
    index=text.index(marker)
    return [text[:index],text[index+1:]]

def take(scene, placement):
    ident=scene["id"]
    raw=ROOT/"raw"/(ident+".wav")
    stats=measure(raw)
    clip=pcm(raw,filters="highpass=f=55")
    a,b=map(lambda s:round(s*RATE),stats["recommendedTrim"])
    clip=clip[a:b]
    edit=placement[ident]
    cut=edit.get("silenceEdit")
    split = edit.get("englishOnset")
    if cut:
        xa,xb=map(lambda s:round(s*RATE)-a,cut["sourceSeconds"])
        assert 0<xa<xb<len(clip)
        assert max(map(abs,clip[xa:xb]))<=.025, (ident,"pause contains appreciable energy")
        new_length=round(cut["finalSeconds"]*RATE)
        assert new_length>=0
        left,right=clip[:xa],clip[xb:]
        for offset in range(1,241):
            gain=(offset-1)/240
            left[-offset]*=gain
            right[offset-1]*=gain
        clip=left+array("f",[0])*new_length+right
        silence_delta=new_length-xb+xa
    else:
        silence_delta=0
    tempo=edit.get("tempo",1)
    if tempo!=1:
        assert .92<=tempo<=1.08
        result=ff("-v","error",*pcm_input(1),"-af",f"atempo={tempo}","-f","f32le","-",payload=clip.tobytes())
        clip=array("f")
        clip.frombytes(result.stdout)
    if split is not None:
        split=(round(split*RATE)-a+silence_delta)/tempo
    mark=edit["startFrame"]*STEP
    assert scene["window"][0]*STEP<=mark and mark+len(clip)<=scene["window"][1]*STEP, (ident,mark/STEP,(mark+len(clip))/STEP)
    before=meter(clip)
    local_gain=min(3,max(-3,-20-before["integratedLufs"]))
    for i in range(len(clip)): clip[i]*=db_to_linear(local_gain)
    clip=ramp_edges(clip)
    assert len(clip)>0
    starts=[mark]
    if split is not None: starts.append(mark+round(split))
    end=mark+len(clip)
    cues=[]
    for cue_id,text,start,stop in zip(scene["cueIds"],split_words(scene),starts,starts[1:]+[end]):
        cues.append({"id":cue_id,"text":text,"startSample":start,"endSampleExclusive":stop,
            "startFrame":round(start/STEP),"endFrameExclusive":math.ceil(stop/STEP),
            "startSeconds":round(start/RATE,4),"endSeconds":round(stop/RATE,4),
            "boundaryEvidence":edit.get("boundaryEvidence","Scene clip placement and measured trim.")})
    return clip, {"id":ident,"approvedText":scene["text"],"anchorFrames":scene["anchorFrames"],
        "visibleAction":scene["visual"],"rawDurationSeconds":stats["seconds"],"sourceTrimSampleRangeAt48k":[a,b],
        "startSample":mark,"endSampleExclusive":end,"startFrame":mark//STEP,"endFrameExclusive":math.ceil(end/STEP),
        "silenceEdit":cut,"tempo":tempo,"segmentLevelGainDb":round(local_gain,2),"cues":cues}

def probe(path):
    return json.loads(run("ffprobe","-v","error","-count_frames","-show_streams","-show_format","-of","json",path).stdout)

def picture_hash(path):
    return ff("-v","error","-i",path,"-map","0:v:0","-c","copy","-f","streamhash","-hash","sha256","-").stdout.decode().strip()

def write_wav(path, data, channels):
    ff("-v","error","-y",*pcm_input(channels),"-c:a","pcm_s24le",path,payload=data.tobytes())

def mux(audio, output):
    ff("-v","error","-y","-i",SOURCE,"-i",audio,"-map","0:v:0","-map","1:a:0","-map_metadata","-1",
        "-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart",output)

def inspect_video(path, digest):
    info=probe(path)
    video=next(s for s in info["streams"] if s["codec_type"]=="video")
    audio=next(s for s in info["streams"] if s["codec_type"]=="audio")
    assert (video["width"],video["height"],video["avg_frame_rate"],video["nb_read_frames"],video["codec_name"])==(1080,1920,"30/1","960","h264")
    assert float(video["duration"])==float(info["format"]["duration"])==float(audio["duration"])==32
    assert picture_hash(path)==digest
    ff("-v","error","-xerror","-i",path,"-f","null","-")
    levels=meter(path)
    assert levels["truePeakDbtp"]<-1, levels
    return {"bytes":path.stat().st_size,"videoStreamHash":digest,"duration":32,"decodedFrames":960,
        "videoCodec":"h264","audioCodec":audio["codec_name"],"sampleRate":int(audio["sample_rate"]),"channels":audio["channels"],**levels}

def assemble():
    with SOURCE.open("rb") as f:
        assert hashlib.file_digest(f,"sha256").hexdigest()==SOURCE_HASH
    placements=load(EDITS)
    vo=array("f",[0])*LENGTH
    rows=[]
    prev=0
    for scene in load(ROOT/"qc"/"scene_plan.json"):
        clip,row=take(scene,placements)
        begin,end=row["startSample"],row["endSampleExclusive"]
        assert begin>=prev and end<=LENGTH
        vo[begin:end]=clip
        prev=end
        rows.append(row)
    pre=meter(vo)
    gain=min(-18-pre["integratedLufs"], -2.8-pre["truePeakDbtp"])
    for i in range(len(vo)): vo[i]*=db_to_linear(gain)
    assert not any(vo[:1600]) and not any(vo[-1600:])

    # Compare the lossless project stem to the actual encoded SFX before preferring it.
    embedded=pcm(SOURCE,channels=2)
    sfx=pcm(STEM,channels=2) if STEM else embedded
    assert len(embedded)>=2*LENGTH and len(sfx)>=2*LENGTH
    cross=orig=ref=0.
    for i in range(0,2*LENGTH,13):
        cross+=embedded[i]*sfx[i]
        orig+=embedded[i]**2
        ref+=sfx[i]**2
    correlation=cross/math.sqrt(orig*ref)
    assert correlation>.96, correlation

    mix=array("f")
    duck=1.
    cap=db_to_linear(-1.5)
    power=math.sqrt(.5)
    for start in range(0,LENGTH,480):
        voiced=max(map(abs,vo[start:start+480]))>.006
        target=cap if voiced else 1.
        smoothing=.23 if voiced else .085
        for i in range(start,start+480):
            # Smoothed gain keeps the original transients and stereo field intact.
            duck+=((target-duck)*smoothing)/480
            center=vo[i]*power
            mix.extend((sfx[2*i]*duck+center,sfx[2*i+1]*duck+center))
    mix_wav=ROOT/"qc"/"mix_pcm.wav"
    write_wav(OUT_VO,vo,1)
    write_wav(mix_wav,mix,2)
    mux(OUT_VO,OUT_VO_MP4)
    mux(mix_wav,OUT_MIX)
    digest=picture_hash(SOURCE)
    outputs={p.name:inspect_video(p,digest) for p in (OUT_VO_MP4,OUT_MIX)}
    outputs[OUT_VO.name]={"bytes":OUT_VO.stat().st_size,"duration":32,"audioCodec":"pcm_s24le",
        "sampleRate":RATE,"channels":1,"framesOfAudio":len(vo),**meter(OUT_VO)}
    save(ROOT/"VO_TIMING_MAP.json",{"fps":FPS,"sampleRate":RATE,"durationFrames":FRAMES,
        "convention":"Zero-based. Scene clip starts are on frame boundaries. Cue subdivision identifies the approximate English onset from audio evidence. End bounds are exclusive.",
        "scenes":rows})
    save(ROOT/"qc"/"verification.json",{"sourcePath":str(SOURCE),"sourceSHA256":SOURCE_HASH,
        "originalPictureStreamHash":digest,"originalAudio":{**meter(SOURCE),"content":"25 authored stereo SFX. No music or narration."},
        "sfxSource":str(STEM or SOURCE),"sourceStemCorrelation":round(correlation,5),"duckCapDb":-1.5,
        "voGlobalGainDb":round(gain,2),"pictureCopied":True,"audioProcessing":"55 Hz high-pass, static gain matching, 8 ms tapered clip edges, bounded SFX ducking, no pitch or formant shifting.",
        "allPublishedOutputs":outputs})
    print(json.dumps(outputs,indent=2),flush=True)

if __name__=="__main__":
    assemble()
