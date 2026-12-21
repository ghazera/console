// The same seed gives an offline game its own poster and matching panorama.
// Only geometry and palette indices are interpolated into the SVG.
const inks = [
  ["121439", "5f51ab", "ff8187", "ffdf9a", "382956"],
  ["071e3c", "176496", "58e4cc", "d7ffec", "0b4650"],
  ["180d30", "9f3c83", "ff825e", "fff0b0", "48224e"],
  ["101329", "4257bb", "6cbcf4", "ffe7df", "172e6a"],
  ["171432", "89504e", "fbb94a", "fff3c6", "632e44"],
  ["110b38", "633dd0", "cc95f5", "dafffd", "36227e"],
  ["091e28", "18766c", "c3ddd0", "ffffc1", "154851"],
  ["120f2e", "5b347b", "f4916a", "fff4ad", "532a5d"],
  ["171431", "7444c7", "df75b8", "f6cfdd", "3d3278"],
];
export function scenery(title: string, wide = false) {
  let seed = 147;
  for (const c of title) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
  const [night, sky, dawn, light, mist] = inks[(seed >>> 10) % inks.length];
  const rand = (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  };
  const w = wide ? 1440 : 400,
    h = 600,
    x = wide ? 1030 + rand(105) : 140 + rand(100),
    y = wide ? 218 + rand(60) : 286 + rand(60);
  const repeat = (n: number, draw: (i: number) => string) =>
    Array.from({ length: n }, (_, i) => draw(i)).join("");
  const city = rand(3) === 0;
  const orbit = !city && rand(2) === 0;
  const sun = wide ? 103 + rand(65) : 62 + rand(49);
  const makeRidge = (layer: number) => {
    const step = city ? 20 : 37 + layer * 11;
    const color = [mist, night, "090e24", "050919"][layer];
    const peak = (p: number) =>
      Math.round(
        295 +
          layer * 69 +
          Math.cos((p - x) / (wide ? 145 : 90)) * 58 +
          rand(65) -
          38,
      );
    let path = "M0 600";
    let lights = "";
    for (let p = 0; p <= w + step; p += step) {
      const top = peak(p);
      if (city) {
        const t = top - rand(86);
        path += "V" + t + "h" + step;
        if (rand(4) === 1)
          lights +=
            '<path d="M' +
            (p + 7) +
            " " +
            t +
            'v-15" stroke="#' +
            color +
            '" stroke-width="2"/>';
        lights +=
          '<path d="M' +
          (p + 5) +
          " " +
          (t + 9) +
          "v" +
          (8 + rand(72)) +
          '" stroke="#' +
          light +
          '" stroke-width="4" stroke-dasharray="2 6" opacity=".52"/>';
      } else
        path +=
          "L" + p + " " + top + "l" + Math.floor(step / 4) + " " + rand(20);
    }
    return (
      '<g opacity="' +
      [0.45, 0.64, 0.83, 1][layer] +
      '"><path fill="#' +
      color +
      '" d="' +
      path +
      'V600Z"/>' +
      lights +
      "</g>"
    );
  };
  const relief = city
    ? '<path d="M' +
      (x - 120) +
      ' 465v-186h13v-38h5v-52h3v77h9v199z" fill="#' +
      night +
      '" opacity=".65"/>'
    : orbit
      ? '<circle cx="' +
        (x + sun + 31) +
        '" cy="' +
        (y - sun) +
        '" r="' +
        sun / 6 +
        '" fill="#' +
        light +
        '" opacity=".75"/>'
      : '<path d="' +
        repeat(
          6,
          () =>
            "M" +
            (x - 120 + rand(230)) +
            " " +
            (y - 49 + rand(79)) +
            "q7 -2 12 3 3 -8 17 -8 -9 2 -16 12 -5 -6 -13 -7Z",
        ) +
        '" fill="#' +
        night +
        '" opacity=".85"/>';
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="0 0 ' +
    w +
    ' 600"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#' +
    night +
    '"/><stop offset=".35" stop-color="#' +
    sky +
    '"/><stop offset=".66" stop-color="#' +
    dawn +
    '"/><stop offset="1" stop-color="#' +
    mist +
    '"/></linearGradient><radialGradient id="g"><stop stop-color="#' +
    light +
    '"/><stop offset="1" stop-color="#' +
    dawn +
    '" stop-opacity="0"/></radialGradient><linearGradient id="p" x2=".2" y2="1"><stop stop-color="#' +
    light +
    '"/><stop offset=".89" stop-color="#' +
    dawn +
    '"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#s)"/>' +
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    sun * 2.7 +
    '" fill="url(#g)"/>' +
    '<path fill="white" opacity=".68" d="' +
    repeat(
      wide ? 105 : 45,
      () => "M" + rand(w) + " " + rand(285) + "v" + (rand(2) + 1) + "h1v-1Z",
    ) +
    '"/>' +
    '<g transform="translate(' +
    x +
    " " +
    y +
    ') rotate(-19)"><circle r="' +
    sun +
    '" fill="url(#p)"/><circle r="' +
    (sun + 9) +
    '" stroke="#' +
    light +
    '" opacity=".46" fill="none"/>' +
    (!orbit
      ? ""
      : '<ellipse rx="' +
        sun * 1.72 +
        '" ry="' +
        0.27 * sun +
        '" fill="none" stroke="#' +
        light +
        '" stroke-width="2" opacity=".72"/><ellipse rx="' +
        sun * 1.91 +
        '" ry="' +
        0.33 * sun +
        '" fill="none" stroke="#' +
        light +
        '" opacity=".36"/>') +
    "</g>" +
    '<path d="' +
    repeat(
      wide ? 30 : 14,
      () =>
        "M" +
        rand(w) +
        " " +
        (rand(200) + 158) +
        "l" +
        (rand(150) + 50) +
        " -4 -40 5Z",
    ) +
    '" fill="#fff" opacity=".25"/>' +
    makeRidge(0) +
    relief +
    makeRidge(1) +
    makeRidge(2) +
    makeRidge(3) +
    '<path d="' +
    repeat(12, () => "M" + rand(w) + " " + (rand(170) + 418) + "h3v2h-3Z") +
    '" fill="#' +
    light +
    '" opacity=".8"/></svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}
