import { inputPads, type InputPad } from "./inputPads";
import { api, isTauri } from "./api";
import type { Controller } from "./controllers";
type Pulse = { duration:number; strongMagnitude:number; weakMagnitude:number };
const manualUntil = new WeakMap<Controller,number>();
const manualBusy = new WeakSet<Controller>();
const nativePending = new WeakMap<Controller,Promise<void>>();
// A manual test owns the actuator through completion and the confirming input.
export async function playRumble(device:Controller, pad:InputPad|null|undefined, pulse:Pulse, manual=false):Promise<string> {
  if (!device.connected || !device.config.vibration) return "preempted";
  if (manualBusy.has(device) || (!manual && (manualUntil.get(device)??0)>performance.now())) return "preempted";
  if (manual) {manualBusy.add(device);manualUntil.set(device,performance.now()+pulse.duration+100);}
  try {
    if (isTauri && device.ledPath && device.ledRumble) {
      const previous=nativePending.get(device);
      if(previous && !manual) return "preempted";
      const path=device.ledPath;
      if(previous) await previous.catch(()=>{});
      if(!device.connected || device.ledPath!==path) return "preempted";
      const pending=api.rumbleController(path,pulse);
      nativePending.set(device,pending);
      try {await pending;return device.connected && device.ledPath === path ? "complete" : "preempted";}
      catch (hidError) {
        const current = inputPads().find(p => p.index === device.index && p.id === device.name);
        if (!device.connected || device.ledPath !== path) return "preempted";
        if (!current?.vibrationActuator) throw hidError;
        try {
          return await current.vibrationActuator.playEffect("dual-rumble", pulse);
        } catch (actuatorError) {
          throw new Error(`${hidError} · Moteur Gamepad : ${actuatorError}`);
        }
      }
      finally {if(nativePending.get(device)===pending) nativePending.delete(device);}
    }
    if (!pad?.connected || pad.index!==device.index || pad.id!==device.name || !pad.vibrationActuator)
      throw new Error("Aucun moteur accessible. Dans Joueur, associez votre DualShock 4 native (USB ou Bluetooth).");
    return await pad.vibrationActuator.playEffect("dual-rumble",pulse);
  } finally {
    if (manual) {manualBusy.delete(device);manualUntil.set(device,performance.now()+100);}
  }
}
