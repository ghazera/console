import { bootScore as cue } from "./bootScore";

/** Xeeron stereo ident. The oscillators and light passes use the same score. */
export function composeBoot(
  audio: BaseAudioContext,
  destination: AudioNode,
  offset = 0,
): () => void {
  const now = audio.currentTime;
  const bus = audio.createGain();
  bus.gain.value = 1.65;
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

  // The central crystal rings first. The four faces answer in alternating channels.
  tone(987.77, 987.77, cue.ignition, 1.53, .028, .062, 0);
  tone(1978, 1975.53, cue.ignition + .009, .91, .017, .021, .2);
  tone(61.74, 82.41, .02, 3.14, 1.35, .145, 0);
  tone(123.47, 123.47, .24, 2.8, .91, .065, -.26, "triangle");
  const pitches = [329.63, 493.88, 739.99, 622.25];
  cue.passes.forEach((at, i) => {
    const pan = [-.78, .74, -.47, .41][i];
    const f = pitches[i];
    tone(f, f, at, 1.68, .033, .101, pan);
    tone(f * 2.005, f * 2, at, .78, .013, .041, pan * .72);
    tone(f * 3, f * 3, at, .32, .009, .012, -pan);
    tone(f / 2, f / 2, at + .07, 1.38, .20, .051, -pan * .55);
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
    const { gain, start, end } = envelope(at, span, span - 0.18, 0.105);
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

  // Low impact, then a wide E major ninth. A high B settles over the wordmark.
  tone(151, 41.2, cue.lock, .58, .007, .235, 0);
  tone(1568, 1318, cue.lock, .15, .005, .029, .05, "triangle");
  for (const [i, f] of [82.407, 164.81, 246.94, 415.30, 622.25, 739.99].entries()) {
    const pan = [0, -.2, .24, -.49, .6, -.35][i];
    const gain = .14 / (1 + i * .38);
    tone(f, f, cue.lock + i * .025, 2.40, .05 + i * .026, gain, pan);
    tone(f * 1.004, f * 1.001, cue.lock + .13, 2.12, .17, gain * .35, -pan);
  }
  tone(988, 987.77, cue.reveal, 1.72, .028, .068, .18);
  tone(1318.51, 1318.51, cue.reveal + .24, 1.51, .05, .037, -.35);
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
