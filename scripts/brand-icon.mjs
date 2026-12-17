// Run with Node 24, then use the SVG as input for the Tauri icon generator.
import { writeFile } from "node:fs/promises";
import { facets, facetPaint, gradients } from "../src/xeeron.ts";

const fills = Object.entries(gradients).map(([name, colors]) =>
  `<linearGradient id="${name}" x2="0" y2="1">${colors.map((color,i) =>
    `<stop offset="${i/2}" stop-color="${color}"/>`).join("")}</linearGradient>`
);
const mark = facets.map((points,i) => `<path fill="url(#${facetPaint[i]})" d="M${points.join("L")}Z"/>`);
await writeFile("public/favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 128 128">
  <defs>
    ${fills.join("\n    ")}
    <linearGradient id="night" x2=".3" y2="1"><stop stop-color="#203d4b"/><stop offset="1" stop-color="#06121f"/></linearGradient>
  </defs>
  <rect x="2" y="2" width="124" height="124" rx="33" fill="url(#night)" stroke="#345163" stroke-width="2"/>
  <g transform="translate(14 14)">
    ${mark.join("\n    ")}
  </g>
</svg>\n`);
