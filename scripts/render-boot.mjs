// Run alongside npm run dev. Rebuilds the local cinematic, the still and its audio-only mix.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, writeFile, copyFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const base = process.env.BOOT_RENDER_URL || "http://127.0.0.1:1420";
const output = "docs/media";
const scratch = await mkdtemp(join(tmpdir(), "homeconsole-film-"));
const fps = 60;
const width = 1920,
  height = 1080;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
let encoder;
try {
  const page = await browser.newPage();
  await page.route(base + "/render-intro", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>HomeConsole</title>",
    }),
  );
  await page.goto(base + "/render-intro");
  const { duration, audio } = await page.evaluate(
    async ({ width, height }) => {
      const { createBootScene } = await import("/scripts/boot/scene.ts");
      const { bootScore: s } = await import("/src/bootScore.ts");
      const { composeBoot } = await import("/src/bootSound.ts");
      const font = new FontFace(
        "Inter",
        "url(/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2)",
        { weight: "100 900" },
      );
      document.fonts.add(await font.load());
      const make = () =>
        Object.assign(document.createElement("canvas"), { width, height });
      const canvas = make(),
        field = make(),
        back = make(),
        haze = make();
      const ctx = canvas.getContext("2d"),
        bg = back.getContext("2d"),
        mist = haze.getContext("2d");
      const scene = createBootScene(field);
      if (!scene) throw Error("Le rendu du film nécessite WebGL.");
      const cx = width * 0.5,
        cy = height * 0.445;
      const gradient = bg.createRadialGradient(cx, cy, 0, cx, cy, width * 0.62);
      [
        [0, "#193439"],
        [0.2, "#10262e"],
        [0.48, "#0a1520"],
        [0.8, "#040912"],
        [1, "#02050a"],
      ].forEach(([at, col]) => gradient.addColorStop(at, col));
      bg.fillStyle = gradient;
      bg.fillRect(0, 0, width, height);
      // Fixed dithering keeps the charcoal gradients smooth on 8-bit screens.
      const pixels = bg.getImageData(0, 0, width, height);
      let seed = 945;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const n = (seed / 4294967296 - 0.5) * 3;
        for (let c = 0; c < 3; c++) pixels.data[i + c] += n;
      }
      bg.putImageData(pixels, 0, 0);
      const smooth = (a, b, t) => {
        const n = Math.max(0, Math.min(1, (t - a) / (b - a)));
        return n * n * (3 - 2 * n);
      };
      const glow = mist.createRadialGradient(cx, cy, 0, cx, cy, height * 0.35);
      glow.addColorStop(0, "#caffdd85");
      glow.addColorStop(0.14, "#3db9b844");
      glow.addColorStop(0.54, "#44877b13");
      glow.addColorStop(1, "#18303400");
      mist.fillStyle = glow;
      mist.fillRect(0, 0, width, height);
      // Curved light guides converge on the cut in the emblem. Each bundle has a
      // travelling highlight, a twisted cross-section and a separate stereo cue.
      const guides = [
        [
          [-0.96, 0.48],
          [-0.48, -0.72],
          [0.49, 0.22],
          [0.012, 0.01],
        ],
        [
          [0.97, -0.39],
          [0.42, 0.67],
          [-0.52, -0.24],
          [-0.009, 0.01],
        ],
        [
          [-0.58, -0.65],
          [0.72, -0.28],
          [0.32, 0.49],
          [0, -0.01],
        ],
      ];
      function filaments(t) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.lineCap = "round";
        guides.forEach((points, bank) => {
          const age = t - s.passes[bank] + 0.66;
          if (age <= 0 || age >= 1.74) return;
          const head = Math.min(1, age / 1.13),
            tail = Math.max(0, (age - 0.55) / 1.17);
          const opacity = smooth(0, 0.25, age) * (1 - smooth(1.04, 1.74, age));
          const color = ["126,237,217", "125,188,255", "206,243,176"][bank];
          function point(u, lane) {
            const v = 1 - u,
              twist = u * 8 + bank * 1.3 + t * 0.67;
            const spread = lane * 0.057 * Math.sin(u * Math.PI);
            const x =
              v * v * v * points[0][0] +
              3 * v * v * u * points[1][0] +
              3 * v * u * u * points[2][0] +
              u * u * u * points[3][0] +
              spread * Math.sin(twist);
            const y =
              v * v * v * points[0][1] +
              3 * v * v * u * points[1][1] +
              3 * v * u * u * points[2][1] +
              u * u * u * points[3][1] +
              spread * Math.cos(twist);
            return [cx + x * width, cy + y * height];
          }
          for (let i = 0; i < 29; i++) {
            const lane = i / 14 - 1,
              end = Math.max(
                tail,
                head - 0.034 * (1 + Math.sin(i * 6.3 + bank)),
              );
            const first = point(tail, lane),
              last = point(end, lane);
            const grad = ctx.createLinearGradient(...first, ...last);
            grad.addColorStop(0, `rgba(${color},0)`);
            grad.addColorStop(0.58, `rgba(${color},.32)`);
            grad.addColorStop(1, `rgba(${color},.95)`);
            ctx.strokeStyle = grad;
            ctx.globalAlpha = opacity * (i % 5 === 0 ? 0.8 : 0.41);
            ctx.lineWidth = i % 7 === 0 ? 3.2 : 1.15;
            ctx.beginPath();
            ctx.moveTo(...first);
            for (let j = 1; j <= 50; j++)
              ctx.lineTo(...point(tail + ((end - tail) * j) / 50, lane));
            ctx.stroke();
          }
          const tip = point(head, 0),
            flare = ctx.createRadialGradient(...tip, 0, ...tip, 76);
          flare.addColorStop(0, `rgba(${color},.72)`);
          flare.addColorStop(0.08, `rgba(${color},.28)`);
          flare.addColorStop(1, `rgba(${color},0)`);
          ctx.globalAlpha = opacity;
          ctx.fillStyle = flare;
          ctx.fillRect(tip[0] - 76, tip[1] - 76, 152, 152);
        });
        ctx.restore();
      }
      // Project each iris lip separately. The three rings open with the stereo cues.
      function iris(t) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalCompositeOperation = "screen";
        for (const [layer, beat] of s.passes.entries()) {
          const advance = smooth(beat - .7, beat + 1.55, t);
          const light = smooth(beat - .65, beat, t) * (1 - smooth(s.assembly, s.lock + .22, t));
          if (light <= 0) continue;
          const radius = height * (.15 + layer * .1 + advance * advance * .89);
          ctx.save();
          ctx.rotate(-.43 + layer * .44 + advance * .23);
          ctx.scale(1, .42 + advance * .32);
          const gradient = ctx.createLinearGradient(-radius, -radius, radius, radius);
          gradient.addColorStop(0, "#2a4d76");
          gradient.addColorStop(.34, "#7ca9b9");
          gradient.addColorStop(.50, "#e1ffed");
          gradient.addColorStop(.61, "#498b9b");
          gradient.addColorStop(1, "#314265");
          ctx.strokeStyle = gradient;
          for (let blade = 0; blade < 8; blade++) {
            const start = blade * Math.PI / 4 + advance * .48 + layer * .22;
            for (const [offset, width, opacity] of [[0, 7, .30], [5, 1.8, .83], [13, 1, .40]]) {
              ctx.globalAlpha = light * opacity;
              ctx.lineWidth = width;
              ctx.beginPath();
              ctx.arc(0, 0, radius + offset, start, start + .66);
              ctx.stroke();
            }
          }
          ctx.restore();
        }
        ctx.restore();
      }
      window.renderFrame = (t, format) => {
        scene.draw(t);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(back, 0, 0);
        iris(t);
        filaments(t);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha =
          0.19 + 0.79 * Math.exp(-Math.pow((t - s.lock) / 0.35, 2));
        ctx.drawImage(haze, 0, 0);
        ctx.globalAlpha = 0.55;
        ctx.filter = "blur(14px)";
        ctx.drawImage(field, 0, 0);
        ctx.restore();
        ctx.drawImage(field, 0, 0);
        const appear = smooth(s.reveal, s.reveal + 0.78, t);
        if (appear > 0) {
          ctx.save();
          ctx.globalAlpha = appear;
          ctx.textBaseline = "middle";
          ctx.letterSpacing = "-2.4px";
          ctx.font = "590 66px Inter";
          const first = ctx.measureText("home").width;
          ctx.font = "330 66px Inter";
          const second = ctx.measureText("console").width;
          const x = cx - (first + second) / 2,
            y = height * 0.70 + (1 - appear) * 8;
          ctx.fillStyle = "#eef7f4";
          ctx.font = "590 66px Inter";
          ctx.fillText("home", x, y);
          ctx.fillStyle = "#c0d5d5";
          ctx.font = "330 66px Inter";
          ctx.fillText("console", x + first, y);
          ctx.restore();
        }
        return canvas.toDataURL(format, 0.96).split(",")[1];
      };
      const ac = new OfflineAudioContext(
        2,
        Math.round(48000 * s.duration),
        48000,
      );
      composeBoot(ac, ac.destination);
      const rendered = await ac.startRendering();
      const pcm = new Int16Array(rendered.length * 2);
      for (let channel = 0; channel < 2; channel++) {
        const samples = rendered.getChannelData(channel);
        for (let i = 0; i < samples.length; i++)
          pcm[i * 2 + channel] = Math.round(
            Math.max(-1, Math.min(1, samples[i])) * 32767,
          );
      }
      const bytes = new Uint8Array(pcm.buffer);
      let str = "";
      for (let i = 0; i < bytes.length; i += 16000)
        str += String.fromCharCode(...bytes.subarray(i, i + 16000));
      return { duration: s.duration, audio: btoa(str) };
    },
    { width, height },
  );
  await writeFile(join(scratch, "score.pcm"), Buffer.from(audio, "base64"));
  const film = join(scratch, "film.mp4");
  encoder = spawn(
    "ffmpeg",
    [
      "-nostdin",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      String(fps),
      "-vcodec",
      "mjpeg",
      "-i",
      "pipe:0",
      "-f",
      "s16le",
      "-ar",
      "48000",
      "-ac",
      "2",
      "-i",
      join(scratch, "score.pcm"),
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-preset",
      "medium",
      "-crf",
      "16",
      "-pix_fmt",
      "yuv420p",
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-movflags",
      "+faststart",
      film,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const finished = once(encoder, "exit");
  for (let i = 0; i < Math.round(fps * duration); i++) {
    const frame = await page.evaluate(
      (t) => window.renderFrame(t, "image/jpeg"),
      i / fps,
    );
    if (!encoder.stdin.write(Buffer.from(frame, "base64")))
      await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  const [code] = await finished;
  if (code !== 0) throw Error("Encodage interrompu.");
  const still = await page.evaluate(
    (t) => window.renderFrame(t, "image/webp"),
    duration,
  );
  await writeFile(
    join(output, "intro-signal.webp"),
    Buffer.from(still, "base64"),
  );
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    film,
    "-vn",
    "-c:a",
    "copy",
    "-movflags",
    "+faststart",
    join(output, "intro-signal.m4a"),
  ]);
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    film,
    "-vf",
    "fps=30",
    "-c:v",
    "libx264",
    "-threads",
    "4",
    "-crf",
    "17",
    "-c:a",
    "copy",
    "-movflags",
    "+faststart",
    "src/assets/intro-signal-30.mp4",
  ]);
  await copyFile(film, join(output, "intro-signal.mp4"));
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill();
  await browser.close();
  await rm(scratch, { recursive: true, force: true });
}
