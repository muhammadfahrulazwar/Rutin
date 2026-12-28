"""Render three original seamless stereo focus tracks. Requires numpy and ffmpeg."""
import numpy as np
import subprocess
from pathlib import Path

out = Path(__file__).resolve().parents[1]/'public/audio'
out.mkdir(exist_ok=True)
sr=48000
rng=np.random.default_rng(2405)
for mode,bpm in [('rain',60),('cafe',80),('whitenoise',48)]:
    beat=60/bpm
    N=int(beat*64*sr)
    mix=np.zeros((N,2))
    def note(start,key,duration,amp,pan=0,kind='keys'):
        t=np.arange(int(duration*sr))/sr
        a=2*np.pi*440*2**((key-69)/12)*t
        env=np.exp(-4*t/duration)*np.minimum(1,(duration-t)*6/duration)
        x=np.sin(a+.12*np.sin(2*a)*env)+.21*np.sin(2.001*a)+.09*np.sin(3*a)*env
        attack=.016
        if kind=='pad':
            attack=.95
            x=.55*np.sin(a)+.45*np.sin(a*1.003)+.14*np.sin(a*.5)
        if kind=='drop':
            attack=.002
            x=np.sin(a*(1+.2*t))
        if kind=='kick':
            x=np.sin(2*np.pi*(49*t+1.4*(1-np.exp(-32*t))))
            attack=.002
        if kind=='brush':
            x=np.diff(rng.normal(size=len(t)+1))*.4
        y=(amp*x*env*np.minimum(1,t/attack))[:,None]*np.sqrt([1-pan,1+pan])
        i=int(start*sr)%N
        n=min(len(t),N-i)
        mix[i:i+n]+=y[:n]
        mix[:len(t)-n]+=y[n:]
    if mode=='rain':
        chords=[[38,57,60,64,65],[34,53,57,60,62],[41,53,57,60,64],[36,55,58,62,64]]
        melody=[76,72,69,67,65,69,72,74,72,69,65,64,67,64,62,60]
    elif mode=='cafe':
        chords=[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,53,57,59,64]]
        melody=[72,76,79,81,79,76,74,71,69,72,76,74,71,69,67,64]
    else:
        chords=[[36,55,60,64,71],[33,52,57,60,67],[29,53,57,60,64],[31,55,59,62,69]]
        melody=[72,67,64,71,69,72,67,64,65,69,72,76,74,71,67,62]
    for bar in range(16):
        b=bar*4
        chord=chords[bar%4]
        for j,k in enumerate(chord):
            note((b+.05*j)*beat,k,beat*(7 if mode!='cafe' else 3.4),.11 if not j else .066,(j-2)*.19,'keys' if mode=='cafe' else 'pad')
        if mode=='cafe':
            for u in [0,2.65]:note((b+u)*beat,36,.34,.095,0,'kick')
            for u in [1,3]:note((b+u)*beat,48,.23,.047,.2,'brush')
            for k in chord[1:]:note((b+2.55)*beat,k,1.25,.033,-.23)
            note((b+2)*beat,chord[0]+7,1.3,.074)
        for j,u in enumerate({'rain':[.35,1.75,2.5],'cafe':[.1,.67,1.5,3.18],'whitenoise':[.55,2.4]}[mode]):
            if (bar+j)%5==4:continue
            key=melody[(bar*4+j+(1 if bar>=8 else 0))%16]
            note((b+u)*beat,key,3.3*beat,.068 if mode!='whitenoise' else .035,rng.uniform(-.5,.5))
    if mode=='rain':
        for _ in range(1250):note(rng.uniform(0,64),rng.uniform(70,93),rng.uniform(.04,.21),rng.uniform(.001,.019),rng.uniform(-1,1),'drop')
    mix+=.19*np.roll(mix[:,::-1],int(sr*beat*.75),axis=0)+.105*np.roll(mix,int(sr*beat*1.5),axis=0)
    for ch in range(2):
        noise=rng.standard_normal(N)
        if mode=='rain':
            noise=np.fft.irfft(np.fft.rfft(noise)/(1+(np.fft.rfftfreq(N,1/sr)/1900)**2))
        mix[:,ch]+=noise*{'rain':.052,'whitenoise':.011,'cafe':.0015}[mode]
    mix*=min(.75/np.abs(mix).max(),.089/np.sqrt((mix**2).mean()))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libopus','-b:a','88k',str(out/(mode+'.ogg'))],input=mix.astype('<f4').tobytes(),check=True)
