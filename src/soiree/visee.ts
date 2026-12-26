// The phone reads the square on the wall by itself: an application opened from the home screen has no address to follow.
import { decodeQR } from "qr/decode.js";

/** Looks through the camera until a square is read by `lit`. Returns what stops it. */
export async function vise(video: HTMLVideoElement, lit: (text: string) => boolean): Promise<() => void> {
  if (!(navigator.mediaDevices as MediaDevices | undefined)?.getUserMedia) throw new Error("no camera");
  const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  let on = true;
  const stop = () => {
    on = false;
    s.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  };
  video.muted = video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.srcObject = s;
  await video.play().catch(() => 0);
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!;
  const regarde = () => {
    if (!on) return;
    const { videoWidth: w, videoHeight: h } = video;
    if (w && h) {
      const k = Math.min(1, 900 / Math.max(w, h));
      c.width = Math.round(w * k), (c.height = Math.round(h * k));
      g.drawImage(video, 0, 0, c.width, c.height);
      try {
        if (lit(decodeQR(g.getImageData(0, 0, c.width, c.height), { timeLimit: 60 }))) return stop();
      } catch {
        // Nothing to read yet.
      }
    }
    setTimeout(regarde, 110);
  };
  regarde();
  return stop;
}
