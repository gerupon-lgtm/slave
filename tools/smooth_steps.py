"""Render the optional 3-bar cat cue. Requires numpy, scipy and ffmpeg."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
import subprocess

sr = 44100
beat = 60 / 134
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

def tone(b,n,d,v,kind='bass',pan=0):
    f = 440*2**((n-69)/12)
    t = np.arange(int(sr*(d*beat+.13)))/sr
    p = 2*pi*f*(t+.00047*(1-np.exp(-130*t)))
    a = np.clip(t/.003,0,1)*np.exp(-np.maximum(0,t-d*beat)*54)
    if kind=='bass':
        x = np.sin(p)+.65*np.sin(2*p)*np.exp(-8*t)+.48*np.sin(3*p+.1)*np.exp(-13*t)
        x += .37*np.sin(5*p)*np.exp(-37*t)+.07*noise(t,700,2500)*np.exp(-110*t)
        x = np.tanh(1.25*x)*np.exp(-4.7*t)
    elif kind=='pluck':
        x = np.sin(p+1.9*np.sin(2*p)*np.exp(-22*t))+.29*np.sin(2.006*p)
        x *= np.exp(-9*t)
    else:
        x = sum(np.sin(p*h*.997)+np.sin(p*h*1.003) for h in range(1,7))
        x = np.tanh(.46*x)*np.clip(t/.021,0,1)*np.exp(-5*t)
    put(b,x*a*v,pan)

# Short, damped electric bass. Let the rests separate the three gestures.
for i,(n,d) in enumerate([(35,.51),(42,.2),(38,.27),(33,.21),(35,.34),(47,.17),
                           (31,.47),(38,.19),(40,.32),(43,.18),(42,.37),
                           (35,.48),(38,.24),(40,.25),(42,.18),(34,.17),(35,.5)]):
    b=[0,.75,1.5,2.25,2.75,3.5,4,4.75,5.5,6.25,6.75,8,8.75,9.5,9.75,10.5,11][i]
    tone(b,n,d,.51 if d>.3 else .38)
for b,n in [(1.25,78),(1.5,74),(3.25,73),(3.5,71),(5.25,74),(5.5,71),(7.5,70),(7.75,73),(9.5,76),(10.5,70),(11,71)]:
    tone(b+.009,n,.22,.127,'pluck',-.24)
    tone(b+.26,n,.2,.028,'pluck',.58)
for b,notes in [(0,[59,62,66,73]),(2.75,[57,62,66]),(4,[55,59,62,66]),(6.75,[54,58,64,67]),(8,[59,62,66]),(11,[47,59,62,66,73])]:
    for j,n in enumerate(notes):
        tone(b+j*.006,n,.58 if b==11 else .29,.081,'strings',(-1)**j*.48)

for b in [0,1.5,2.75,4,5.5,6.75,8,8.75,9.5,11]:
    t=np.arange(int(.34*sr))/sr
    put(b,.7*np.sin(2*pi*(55*t+1.56*(1-np.exp(-61*t))))*np.exp(-17*t)+.105*noise(t,900,3300)*np.exp(-210*t))
for b in [1,3,5,7,9,10.75]:
    t=np.arange(int(.23*sr))/sr
    x=.33*np.sin(2*pi*(182*t+.22*(1-np.exp(-77*t))))*np.exp(-26*t)
    x+=.19*noise(t,960,8700)*np.exp(-22*t)
    put(b+.013,x*(.5 if b>10 else 1),.1)
for i in range(22):
    if i in (7,15,20):continue
    t=np.arange(int(.14*sr))/sr
    put(i/2+.006,noise(t,6600,15000)*np.exp(-t*(36 if i in (5,13) else 82))*(.042 if i%2 else .024),-.31)
for delay,gain in [(.049,.065),(.079,.055),(.127,.04),(.182,.027)]:
    m=round(sr*delay)
    mix[m:]+=mix[:-m,::-1]*gain
mix=np.tanh(1.32*mix)
mix*=.68/np.max(abs(mix))
mix[-4000:]*=np.linspace(1,0,4000)[:,None]
dest=Path(__file__).resolve().parents[1]/'prototype/src/music/Smooth-Steps.mp3'
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-metadata','title=Smooth Steps','-b:a','192k',str(dest)],input=mix.astype('<f4').tobytes(),check=True)
