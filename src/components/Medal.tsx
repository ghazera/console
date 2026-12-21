import { useId } from "react";

// Each trophy keeps the same enamel and insignia on the profile, in the gallery and on unlock.
const designs: Record<string, [string, string, string]> = {
  "Premier pas": ["#ffb03d", "#ad381b", "M37 27 82 56 37 83 45 56Z"],
  Explorateur: [
    "#52e6ea",
    "#155ba3",
    "M79 30 63 65 29 81 45 46Z M54 47 46 55 54 63 62 55Z",
  ],
  Endurance: [
    "#f389ff",
    "#6630b8",
    "M31 29H77V36H73Q73 48 61 55Q73 62 73 74H77V81H31V74H35Q35 62 47 55Q35 48 35 36H31Z M43 37Q43 46 54 51Q65 46 65 37Z M43 73H65Q64 65 54 59Q44 65 43 73Z",
  ],
  "Rendez-vous": [
    "#ff889a",
    "#b61d59",
    "M54 23 62 44 85 45 67 60 73 83 54 70 35 83 41 60 23 45 46 44Z",
  ],
  "À ton rythme": [
    "#74f9b9",
    "#0a8568",
    "M20 53H36L46 28 59 64 67 44 75 53H88V61H71L69 58 58 84 46 49 41 61H20Z",
  ],
  "En série": ["#83a6ff", "#4832d3", "M53 25H76L59 48H79L37 88 47 61H30Z"],
};
export function Medal({ name, won }: { name: string; won: boolean }) {
  const id = useId();
  const [light, deep, glyph] = designs[name] ?? designs["Rendez-vous"];
  const metal = won
    ? ["#fffed3", "#ffd467", "#b46618", "#ffe48a"]
    : ["#ecfbff", "#8faaca", "#465474", "#b6c5ed"];
  const paint = (kind: string) => "url(#" + id + kind + ")";
  return (
    <svg
      className="award-medal"
      data-earned={won}
      aria-hidden="true"
      viewBox="0 0 108 116"
    >
      <defs>
        <linearGradient id={id + "rim"} x1="0" x2=".42" y1="0" y2="1">
          {metal.map((tone, i) => (
            <stop key={i} offset={[0, 0.45, 0.56, 1][i]} stopColor={tone} />
          ))}
        </linearGradient>
        <linearGradient id={id + "face"} x1=".2" y1="0" x2=".72" y2="1">
          <stop stopColor={light} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
      </defs>
      <path
        d="M54 7 99 30V76Q94 94 54 114 14 94 9 76V30Z"
        fill="#030916"
        opacity=".58"
      />
      <path
        d="M54 3 100 27V72Q95 91 54 111 13 91 8 72V27Z"
        fill={paint("rim")}
        stroke={metal[0]}
        strokeWidth="1.4"
      />
      <path
        d="M54 10 93 31V71Q90 86 54 103 18 86 15 71V31Z"
        fill={deep}
        stroke="#122045"
        strokeWidth="2"
      />
      <path
        d="M54 13 90 33V68Q87 83 54 99 21 83 18 68V33Z"
        fill={paint("face")}
      />
      <path d="M54 13 90 33 54 52 18 33Z" fill="#fff" opacity=".21" />
      <path
        d="M18 33 54 52 18 68Z M90 33 54 52 90 68Z"
        fill="#fff"
        opacity=".1"
      />
      <path d="M54 52 54 99Q21 83 18 68Z" opacity=".14" />
      <path
        d={glyph}
        transform="translate(0 3)"
        fill={deep}
        fillRule="evenodd"
      />
      <path d={glyph} fill={won ? "#fff6ca" : "#f2fcff"} fillRule="evenodd" />
      {won && (
        <path
          className="medal-glint"
          fill="white"
          d="M89 9Q89 25 105 25 89 25 89 41 89 25 73 25 89 25 89 9Z"
        />
      )}
    </svg>
  );
}
