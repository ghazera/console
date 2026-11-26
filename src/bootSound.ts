import { bootScore as cue } from "./bootScore";

/** Original five-second stereo ident. The oscillators and light passes use the same score. */
export function composeBoot(
  audio: BaseAudioContext,
  destination: AudioNode,
  offset = 0,
): () => void {
  const now = audio.currentTime;
  const bus = audio.createGain();
  bus.gain.value = 2.0;
  bus.connect(destination);
  const sources: AudioScheduledSourceNode[] = [];
  const nodes: AudioNode[] = [bus];
  // Quiet stereo reflections give the chord room without a large impulse asset.
  for (const [seconds, gain, pan] of [
    [0.143, 0.15, -0.66],
    [0.251, 0.085, 0.72],
  ]) {
    const delay = audio.createDelay(0.5),
      level = audio.createGain(),
      stereo = audio.createStereoPanner();
    delay.delayTime.value = seconds;
    level.gain.value = gain;
    stereo.pan.value = pan;
    bus.connect(delay).connect(level).connect(stereo).connect(destination);
    nodes.push(delay, level, stereo);
  }
  function envelope(
    at: number,
    duration: number,
    attack: number,
    peak: number,
  ) {
    const gain = audio.createGain();
    const elapsed = Math.max(0, offset - at);
    const start = now + Math.max(0, at - offset);
    const end = now + at + duration - offset;
    const value =
      elapsed < attack
        ? (peak * elapsed) / attack
        : peak *
          Math.pow(0.0001 / peak, (elapsed - attack) / (duration - attack));
    gain.gain.setValueAtTime(Math.max(0.0001, value), start);
    if (elapsed < attack)
      gain.gain.linearRampToValueAtTime(peak, now + at + attack - offset);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    nodes.push(gain);
    return { gain, start, end };
  }
  function tone(
    hz: number,
    endHz: number,
    at: number,
    duration: number,
    attack: number,
    peak: number,
    pan: number,
    type: OscillatorType = "sine",
  ) {
    if (at + duration <= offset) return;
    const oscillator = audio.createOscillator(),
      stereo = audio.createStereoPanner();
    const { gain, start, end } = envelope(at, duration, attack, peak);
    const fraction = Math.max(0, offset - at) / duration;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
      hz * Math.pow(endHz / hz, fraction),
      start,
    );
    oscillator.frequency.exponentialRampToValueAtTime(endHz, end);
    stereo.pan.value = pan;
    oscillator.connect(gain).connect(stereo).connect(bus);
    oscillator.start(start);
    oscillator.stop(end);
    sources.push(oscillator);
    nodes.push(oscillator, stereo);
  }

  // A point of glass wakes up, then three partials pass across the stereo field.
  tone(1174, 1170, cue.ignition, 0.53, 0.009, 0.058, -0.18);
  tone(73, 55, 0.02, 2.68, 0.69, 0.17, 0);
  tone(110, 146.83, 0.38, 2.9, 1.12, 0.077, 0, "triangle");
  const pitches = [293.66, 440, 659.25];
  cue.passes.forEach((at, i) => {
    const pan = [-0.76, 0.68, -0.31][i];
    tone(pitches[i] * 0.97, pitches[i], at, 0.65, 0.022, 0.096, pan);
    tone(pitches[i] * 2.71, pitches[i] * 2.68, at, 0.31, 0.007, 0.039, pan);
  });

  // A filtered air sweep tightens up to the moment the two plates meet.
  if (offset < cue.lock) {
    const noise = audio.createBuffer(
      1,
      Math.ceil(audio.sampleRate * 0.23),
      audio.sampleRate,
    );
    const samples = noise.getChannelData(0);
    let seed = 417;
    for (let i = 0; i < samples.length; i++) {
      seed = (seed * 16807) % 2147483647;
      samples[i] = seed / 1073741824 - 1;
    }
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      pan = audio.createStereoPanner();
    const at = 0.35,
      span = cue.lock - at;
    const { gain, start, end } = envelope(at, span, span - 0.09, 0.19);
    const fraction = Math.max(0, offset - at) / span;
    source.buffer = noise;
    source.loop = true;
    filter.type = "bandpass";
    filter.Q.value = 1.15;
    filter.frequency.setValueAtTime(340 * Math.pow(9, fraction), start);
    filter.frequency.exponentialRampToValueAtTime(3060, end);
    pan.pan.setValueAtTime(-0.6 + 1.2 * fraction, start);
    pan.pan.linearRampToValueAtTime(0.6, end);
    source.connect(filter).connect(gain).connect(pan).connect(bus);
    source.start(start);
    source.stop(end);
    sources.push(source);
    nodes.push(source, filter, pan);
  }

  // Body, metallic contact and a resolved D-add9 voicing; the fifth lands with the type.
  tone(104, 43, cue.lock, 0.61, 0.009, 0.29, 0);
  tone(1580, 790, cue.lock, 0.125, 0.003, 0.067, 0.1, "triangle");
  tone(73.42, 73.42, cue.lock, 2.21, 0.045, 0.15, 0);
  tone(220, 220, cue.lock + 0.014, 1.94, 0.049, 0.115, -0.34);
  tone(293.66, 293.66, cue.lock + 0.032, 2.03, 0.085, 0.097, 0.24);
  tone(369.99, 369.99, cue.lock + 0.07, 2.07, 0.12, 0.067, -0.53);
  tone(659.25, 659.25, cue.reveal, 1.45, 0.035, 0.076, 0.56);
  tone(880.6, 880, cue.reveal + 0.045, 1.24, 0.019, 0.042, -0.39);
  let disposed = false;
  const disconnect = () => {
    if (disposed) return;
    disposed = true;
    nodes.forEach((node) => node.disconnect());
  };
  // An inaudible sentinel also cleans up during OfflineAudioContext rendering.
  const sentinel = audio.createOscillator(),
    silence = audio.createGain();
  silence.gain.value = 0;
  sentinel.connect(silence).connect(bus);
  sentinel.start(now);
  sentinel.stop(now + Math.max(0.05, 6.1 - offset));
  sentinel.onended = disconnect;
  sources.push(sentinel);
  nodes.push(sentinel, silence);
  return () => {
    if (disposed) return;
    bus.gain.cancelScheduledValues(audio.currentTime);
    bus.gain.setTargetAtTime(0, audio.currentTime, 0.012);
    sources.forEach((source) => {
      try {
        source.stop(audio.currentTime + 0.06);
      } catch {
        /* Already ended. */
      }
    });
  };
}
