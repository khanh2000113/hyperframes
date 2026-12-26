"""Submit the seven approved, whole-scene scripts to the installed B0 API."""
import hashlib
import io
import json
import time
import urllib.request
import uuid
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OLD = Path("C:/Github/VoiceStudio/voice_rnd/VS-002.1")
CACHE = Path("C:/Github/VoiceStudio/environment/models")
BASE = "http://127.0.0.1:3900"

def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))

def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def get(path):
    with urllib.request.urlopen(BASE + path, timeout=30) as response:
        return json.load(response)

def sha(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()

def generate(fields):
    boundary = uuid.uuid4().hex
    body = b"".join(
        (f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n'
         f'{value}\r\n').encode("utf-8") for name, value in fields.items()
    ) + f"--{boundary}--\r\n".encode()
    request = urllib.request.Request(BASE + "/generate", data=body,
        headers={"Content-Type":f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(request, timeout=300) as response:
        return response.read(), {k.lower(): v for k,v in response.headers.items() if k.lower().startswith("x-")}

def main():
    original = read(OLD/"CANDIDATE_B_ORIGINAL.json")
    history = read(OLD/"GENERATION_MANIFEST.json")
    b0 = next(v for v in history["variants"] if v["id"]=="B0")
    health = get("/health")
    openapi = get("/openapi.json")
    assert "/generate" in openapi["paths"] and health["version"] == original["version"]
    profiles = get("/profiles")
    locked = [p for p in profiles if p.get("name")=="B0_LOCKED_V1"]
    profile = get("/profiles/"+(locked[0]["id"] if locked else b0["profileId"]))
    snapshot = original["profileSnapshot"]
    if locked:
        assert len(locked)==1 and profile["is_locked"] and profile["locked_audio_path"], "Incomplete locked B0 profile"
        assert profile["seed"]==original["seed"], "Locked seed differs from approved VS-002.1 B0"
    else:
        for field in ("id","kind","instruct","language","seed","vd_states"):
            assert profile[field] == snapshot[field], (field,profile[field],snapshot[field])
        assert not profile["ref_audio_path"] and not profile["locked_audio_path"]
    quants = get("/engines/omnivoice-gguf/quants")
    device = quants["hardware"]
    assert device["device"] == history["device"]["device"] and device["gpu_name"] == history["device"]["gpu_name"], device
    assert quants["runtime"]["ready"] and quants["in_use"]=="omnivoice-base-Q8_0.gguf", quants
    model = original["model"].copy()
    model_dir = CACHE/"models--Serveurperso--OmniVoice-GGUF"/"snapshots"/model["revision"]
    model["fileHashes"]={name:sha(model_dir/name) for name in model["artifactNames"]}
    assert set(model["fileHashes"].values())=={
        "2882d887921798aea13d45236556bdf8012842ab6f8cd2690943eead6289f298",
        "75204fa566a8e30984e7a1066da6557184c9fd099c8f1bc0cb5b9415edfec255"}
    parameters = {k:v for k,v in b0["payload"].items() if k!="text"}
    parameters["profile_id"]=profile["id"]
    path=ROOT/"VO_GENERATION_MANIFEST.json"
    prior=read(path) if path.exists() else {}
    manifest={
        "candidate":"B0","benchmark":"VS-003","engine":original["engine"],"api":BASE+"/generate",
        "version":health["version"],"profileSelection":"B0_LOCKED_V1" if locked else "Original VS-002.1 B0",
        "lockedProfileFound":bool(locked),"profile":{k:profile[k] for k in ("id","name","kind","seed","instruct","language","is_locked")},
        "device":device,"model":model,"priorConfiguration":str(OLD/"CANDIDATE_B_ORIGINAL.json"),
        "goldenSamples":[{"file":str(p),"sha256":sha(p)} for p in (OLD/"raw").glob("B0_script_0?.wav")],
        "engineParameters":parameters,"originalDefaults":original["defaults"],
        "delivery":"Whole-scene phrasing, retained approved profile and sampling, no engine prompt tags.",
        "takes":prior.get("takes",[]),
    }
    save(path,manifest)
    for scene in read(ROOT/"qc/scene_plan.json"):
        wav=ROOT/"raw"/(scene["id"]+".wav")
        payload={**parameters,"text":scene["text"]}
        previous=next((t for t in manifest["takes"] if t["segment"]==scene["id"]),None)
        if previous and wav.exists() and previous["request"]==payload and sha(wav)==previous["sha256"]:
            print("Reused verified VS-003 take",scene["id"],flush=True)
            continue
        print("Generating",scene["id"],flush=True)
        start=time.perf_counter()
        audio,headers=generate(payload)
        with wave.open(io.BytesIO(audio),"rb") as f:
            duration=f.getnframes()/f.getframerate()
            fmt={"sampleRate":f.getframerate(),"channels":f.getnchannels(),"sampleWidthBytes":f.getsampwidth()}
        assert duration>0 and headers.get("x-seed")==str(profile["seed"]),(headers,duration)
        wav.write_bytes(audio)
        if previous: manifest["takes"].remove(previous)
        manifest["takes"].append({"segment":scene["id"],"file":"raw/"+wav.name,"request":payload,"sha256":sha(wav),
            "bytes":len(audio),"durationSeconds":duration,"format":fmt,"wallSeconds":round(time.perf_counter()-start,3),
            "responseHeaders":headers})
        save(path,manifest)
        print(f"{scene['id']}: {duration:.3f}s",flush=True)

if __name__=="__main__":
    main()

