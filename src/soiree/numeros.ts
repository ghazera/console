// Marcel's numbers: two lines, a costume, and a straight face. Ten of them, all about these last years.
import { cos, disc, max, min, sin, smooth, write, type G } from "./pinceau";
import type { Jeu } from "./jeu";
import type { Geste, Humeur, Tenue } from "./marcel";

export type Dire = (id: string, h?: Humeur, g?: Geste) => Promise<void>;
export interface Numero {
  titre: string;
  tenue?: Tenue;
  joue: (j: Jeu, dit: Dire) => Promise<void>;
  /** Behind the lines, around his feet. */
  decor?: (g: G, j: Jeu, x: number, y: number, u: number) => void;
}
const deux = (nom: string, a: [Humeur, Geste?], b: [Humeur, Geste?], wait = 0.9) => async (j: Jeu, dit: Dire) => {
  await dit(`${nom}.0`, ...a);
  await j.attendre(wait);
  await dit(`${nom}.1`, ...b);
};
export const NUMEROS: Numero[] = [
  { titre: "L’homme pressé", tenue: "lunettes", joue: deux("num_sure", ["fier", "salue"], ["fier"]) },
  { titre: "La sobriété", tenue: "roule", joue: deux("num_roule", ["fier"], ["choc"], 2.4) },
  { titre: "La cérémonie", tenue: "bleu", joue: deux("num_bleu", ["tendre", "danse"], ["doute"]) },
  {
    titre: "Caméra cachée",
    joue: async (j, dit) => {
      const { scene, marcel } = j, { la } = scene;
      await j.attendre(0.7);
      j.sono.jouer("boum", { vol: 0.5, rate: 1.5 });
      scene.secousse = 0.5;
      marcel.fait("secoue");
      marcel.regard = { x: 900, y: -260 };
      Object.assign(la, { x: scene.place.x + 520, to: scene.place.x + 400, y: 838, k: 0.9, vite: 260 });
      scene.minoFait = "pose";
      scene.mino.regard = -0.8;
      scene.mino.dos = false;
      await dit("num_laurent.0", "doute", "montre");
      await dit("mino_laurent.0");
      await j.attendre(0.6);
      await dit("num_laurent.1", "choc");
      marcel.regard = { x: 400, y: -300 };
      Object.assign(la, { to: 1900, vite: 760 });
      j.sono.jouer("sabots", { pan: 0.5 });
    },
  },
  {
    titre: "La science",
    tenue: "pharaon",
    joue: deux("num_pharaon", ["fier", "montre"], ["choc"]),
    decor: (g, _j, x, y, u) => {
      g.save();
      g.translate(x + 330, y);
      const k = smooth(u * 1.6);
      g.scale(k, k);
      g.fillStyle = "#e9b45c";
      g.beginPath();
      for (const [a, b] of [[-190, 0], [0, -250], [190, 0]]) g.lineTo(a, b);
      g.fill();
      g.fillStyle = "#c98a35";
      g.beginPath();
      for (const [a, b] of [[40, 0], [0, -250], [190, 0]]) g.lineTo(a, b);
      g.fill();
      // It has a socket, of course.
      g.fillStyle = "#fff6e2";
      disc(g, -38, -72, 38);
      g.fill();
      g.fillStyle = "#2b1230";
      for (const d of [-1, 1]) disc(g, -38 + d * 14, -72, 6), g.fill();
      if ((u * 3) % 1 < 0.35) {
        g.strokeStyle = "#ffe36b";
        g.lineWidth = 7;
        for (let i = 0; i < 6; i++) g.beginPath(), g.moveTo(-38 + cos(i * 1.05) * 50, -72 + sin(i * 1.05) * 50), g.lineTo(-38 + cos(i * 1.05) * 74, -72 + sin(i * 1.05) * 74), g.stroke();
      }
      g.restore();
    },
  },
  {
    titre: "Le tube",
    tenue: "lunettes",
    joue: async (j, dit) => {
      await dit("num_marcel.0", "fier", "danse");
      j.marcel.arrete();
      j.sono.jouer("casse", { vol: 0.5, rate: 0.7 });
      await j.attendre(0.8);
      await dit("num_marcel.1", "choc", "secoue");
    },
  },
  { titre: "La sécurité", tenue: "casse", joue: deux("num_louvre", ["doute"], ["joie", "rit"], 1.2) },
  { titre: "Le vétéran", tenue: "canne", joue: deux("num_age", ["fier"], ["doute", "secoue"], 1.2) },
  {
    titre: "La décision",
    joue: async (j, dit) => {
      await dit("num_dissous.0", "fier");
      j.sono.jouer("verse", { vol: 0.6 });
      j.marcel.fait("eau");
      await j.attendre(2.6);
      j.sono.jouer("spray", { vol: 0.6 });
      await dit("num_dissous.1", "choc", "secoue");
    },
    decor: (g, _j, x, y, u) => {
      for (let i = 0; i < 26; i++) {
        const v = (u * (0.5 + (i % 5) * 0.12) + i * 0.37) % 1;
        if (u < 2.6 + i * 0.06) continue;
        g.globalAlpha = 0.7 * (1 - v);
        g.fillStyle = "#e9fbff";
        disc(g, x + 60 + sin(i * 5 + u * 2) * 120, y - 480 - v * 260, 5 + (i % 4) * 4);
        g.fill();
      }
      g.globalAlpha = 1;
    },
  },
  {
    titre: "L’exploit",
    joue: async (j, dit) => {
      const { place } = j.scene;
      place.y -= 108;
      await j.attendre(0.7);
      await dit("num_everest.0", "fier", "salue");
      await j.attendre(0.8);
      await dit("num_everest.1", "fier");
      place.y += 108;
    },
    decor: (g, _j, x, _y, u) => {
      const y = 822, k = smooth(u * 2);
      g.strokeStyle = "#8d5a2e";
      g.lineWidth = 15;
      g.lineCap = "round";
      for (const d of [-1, 1]) g.beginPath(), g.moveTo(x + d * 46, y - 100 * k), g.lineTo(x + d * 70, y), g.stroke();
      g.fillStyle = "#c98646";
      disc(g, x, y - 104 * k, 92, 15);
      g.fill();
      // A blizzard, on a budget.
      g.fillStyle = "#fff";
      for (let i = 0; i < 60; i++) {
        const v = (u * (0.2 + (i % 7) * 0.05) + i * 0.171) % 1;
        g.globalAlpha = 0.8 * min(1, max(0, u - 0.5));
        disc(g, x - 330 + ((i * 97) % 700) + 40 * sin(u + i) - v * 90, 60 + v * 780, 4 + (i % 4) * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      write(g, "8 849 m", x + 230, 250, { size: 64, color: "#fff", shade: "rgba(0,0,0,.4)" });
      write(g, "(à peu près)", x + 230, 304, { size: 28, color: "#fff" });
    },
  },
];
/** Behind him: a curtain of light, the title of the number. */
export function affiche(g: G, j: Jeu, n: Numero, x: number, u: number) {
  g.save();
  // Light, not paint: he must stay pink.
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = 0.1 + 0.02 * sin(u * 2);
  g.fillStyle = j.tons.or;
  g.beginPath();
  g.moveTo(x - 60, -20);
  g.lineTo(x + 60, -20);
  g.lineTo(x + 330, 838);
  g.lineTo(x - 330, 838);
  g.fill();
  disc(g, x, 838, 330, 34);
  g.fill();
  g.restore();
  if (u < 2.6) {
    const k = smooth(u * 3) * smooth((2.6 - u) * 3);
    g.save();
    g.globalAlpha = k;
    g.translate(x, 130);
    g.rotate(-0.03 + 0.01 * sin(u * 3));
    write(g, n.titre, 330, 60, { size: 74, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    g.restore();
  }
}
/** One of them, from the costume to the bow; `dit` may be something that also watches the audience. */
export async function numero(j: Jeu, n: Numero, dit: Dire) {
  const { marcel, sono } = j;
  if (n.tenue) marcel.habille(n.tenue), sono.jouer("glisse"), j.scene.eclat(j.scene.place.x + 70, 300, "#fff6e2", 18, 380);
  sono.jouer("roule", { vol: 0.35 });
  await j.attendre(0.9);
  await n.joue(j, dit);
  await j.attendre(0.9);
  marcel.arrete();
  marcel.habille(null);
  marcel.humeur = "calme";
}
