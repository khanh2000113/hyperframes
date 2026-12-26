"""Measure raw takes and screen wording using the locally cached Whisper model."""
import hashlib
import json
import math
import subprocess
import sys
import wave
from array import array
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent
MODEL = Path("C:/Github/VieNeu-TTS/.vone-cache/asr/ggml-large-v3-turbo-q5_0.bin")

def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))

def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def measure(path):
    with wave.open(str(path), "rb") as f:
        assert f.getnchannels() == 1 and f.getsampwidth() == 2
        rate = f.getframerate()
        signal = array("h", f.readframes(f.getnframes()))
    step = rate//100
    levels = [math.sqrt(sum(x*x for x in signal[i:i+step])/step)/32768 for i in range(0,len(signal),step)]
    threshold = max(.00125, max(levels)*.013)
    audible = [i for i,rms in enumerate(levels) if rms>=threshold]
    begin, end = audible[0]/100, min(len(signal)/rate,(audible[-1]+1)/100)
    gates = []
    gap = None
    for i in audible:
        if gap is not None and i-gap>=7:
            gates.append({"from":(gap+1)/100,"to":i/100,"seconds":(i-gap-1)/100})
        gap=i
    return {"seconds":len(signal)/rate,"sampleRate":rate,"firstEnergySeconds":begin,"lastEnergySeconds":end,
        "recommendedTrim":[max(0,begin-.04), min(len(signal)/rate,end+.065)],
        "peakDbFS":round(20*math.log10(max(map(abs,signal))/32768),2),"internalValleys":gates}

def transcribe(raw, label, language="auto"):
    # FFmpeg's model option goes through two filter parsers. Use a relative file
    # from the cached model's directory so Windows drive-letter escaping is unnecessary.
    output = ROOT/"qc"/(label+".ndjson")
    parts = output.as_posix().split(":",1)
    escaped = parts[0]+r"\:"+parts[1]
    filt = f"whisper=model={MODEL.name}:language={language}:queue=12:format=json:destination='{escaped}':use_gpu=false"
    result = subprocess.run(["ffmpeg","-nostdin","-hide_banner","-loglevel","error","-y","-i",str(raw),
        "-af",filt,"-f","null","-"],cwd=MODEL.parent,capture_output=True,text=True,encoding="utf-8",errors="replace",timeout=180)
    if result.returncode:
        raise RuntimeError(result.stderr)
    return [json.loads(line) for line in output.read_text(encoding="utf-8").splitlines() if line.strip()]

def main():
    files = sorted((ROOT/"raw").glob("SEG_*.wav"))
    measures = {p.stem:measure(p) for p in files if len(p.stem)==6}
    save(ROOT/"qc"/"raw_measurements.json",measures)
    print(json.dumps(measures,ensure_ascii=False,indent=2),flush=True)
    if "--asr" in sys.argv:
        evidence = ROOT/"qc"/"asr_summary.json"
        prior = load(evidence) if evidence.exists() else {"model":str(MODEL),"takes":{}}
        if "modelSha256" not in prior:
            with MODEL.open("rb") as f:
                prior["modelSha256"]=hashlib.file_digest(f,"sha256").hexdigest()
        for name in measures:
            if name in prior["takes"]: continue
            print("ASR",name,flush=True)
            try:
                prior["takes"][name]=transcribe(ROOT/"raw"/(name+".wav"),name)
            except (RuntimeError,subprocess.TimeoutExpired) as error:
                prior["takes"][name]={"error":str(error)}
            save(evidence,prior)

if __name__=="__main__":
    main()
