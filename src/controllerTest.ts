import type { InputPad } from "./inputPads";
// Capture physical input before mappings, navigation, pairing and scrolling.
let session: { owner: symbol; index: number; name: string; exit: () => void; armed: boolean; since: number; disconnected: boolean } | null = null;
let draining = false;
export const controllerTest = {
  active: () => session !== null,
  blocked: () => session !== null || draining,
  begin(index: number, name: string, exit: () => void) {
    const owner = Symbol('controller-test');
    session = {owner, index, name, exit, armed:false, since:0, disconnected:false};
    draining = false;
    return () => { if (session?.owner === owner) { session = null; draining = true; } };
  },
  capture(pads: InputPad[]) {
    if (session) {
      const pad = pads.find(p => p.index === session!.index && p.id === session!.name);
      // A model name/index cannot identify the same physical device after reconnection.
      if (!pad) session.disconnected = true;
      if (session.disconnected) { session.since = 0; return true; }
      const first = !!pad?.buttons[8]?.pressed, second = !!pad?.buttons[9]?.pressed;
      if (!first && !second) session.armed = true;
      if (pad?.mapping === 'standard' && session.armed && first && second) {
        if (!session.since) session.since = performance.now();
        if (performance.now() - session.since >= 2000) {
          session.armed = false;
          session.exit();
        }
      } else session.since = 0;
      return true;
    }
    if (draining) {
      if (pads.every(p => !p.buttons.some(b => b.pressed || b.value > .1) && p.axes.every(v => Math.abs(v) < .4))) draining = false;
      return true; // Consume the neutral frame as well.
    }
    return false;
  },
};
