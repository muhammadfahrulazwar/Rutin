import wave,numpy as np
sr=44100
mix=np.zeros(sr*15)
rng=np.random.default_rng(7)
def play(start,d,n,vol,kind='key'):
 i=int(start*sr);t=np.arange(min(int(d*sr),len(mix)-i))/sr
 f=440*2**((n-69)/12)
 a=t*f*2*np.pi
 s=np.sin(a)+.21*np.sin(2*a)+.08*np.sin(3*a)
 if kind=='kick':s=np.sin(2*np.pi*(48*t+1.75*(1-np.exp(-t*34))))
 if kind=='hat':s=np.diff(rng.normal(size=len(t)+1))
 if kind=='pop':s=np.sin(a*(1+.33*np.exp(-t*42)))
 mix[i:i+len(t)]+=s*vol*np.exp(-4*t/d)*np.minimum(1,t*450)*np.minimum(1,(d-t)*100)
for bar,chord in enumerate([[50,57,61,66],[45,52,59,64],[47,54,57,62],[43,50,54,59],[50,57,61,66],[45,52,59,64],[43,50,54,59],[50,57,61,66]]):
 b=bar*2
 for j,n in enumerate(chord):play(b+.016*j,1.95,n+12,.069)
 for u in [0,1.25]:
  if b+u<14.5:play(b+u,.85,chord[0]-12,.22)
 for u in [0,.75,1.5]:
  if b+u<13.5:play(b+u,.34,0,.28,'kick')
 for u in [.25,.75,1.25,1.75]:
  if b+u<13.5:play(b+u,.08,0,.038,'hat')
 for j,n in enumerate([[78,81,85,81],[76,73,71,73],[74,78,81,78],[71,74,78,76]][bar%4]):
  t=b+[0,.375,.75,1.5][j]
  if t<14:play(t,.69,n,.115);play(t+.19,.56,n,.025)
for t in [0,3,6,9,12,12.25,12.5]:play(t,.21,84 if t<=12 else 88,.135,'pop')
play(14,.96,86,.105)
mix*=np.clip((15-np.arange(len(mix))/sr)*2,0,1)
with wave.open('video-rutin/music.wav','wb') as w:
 w.setparams((2,2,sr,0,'NONE','NONE'));w.writeframes((np.stack([mix,.92*mix+.08*np.roll(mix,640)],1)*28000).clip(-32767,32767).astype('<i2').tobytes())
