/** Original HomeConsole signature: low swell, airy rise, then an open harmonic chord. */
export const BOOT_DURATION = 3400;
export function composeBoot(
  audio: BaseAudioContext,
  destination: AudioNode,
  offset = 0,
): () => void {
  const now = audio.currentTime;
  const bus = audio.createGain();
  bus.gain.value = 1.3;
  bus.connect(destination);
  const sources: AudioScheduledSourceNode[] = [];
  const nodes: AudioNode[] = [bus];
  // Quiet stereo reflections give the chord room without a large impulse asset.
  for (const [seconds, gain, pan] of [
    [0.17, 0.12, -0.5],
    [0.29, 0.075, 0.5],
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
  const tones: [
    number,
    number,
    number,
    number,
    number,
    number,
    OscillatorType,
  ][] = [
    // frequency, onset, duration, attack, level, stereo position, waveform
    [55, 0, 2.8, 0.95, 0.21, 0, "sine"],
    [110, 0.15, 2.4, 0.95, 0.075, -0.25, "sine"],
    [164.81, 0.4, 2.25, 0.85, 0.045, 0.25, "triangle"],
    [220, 1.15, 2.05, 0.1, 0.1, -0.4, "sine"],
    [329.63, 1.23, 2.0, 0.08, 0.085, 0.4, "sine"],
    [440, 1.31, 1.85, 0.06, 0.055, -0.15, "sine"],
    [659.25, 1.39, 1.7, 0.035, 0.035, 0.25, "sine"],
    [880, 1.42, 1.35, 0.025, 0.016, -0.3, "sine"],
  ];
  for (const [hz, at, duration, attack, peak, pan, type] of tones) {
    if (at + duration <= offset) continue;
    const osc = audio.createOscillator(),
      stereo = audio.createStereoPanner();
    const { gain, start, end } = envelope(at, duration, attack, peak);
    osc.type = type;
    osc.frequency.setValueAtTime(hz * (at < 1 ? 0.985 : 1), start);
    osc.frequency.exponentialRampToValueAtTime(hz, end);
    stereo.pan.value = pan;
    osc.connect(gain).connect(stereo).connect(bus);
    osc.start(start);
    osc.stop(end);
    sources.push(osc);
    nodes.push(osc, stereo);
  }
  if (offset < 1.7) {
    const buffer = audio.createBuffer(
      1,
      Math.ceil(audio.sampleRate * 1.7),
      audio.sampleRate,
    );
    const data = buffer.getChannelData(0);
    let seed = 417;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = ((seed / 2147483647) * 2 - 1) * 0.4;
    }
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter();
    const { gain, start, end } = envelope(0, 1.7, 1.1, 0.09);
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.Q.value = 0.6;
    filter.frequency.setValueAtTime(220 * Math.pow(8, offset / 1.7), start);
    filter.frequency.exponentialRampToValueAtTime(1760, end);
    source.connect(filter).connect(gain).connect(bus);
    source.start(start, offset);
    source.stop(end);
    sources.push(source);
    nodes.push(source, filter);
  }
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
  sentinel.stop(now + Math.max(0.05, 3.6 - offset));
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
