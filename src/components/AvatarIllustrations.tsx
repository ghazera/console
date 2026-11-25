import type { ReactNode } from "react";

const ink = "#19243b",
  cream = "#ffefd4",
  gold = "#ffbc69",
  rose = "#fe817f",
  aqua = "#78dfd6";
const eyes = (
  <g fill={ink}>
    <circle cx="24" cy="33" r="2.5" />
    <circle cx="40" cy="33" r="2.5" />
  </g>
);

// Each illustration uses the same 64-unit frame as the original profile marks.
export const illustrations: Record<string, ReactNode> = {
  Panda: (
    <>
      <g fill={ink}>
        <circle cx="15" cy="16" r="9" />
        <circle cx="49" cy="16" r="9" />
      </g>
      <ellipse cx="32" cy="35" rx="23" ry="21" fill={cream} />
      <g fill={ink}>
        <ellipse cx="22" cy="33" rx="6" ry="8" transform="rotate(30 22 33)" />
        <ellipse cx="42" cy="33" rx="6" ry="8" transform="rotate(-30 42 33)" />
        <path d="M28 42h8l-4 5z" />
      </g>
      <g fill="white">
        <circle cx="23" cy="31" r="2" />
        <circle cx="41" cy="31" r="2" />
      </g>
    </>
  ),
  Chat: (
    <>
      <path
        fill={gold}
        d="M8 9l15 11q9-4 18 0L56 9l-1 29q-2 17-23 18Q10 54 9 38z"
      />
      <path fill={rose} d="m12 14 8 7-7 3zm40 0-8 7 7 3z" />
      {eyes}
      <path fill={ink} d="M28 39h8l-4 5zM4 34l15 2v2L3 37zm56 0-15 2v2l16-1z" />
    </>
  ),
  Hibou: (
    <>
      <path fill={ink} d="m9 8 18 10h10L55 8l-3 30-20 19-20-19z" />
      <g fill={gold}>
        <circle cx="23" cy="31" r="10" />
        <circle cx="41" cy="31" r="10" />
      </g>
      {eyes}
      <path fill={rose} d="m28 41 4 7 4-7z" />
    </>
  ),
  Baleine: (
    <>
      <path
        fill={aqua}
        d="M5 33q4-17 23-15 13 1 18 14 8 0 13-13 3 10-3 17 2 6 3 8-9 0-13-4Q29 57 12 45z"
      />
      <path fill={cream} d="M9 39q17 9 34 0-18 16-31 5z" />
      <circle cx="20" cy="32" r="2.6" fill={ink} />
      <path
        fill="#91e6ff"
        d="M25 15q-10-1-9-9 8 0 9 9zm2 0q-1-10 7-12 2 8-7 12z"
      />
    </>
  ),
  Axolotl: (
    <>
      <path
        fill={rose}
        d="m17 26-9-8 1 8-7 2 9 6-6 6 13 3zm30 0 9-8-1 8 7 2-9 6 6 6-13 3z"
      />
      <ellipse cx="32" cy="35" rx="21" ry="15" fill="#ffc7c2" />
      {eyes}
      <path d="M28 40q4 4 8 0" fill="none" stroke={ink} strokeWidth="2.4" />
    </>
  ),
  Lapin: (
    <>
      <g fill={cream}>
        <ellipse cx="23" cy="18" rx="6" ry="15" transform="rotate(-12 23 18)" />
        <ellipse cx="41" cy="17" rx="6" ry="14" transform="rotate(13 41 17)" />
        <ellipse cx="32" cy="39" rx="20" ry="17" />
      </g>
      <path fill={rose} d="m21 9 4 17-4-3zm23-1-4 17-2-3zM28 39h8l-4 5z" />
      {eyes}
    </>
  ),
  Pingouin: (
    <>
      <path
        fill={ink}
        d="M13 32q0-23 19-24 19 2 20 24l7 15-10-3q-17 20-34 0L5 47z"
      />
      <path
        fill={cream}
        d="M18 31q4-12 14-5 11-7 14 5 7 21-14 22-21-1-14-22z"
      />
      {eyes}
      <path fill={gold} d="m27 37 5 6 6-6zM12 52h13l-1 4H10zm27 0h12l4 4H39z" />
    </>
  ),
  Fusée: (
    <>
      <path fill={rose} d="M21 29 9 40l1 12 14-7zm15 11 9 0 5-5-1 17-13 4z" />
      <path fill={gold} d="m20 42-11 15 17-8 3-10z" />
      <path fill={cream} d="M18 37Q31 10 55 7q-1 24-25 39z" />
      <circle cx="39" cy="24" r="6" fill={ink} />
      <circle cx="38" cy="23" r="3" fill={aqua} />
    </>
  ),
  Astronaute: (
    <>
      <path fill={gold} d="M9 52q2-13 15-14h16q14 2 15 14l-23 5z" />
      <rect x="11" y="9" width="42" height="39" rx="17" fill={cream} />
      <rect x="16" y="16" width="32" height="23" rx="11" fill={ink} />
      <path d="M20 27q2-6 10-7" fill="none" stroke={aqua} strokeWidth="3.5" />
      <path fill={rose} d="M35 48h9v4h-9z" />
    </>
  ),
  Comète: (
    <>
      <path fill={rose} d="m7 49 7-22L51 5 35 26 58 9 40 38z" />
      <path fill={gold} d="m14 43 9-16L54 9 32 35z" />
      <circle cx="21" cy="42" r="12" fill={cream} />
      <circle cx="18" cy="40" r="3" fill={gold} />
    </>
  ),
  Satellite: (
    <>
      <g transform="rotate(-32 32 32)">
        <path fill={ink} d="M4 25h56v14H4z" />
        <path fill={aqua} d="M4 25h14v13H4zm42 0h14v13H46z" />
        <rect x="22" y="20" width="20" height="24" rx="4" fill={gold} />
        <path fill={cream} d="M25 12q7 10 14 0l-5 12h-4z" />
        <path
          stroke={ink}
          strokeWidth="2"
          d="M11 25v13m42-13v13M4 32h14m28 0h14"
        />
      </g>
    </>
  ),
  Éclipse: (
    <>
      <g fill={gold}>
        <path d="m32 2 4 10h-8zm0 60-4-10h8zM2 32l10-4v8zm60 0-10 4v-8z" />
        <circle cx="32" cy="32" r="20" />
      </g>
      <circle cx="37" cy="29" r="16" fill={ink} />
      <circle cx="45" cy="20" r="2" fill={cream} />
    </>
  ),
  Capsule: (
    <>
      <path d="m13 41 7-19 12-13 12 13 7 19-19 10z" fill={cream} />
      <path fill={ink} d="m23 27 9-10 10 10-1 6H23z" />
      <path fill={rose} d="m13 41 19 5 19-5-4 10-15 6-15-6z" />
      <path fill={aqua} d="m24 28 8-8-2 8z" />
    </>
  ),
  Sélène: (
    <>
      <path
        fill={cream}
        d="M45 7Q30 11 28 29q-2 16 18 22Q24 64 10 46 0 30 13 15 24 4 45 7z"
      />
      <path
        fill={gold}
        d="m46 15 2 6 7 2-7 3-2 7-3-7-6-3 6-2zm8 19 2 4 4 1-4 2-2 4-1-4-4-2 4-1z"
      />
    </>
  ),
  Robot: (
    <>
      <path stroke={ink} strokeWidth="4" d="M32 7v12" />
      <circle cx="32" cy="7" r="4" fill={rose} />
      <rect x="8" y="18" width="48" height="34" rx="9" fill={cream} />
      <rect x="14" y="24" width="36" height="16" rx="6" fill={ink} />
      <g fill={aqua}>
        <circle cx="24" cy="32" r="4" />
        <circle cx="40" cy="32" r="4" />
      </g>
      <path stroke={ink} strokeWidth="3" d="M26 46h12" />
    </>
  ),
  Fantôme: (
    <>
      <path
        fill={cream}
        d="M10 53V31q0-22 22-23 22 1 22 23v22l-9-5-7 6-6-6-8 6-6-6z"
      />
      <g fill={ink}>
        <ellipse cx="26" cy="29" rx="4" ry="6" />
        <ellipse cx="42" cy="29" rx="4" ry="6" />
      </g>
      <path fill={rose} d="M17 37h7v3h-7z" />
    </>
  ),
  Joystick: (
    <>
      <path fill={ink} d="m5 42 19-9 34 8v10l-19 8-34-9z" />
      <path fill={cream} d="m5 42 19-9 34 8-19 9z" />
      <path stroke={ink} strokeWidth="5" d="m28 40-3-21" />
      <circle cx="24" cy="16" r="9" fill={rose} />
      <circle cx="42" cy="42" r="3" fill={gold} />
    </>
  ),
  Borne: (
    <>
      <path fill={gold} d="M14 6h37l-3 9-1 19 5 5-2 19H12l2-19 4-5V15z" />
      <path fill={ink} d="M20 16h24l-2 17H21zM18 42h29l-1 12H17z" />
      <path fill={aqua} d="m22 27 6-8h6l-6 8z" />
      <path stroke={rose} strokeWidth="3" d="m23 37 1-4m11 5h6" />
    </>
  ),
  Ninja: (
    <>
      <path fill={rose} d="m43 26 15-9-4 11 7 3-17 3z" />
      <path
        fill={ink}
        d="M10 35Q9 10 32 8q22 1 23 24 1 20-23 25Q11 53 10 35z"
      />
      <path fill={cream} d="m13 27 37-3-3 10-28 3z" />
      <path stroke={ink} strokeWidth="3" d="m20 29 6 2m11-1 6-3" />
    </>
  ),
  Cassette: (
    <>
      <rect x="5" y="13" width="54" height="38" rx="5" fill={ink} />
      <rect x="9" y="17" width="46" height="22" rx="3" fill={rose} />
      <path stroke={cream} strokeWidth="3" d="M14 21h36" />
      <g fill={ink}>
        <circle cx="20" cy="30" r="5" />
        <circle cx="44" cy="30" r="5" />
      </g>
      <path fill={cream} d="m18 44 27 0 4 6H15z" />
    </>
  ),
  Couronne: (
    <>
      <path
        fill={gold}
        d="m7 18 14 10L32 9l11 19 14-10-6 26H13zM14 48h36v6H14z"
      />
      <path fill={rose} d="m32 28 5 7-5 5-5-5z" />
    </>
  ),
  Lotus: (
    <>
      <path
        fill={aqua}
        d="M4 32q18-2 28 10 12-12 28-10-9 24-28 22Q13 54 4 32z"
      />
      <path
        fill={rose}
        d="M12 20q16 3 20 16 8-14 21-16 0 23-21 30-21-9-20-30z"
      />
      <path fill={cream} d="M32 6q-17 18 0 36 17-18 0-36z" />
    </>
  ),
  Volcan: (
    <>
      <path fill={ink} d="m3 52 19-28h18l21 28z" />
      <path fill={rose} d="m18 30 4-6h18l8 11-10-4-2 9-6-12-7 8 1-7z" />
      <path fill={gold} d="m23 19-5-9 8 3 3 7zm11 0 1-12 5 1z" />
    </>
  ),
  Champignon: (
    <>
      <path fill={cream} d="M26 31h14l4 19q-10 10-23 1z" />
      <path fill={rose} d="M5 34q6-24 27-25 18 1 27 25-20 8-54 0z" />
      <g fill={cream}>
        <circle cx="23" cy="24" r="5" />
        <circle cx="40" cy="20" r="3.5" />
      </g>
      <path stroke={ink} strokeWidth="2.5" d="M28 44v3m8-3v3" />
    </>
  ),
  Cactus: (
    <>
      <path
        fill={aqua}
        d="M25 47V15q1-12 12-7 4 2 3 8v13q7 1 7-9 3-6 8-1 3 19-15 20v8zM25 38Q8 37 8 22q3-9 8-3 1 12 10 10z"
      />
      <path fill={gold} d="M17 46h31l-5 12H22z" />
      <path stroke={ink} strokeWidth="2" d="M31 14v27" />
    </>
  ),
  Papillon: (
    <>
      <path
        fill={gold}
        d="M30 32Q10 1 6 17q-2 19 17 21Q7 43 16 51q10 8 16-12 7 20 16 12 13-11-7-14 20-5 18-21-4-16-25 16z"
      />
      <path
        fill={rose}
        d="M11 19q9 2 16 15-12-2-16-15zm42 0q-9 2-16 15 12-2 16-15z"
      />
      <path stroke={ink} strokeWidth="3" d="m27 20 5 8 5-8m-5 8v16" />
    </>
  ),
  Montagne: (
    <>
      <circle cx="46" cy="17" r="8" fill={gold} />
      <path fill={ink} d="m2 51 23-36 13 20 7-12 18 28z" />
      <path fill={cream} d="m16 29 9-14 10 16-9-4-4 5-2-6z" />
      <path fill={aqua} d="m28 51 17-28 2 15-9 13z" />
    </>
  ),
  Flamme: (
    <>
      <path
        fill={rose}
        d="M33 3q1 16 11 20l4-8q20 33-8 42Q9 63 10 38q0-11 15-23-4 14 4 15 6-10 4-27z"
      />
      <path
        fill={gold}
        d="M33 29q2 7 8 12 5 12-8 14-15-1-13-12 1-6 8-12-2 9 2 9z"
      />
    </>
  ),
};
