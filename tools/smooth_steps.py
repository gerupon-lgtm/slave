"""Render the optional two-bar cat cue. Requires numpy, scipy and ffmpeg."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
import subprocess

sr = 44100
beat = 60 / 96
mix = np.zeros((round(5.64*sr),2))
rng = np.random.default_rng(421)
pi = np.pi
def put(b,x,pan=0):
    i = round(b*beat*sr)
    y = x[:len(mix)-i]
    mix[i:i+len(y)] += y[:,None]*np.sqrt([1-pan,1+pan])

def noise(t,low,high):
    a = sosfilt(butter(3,[low,high],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return a / np.std(a)

def tone(b,n,d,v,pan=0):
    f = 440*2**((n-69)/12)
    t = np.arange(int(sr*(d*beat+.13)))/sr
    p = 2*pi*f*(t+.00047*(1-np.exp(-130*t)))
    a = np.clip(t/.003,0,1)*np.exp(-np.maximum(0,t-d*beat)*54)
    x = np.sin(p)+.65*np.sin(2*p)*np.exp(-8*t)+.48*np.sin(3*p+.1)*np.exp(-13*t)
    x += .37*np.sin(5*p)*np.exp(-37*t)+.07*noise(t,700,2500)*np.exp(-110*t)
    x = np.tanh(1.25*x)*np.exp(-4.7*t)
    put(b,x*a*v,pan)

# Eight beats and a final stab, with a full beat left for the decay.
def hit(b,notes,strength):
    t=np.arange(int(.60*sr))/sr
    for j,n in enumerate(notes):
        f=440*2**((n-69)/12)
        a=np.minimum(1,t/.006)*np.exp(-6.8*t)*np.exp(-32*np.maximum(0,t-.24))
        # Three slightly detuned sections, a brief pitch fall and gated room.
        for cents,pan in [(-8,-.58),(4,.54),(0,0)]:
            phase=2*pi*f*2**(cents/1200)*(t+.0011*(1-np.exp(-65*t))-.024*t*t)
            partials=range(1,min(15,round(12500/f)))
            brass=sum(np.sin(h*phase+.11*j)/(h**.85) for h in partials)
            put(b+.002*j,.064*strength*a*np.tanh(1.8*brass),pan)
    room=noise(t,330,7400)*np.exp(-8*t)
    put(b,.09*strength*room)
    put(b,.32*strength*np.sin(2*pi*(73*t+1.9*(1-np.exp(-33*t))))*np.exp(-10*t))

def wah(b,seconds,up,level,pan):
    t=np.arange(round(seconds*sr))/sr
    u=t/seconds
    sweep=(u if up else 1-u)**1.3
    center=430+1830*sweep
    # A dead-string rake feeding a moving resonant band.
    raw=.21*noise(t,300,4800)
    for f in [184,277,330,415]:
        ph=2*pi*f*(t+.0006*np.sin(24*t))
        raw+=np.tanh(3*np.sin(ph))*.27
    low=band=0.
    out=np.empty_like(t)
    for i,c in enumerate(2*np.sin(pi*center/sr)):
        low+=c*band
        band+=c*(raw[i]-low-.19*band)
        out[i]=band
    env=np.minimum(1,t/.003)*(1-u**3)*np.exp(-1.1*u)
    put(b,level*env*np.tanh(out),pan)

# Two short bass answers, with space for a muted guitar and an empty beat
# before the closing hit. Keep the cat's movement and the 96 BPM grid intact.
for b,n,d,v in [(0,32,.4,.55),(.75,39,.17,.34),(1.5,35,.24,.46),
                (4,32,.4,.55),(4.75,39,.17,.34),(5.5,42,.25,.45),
                (6.75,35,.14,.33)]:
    tone(b,n,d,v)
for b,strength in [(0,.88),(8,1.02)]:
    hit(b,[44,56,59,63,68,75,80],strength)
wah(2,.21,False,.29,-.24)
wah(6,.13,True,.23,.28)
for b in [0,1.5,4,5.5]:
    t=np.arange(int(.34*sr))/sr
    put(b,.72*np.sin(2*pi*(51*t+1.65*(1-np.exp(-60*t))))*np.exp(-15*t)+.09*noise(t,900,3300)*np.exp(-195*t))
for b in [1,3,5]:
    t=np.arange(int(.26*sr))/sr
    x=.37*np.sin(2*pi*(177*t+.31*(1-np.exp(-77*t))))*np.exp(-25*t)
    x+=.18*noise(t,1100,7100)*np.exp(-21*t)
    put(b+.015,x,.07)
    for lag in [.019]:
        put(b+lag/beat,.094*noise(t,900,4400)*np.exp(-32*t),-.19)
for b in [.5,3.5,4.5]:
    t=np.arange(int(.12*sr))/sr
    put(b+.007,noise(t,6600,15000)*np.exp(-t*90)*.031,-.29)
# Keep the existing drum and wah samples unchanged. Add a soft pickup
# into the second bar and one closed hat just after the second wah.
tone(3.75,30,.12,.265)
t=np.arange(int(.09*sr))/sr
put(6.507,noise(t,6600,15000)*np.exp(-t*96)*.024,-.29)
for delay,gain in [(.049,.044),(.092,.033)]:
    m=round(sr*delay)
    mix[m:]+=mix[:-m,::-1]*gain
mix=np.tanh(1.32*mix)
mix*=.68/np.max(abs(mix))
mix[-4000:]*=np.linspace(1,0,4000)[:,None]
dest=Path(__file__).resolve().parents[1]/'prototype/src/music/Smooth-Steps.mp3'
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-metadata','title=Smooth Steps','-b:a','192k',str(dest)],input=mix.astype('<f4').tobytes(),check=True)
