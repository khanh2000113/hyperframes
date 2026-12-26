"""Seeded documentary score and an exact 48 kHz cue sheet."""
import json
from pathlib import Path
import sys
import wave
import numpy as np

ROOT=Path(__file__).resolve().parent
WORK=ROOT/"work"
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else WORK
WORK.mkdir(exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)
SR=48000
FPS=60
rng=np.random.default_rng(39061)
mix=np.zeros((20*SR,2),np.float64)
CUES=[
 (0,"bed",20,.145,0,"Quiet orbital drone spanning the film"),
 (78,"pulse",2.10,.24,-.22,"Hormuz marker enters"),
 (173,"air",2.12,.125,.27,"Atlas descent starts to resolve"),
 (233,"plate",.93,.17,0,"Width gauge draws across the strait"),
 (386,"water",3.72,.16,-.32,"Camera descends from chart scale to sea level"),
 (458,"engine",2.91,.134,.26,"Commercial tanker comes abreast"),
 (595,"oil",1.63,.20,-.07,"Light catches the hull and matches to macro oil"),
 (703,"pulse",1.87,.21,.12,"Twenty takes shape"),
 (802,"air",2.22,.132,.37,"Oil filaments transfer into geographic arcs"),
 (934,"plate",1.82,.13,-.25,"The outward energy links become readable"),
 (1031,"oil",1.68,.14,.05,"Camera leaves the orbit and descends"),
 (1121,"end",1.31,.27,0,"The final headline and source settle"),
]

def sine(t,f):
    return np.sin(2*np.pi*f*t)

def noise(t,hz,width):
    f=np.fft.rfftfreq(len(t),1/SR)
    response=np.exp(-.5*((f-hz)/width)**2)
    raw=np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t)))*response,n=len(t))
    return raw/max(.1,raw.std())

def event(t,kind):
    if kind=="bed":
        return (.46*sine(t,33)+.27*sine(t,49)+.17*sine(t,65.81)+.12*sine(t,98.3))*((.22+.56*np.sin(np.pi*t/20)**2)+.14*sine(t,.19))
    if kind=="pulse":
        return .69*np.sin(2*np.pi*(34*t+.66*(1-np.exp(-16*t))))*np.exp(-3.2*t)+.22*sine(t,136)*np.exp(-4*t)
    if kind=="water":
        return (.33*noise(t,370,285)+.088*noise(t,1180,430))*(.62+.28*sine(t,1.26))
    if kind=="engine":
        return (.26*sine(t,40.8)+.23*sine(t,81.6)+.14*sine(t,122.4)+.09*noise(t,235,78))*(.64+.24*sine(t,5.3))
    if kind=="oil":
        return .42*np.sin(2*np.pi*(39*t+3.8*t*t))*np.exp(-2.2*t)+.20*noise(t,190,120)*np.sin(np.pi*t/(t[-1]+1/SR))**2
    if kind=="air":
        return (.36*noise(t,540,340)+.10*sine(t,74))*np.sin(np.pi*t/(t[-1]+1/SR))**2
    if kind=="plate":
        return sum(g*sine(t,f)*np.exp(-d*t) for g,f,d in [(.43,117,5.7),(.22,292,8),(.11,461,10),(.08,719,14)])
    return sum(g*sine(t,f)*np.exp(-d*t) for g,f,d in [(.49,65.4,.77),(.27,98,.86),(.19,130.81,1.3),(.12,196,2.1),(.06,261.6,2.5)])

items=[]
for frame,kind,duration,amp,pan,remark in CUES:
    start=frame*SR//FPS
    n=min(round(duration*SR),len(mix)-start)
    t=np.arange(n)/SR
    env=np.clip(t/(.31 if kind in {"bed","engine","water"} else .017),0,1)*np.clip((n/SR-t)/(.57 if kind=="bed" else .22),0,1)
    signal=event(t,kind)*env*amp
    gains=np.sqrt([(1-pan)*.5,(1+pan)*.5])
    mix[start:start+n]+=signal[:,None]*gains
    idx=min(len(mix),start+round(.041*SR))
    m=min(n,len(mix)-idx)
    mix[idx:idx+m]+=signal[:m,None]*gains[::-1]*.10
    items.append(dict(frame=frame,time_seconds=round(frame/FPS,9),start_sample=start,synthesis=kind,duration_seconds=round(n/SR,6),visual_event=remark))
peak=np.max(np.abs(mix))
mix*=min(1.9,10**(-4/20)/peak)
with wave.open(str(WORK/"score.wav"),"wb") as wav:
    wav.setnchannels(2)
    wav.setsampwidth(2)
    wav.setframerate(SR)
    wav.writeframes(np.round(mix*32767).astype("<i2").tobytes())
(OUT/"test06_1_audio_cues.json").write_text(json.dumps(dict(fps=FPS,sample_rate=SR,channels=2,seed=39061,source_peak_dbfs=round(float(20*np.log10(np.max(np.abs(mix)))),2),cues=items),indent=2)+"\n",encoding="utf-8")

