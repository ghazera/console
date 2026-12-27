// Rapporte ce qu'il faut au téléphone pour voir un visage, des mains ou un corps : node tools/soiree/oeil.mjs
// MediaPipe (Google, licence Apache 2.0). Le moteur vient de node_modules, les trois modèles de chez Google.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const ICI = new URL("../../", import.meta.url), la = (f) => new URL(`src/soiree/oeil/${f}`, ICI), moteur = new URL("node_modules/@mediapipe/tasks-vision/", ICI);
writeFileSync(la("vision.bin"), gzipSync(readFileSync(new URL("wasm/vision_wasm_internal.wasm", moteur)), { level: 9 }));
copyFileSync(new URL("LICENSE", moteur), la("LICENCE-MediaPipe.txt"));
for (const [nom, chemin] of [["visage", "face_landmarker/face_landmarker/float16/1/face_landmarker.task"], ["mains", "hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"], ["corps", "pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"]]) {
  const r = await fetch(`https://storage.googleapis.com/mediapipe-models/${chemin}`);
  if (!r.ok) throw new Error(`${chemin} : ${r.status}`);
  writeFileSync(la(`${nom}.bin`), Buffer.from(await r.arrayBuffer()));
}
