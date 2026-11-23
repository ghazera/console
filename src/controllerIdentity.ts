export function hardwareIds(name: string) {
  const ids =
    name.match(/vendor:\s*([\da-f]{4})\s+product:\s*([\da-f]{4})\b/i) ??
    name.match(/\bvid_([\da-f]{4})&pid_([\da-f]{4})\b/i) ??
    name.match(/^(?:0x)?([\da-f]{4})-(?:0x)?([\da-f]{4})-/i);
  return ids
    ? { vendor: parseInt(ids[1], 16), product: parseInt(ids[2], 16) }
    : undefined;
}

export function controllerModel(name: string) {
  const ids = hardwareIds(name);
  if (ids?.vendor === 0x054c) {
    if ([0x05c4, 0x09cc].includes(ids.product)) return "DualShock 4";
    if ([0x0ce6, 0x0df2].includes(ids.product)) return "DualSense";
  }
  if (/dualshock|ps4/i.test(name)) return "DualShock 4";
  if (/dualsense|ps5/i.test(name)) return "DualSense";
  if (/xbox|xinput/i.test(name) || ids?.vendor === 0x045e) return "Xbox";
  return "Manette";
}
