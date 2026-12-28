import type { AmbientSoundId } from '../domain/types';

export class AmbientPlayer {
  private ctx?: AudioContext;
  private source?: AudioBufferSourceNode;
  private request = 0;
  private track?: { sound: AmbientSoundId; buffer: AudioBuffer; offset: number };
  private started = 0;

  async play(sound: AmbientSoundId) {
    this.stop();
    if (sound === 'silent') return;
    const token = this.request;
    const ctx = this.ctx ??= new AudioContext();
    await ctx.resume();
    if (token !== this.request) return;
    if (this.track?.sound !== sound) {
      const response = await fetch('/audio/' + sound + '.ogg');
      if (!response.ok) throw new Error('Audio unavailable');
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (token !== this.request) return;
      this.track = { sound, buffer, offset: 0 };
    }
    const node = ctx.createBufferSource();
    node.buffer = this.track.buffer;
    node.loop = true;
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(0, ctx.currentTime);
    volume.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 0.3);
    node.connect(volume).connect(ctx.destination);
    this.started = ctx.currentTime;
    node.start(0, this.track.offset);
    this.source = node;
  }

  stop() {
    this.request++;
    if (this.source && this.track && this.ctx) {
      this.track.offset = (this.track.offset + this.ctx.currentTime - this.started) % this.track.buffer.duration;
      this.source.stop();
      this.source.disconnect();
      this.source = undefined;
    }
  }

  dispose() {
    this.stop();
    void this.ctx?.close();
    this.ctx = undefined;
    this.track = undefined;
  }
}
