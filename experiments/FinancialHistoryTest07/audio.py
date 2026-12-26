"""Deterministic 48 kHz stereo score for the title sequence."""
import json
from pathlib import Path
import sys
import wave
import numpy as np

HERE=Path(__file__).resolve().parent
WORK=HERE/"work"
DEST=Path(sys.argv[1]) if len(sys.argv)>1 else WORK
WORK.mkdir(exist_ok=True)
DEST.mkdir(parents=True,exist_ok=True)
RATE,FPS=48000,60
rng=np.random.default_rng(20080915)
mix=np.zeros((RATE*20,2))
cues=[
 (0,"bed",20,.16,0,"Opening tonal bed"),
 (64,"tick",.29,.13,-.34,"Closing ledger appears"),
 (164,"air",2.55,.13,.28,"Illustrative funding model takes the foreground"),
 (243,"tick",.40,.16,.36,"Funding premium crosses the stress threshold"),
 (340,"tick",.42,.17,-.25,"Lehman row separates from the ledger"),
 (407,"impact",1.25,.32,0,"The equity trace breaks toward the filing-day close"),
 (515,"air",2.40,.16,-.30,"The trace extends into the exposure chain"),
 (597,"tick",.40,.18,.29,"The money-market exposure registers"),
 (802,"impact",.55,.20,0,"S&P closes lower on the filing day"),
 (884,"tick",.44,.19,-.16,"September 17 closing trough and VIX peak within the sequence"),
 (941,"tick",.32,.11,.26,"Final session advances"),
 (1048,"resolve",2.51,.36,0,"The week’s trace settles beneath the closing title"),
]

def sine(t,f):return np.sin(2*np.pi*f*t)
def noise(t,hz,width):
    freq=np.fft.rfftfreq(len(t),1/RATE)
    v=np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t)))*np.exp(-.5*((freq-hz)/width)**2),n=len(t))
    return v/max(.1,v.std())

def sound(kind,t):
    if kind=="bed":
        tension=np.interp(t,[0,2.2,5.5,8.5,12.5,16.5,20],[.20,.45,.62,.72,.65,.77,.17])
        return (.53*sine(t,43.65)+.27*sine(t,65.40)+.13*sine(t,92.5)+.12*sine(t,130.81))*tension
    if kind=="tick":
        return (.57*sine(t,988)*np.exp(-37*t)+.22*sine(t,418)*np.exp(-18*t))
    if kind=="impact":
        return .78*np.sin(2*np.pi*(37*t+.53*(1-np.exp(-15*t))))*np.exp(-5*t)+.13*sine(t,142)*np.exp(-9*t)
    if kind=="air":
        return (.34*noise(t,490,340)+.17*sine(t,58))*np.sin(np.pi*t/(t[-1]+1/RATE))**2
    return sum(a*sine(t,f)*np.exp(-d*t) for a,f,d in [(.40,55,.65),(.30,82.41,.9),(.19,110,1.3),(.12,164.81,1.5)])

marks=[]
for frame,kind,duration,amp,pan,context in cues:
    start=frame*RATE//FPS
    count=min(round(duration*RATE),len(mix)-start)
    t=np.arange(count)/RATE
    envelope=np.clip(t/(.26 if kind=="bed" else .011),0,1)*np.clip((count/RATE-t)/(.6 if kind=="bed" else .12),0,1)
    v=sound(kind,t)*envelope*amp
    stereo=np.sqrt([(1-pan)/2,(1+pan)/2])
    mix[start:start+count]+=v[:,None]*stereo
    marks.append({"frame":frame,"seconds":round(frame/FPS,9),"sample":start,"sound":kind,"visual":context})
limit=10**(-5/20)
mix*=min(2.2,limit/np.max(np.abs(mix)))
with wave.open(str(WORK/"score.wav"),"wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(np.round(mix*32767).astype("<i2").tobytes())
(DEST/"test07_audio_cues.json").write_text(json.dumps({"sample_rate":RATE,"fps":FPS,"seed":20080915,"cues":marks},indent=2)+"\n",encoding="utf8")

