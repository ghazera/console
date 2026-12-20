import { doudous } from "./Doudous";
import type { ReactNode } from "react";

const ink = "#19243b",
  cream = "#ffefd4",
  gold = "#ffbc69",
  rose = "#fe817f",
  aqua = "#78dfd6";
const eyes = (
  <g className="portrait-eyes" fill={ink}>
    <circle cx="24" cy="33" r="2.5" />
    <circle cx="40" cy="33" r="2.5" />
    <path d="M23 32h.2M39 32h.2" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
  </g>
);

// Each illustration uses the same 64-unit frame as the original profile marks.
export const illustrations: Record<string, ReactNode> = {
  ...doudous,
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
      <path d="M13 40Q32 61 51 40Q46 56 32 56T13 40" fill="#edc9a8"/>
      <path d="M17 42h4m22 0h4" stroke={rose} strokeWidth="3" strokeLinecap="round"/>
      <g className="portrait-eyes" fill="white">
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
      <path fill={cream} d="M11 37q12-9 21 3 10-12 21-3-3 17-21 19-17-2-21-19"/>
      <path fill="#d77b36" d="M22 20l5 8 1-10 4 9 4-9 1 10 5-8q-8-5-20 0"/>
      <path fill={rose} d="m12 14 8 7-7 3zm40 0-8 7 7 3z" />
      {eyes}
      <path fill={ink} d="M28 39h8l-4 5zM5 33l13 3v2L5 36zm54 0-13 3v2l13-2zM5 42l13-3v2L6 45zm54 0-13-3v2l12 4z" />
    </>
  ),
  Hibou: (
    <>
      <path fill={ink} d="M7 7l19 9h12l19-9-3 29q-2 11-22 21Q12 47 10 36z"/>
      <path fill="#b57351" d="M13 16l19 10 19-10-6 24-13 13-13-13z"/>
      <path fill={cream} d="M14 35l18-6 18 6-18 17z"/>
      <g fill={gold} stroke={ink} strokeWidth="2">
        <circle cx="22" cy="30" r="10.5"/><circle cx="42" cy="30" r="10.5"/>
      </g>
      <g className="portrait-eyes" fill={ink}>
        <circle cx="23" cy="30" r="6"/><circle cx="41" cy="30" r="6"/>
        <path stroke="white" strokeWidth="3" strokeLinecap="round" d="M21 28h.2M39 28h.2"/>
      </g>
      <path fill="#ed6f34" d="m27 39 5 8 5-8-5-3z"/>
    </>
  ),
  Baleine: (
    <>
      <path fill="#274694" d="M34 37l12-5q0-12 14-13l-6 12 6 10-15-2z"/>
      <path fill="#72cbff" d="M5 34q1-18 21-16t21 17q-2 16-24 16Q7 51 5 34"/>
      <path fill={cream} d="M6 38q15 9 38 0-5 14-23 13Q9 50 6 38"/>
      <path className="portrait-fins" fill="#3259a5" d="M27 37q11 1 13 16-15-3-13-16"/>
      <circle className="portrait-eyes" cx="17" cy="32" r="3" fill={ink}/>
      <path className="portrait-spark" fill="#dcffff" d="M25 15q-10-1-9-9 8 0 9 9zm2 0q-1-10 7-12 2 8-7 12z"/>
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
      <path className="portrait-spark" fill={gold} d="m20 42-11 15 17-8 3-10z" />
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
      <path className="portrait-light" d="M20 27q2-6 10-7" fill="none" stroke={aqua} strokeWidth="3.5" />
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
      <circle className="portrait-shadow" cx="37" cy="29" r="16" fill={ink} />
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
        className="portrait-light" fill={gold}
        d="m46 15 2 6 7 2-7 3-2 7-3-7-6-3 6-2zm8 19 2 4 4 1-4 2-2 4-1-4-4-2 4-1z"
      />
    </>
  ),
  Robot: (
    <>
      <path stroke={ink} strokeWidth="4" d="M32 7v12" />
      <circle className="portrait-light" cx="32" cy="7" r="4" fill={rose} />
      <rect x="8" y="18" width="48" height="34" rx="9" fill={cream} />
      <rect x="14" y="24" width="36" height="16" rx="6" fill={ink} />
      <g className="portrait-eyes" fill={aqua}>
        <circle cx="24" cy="32" r="4" />
        <circle cx="40" cy="32" r="4" />
      </g>
      <path stroke={ink} strokeWidth="2.6" d="M26 45q6 5 12 0" fill="none" strokeLinecap="round" />
      <path d="M15 44h5m24 0h5" stroke={rose} strokeWidth="2.5" strokeLinecap="round"/>
    </>
  ),
  Fantôme: (
    <>
      <path
        fill={cream}
        d="M10 53V31q0-22 22-23 22 1 22 23v22l-9-5-7 6-6-6-8 6-6-6z"
      />
      <g className="portrait-eyes" fill={ink}>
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
      <g className="portrait-stick"><path stroke={ink} strokeWidth="5" d="m28 40-3-21" />
      <circle cx="24" cy="16" r="9" fill={rose} />
      <circle cx="21" cy="13" r="3" fill={cream}/></g>
      <circle className="portrait-light" cx="42" cy="42" r="3" fill={gold} />
    </>
  ),
  Borne: (
    <>
      <path fill={gold} d="M14 6h37l-3 9-1 19 5 5-2 19H12l2-19 4-5V15z" />
      <path fill={ink} d="M20 16h24l-2 17H21zM18 42h29l-1 12H17z" />
      <path className="portrait-light" fill={aqua} d="m22 27 6-8h6l-6 8z" />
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
      <path className="portrait-spark" fill={gold} d="m23 19-5-9 8 3 3 7zm11 0 1-12 5 1z" />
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
      <path fill="#238c71" d="M19 47h26l2-4H17z"/>
      <g className="portrait-eyes" fill={ink}><circle cx="29" cy="27" r="2"/><circle cx="36" cy="27" r="2"/></g>
      <path className="portrait-light" fill={rose} d="M30 12l-6-6 7 1 3-5 2 6 6-1-6 6z"/>
    </>
  ),
  Papillon: (
    <>
      <g className="portrait-wings">
        <path fill={ink} d="M32 29Q3-6 5 21q1 14 13 17Q6 48 17 54q7 4 15-12 8 16 15 12 11-6-1-16 12-3 13-17Q61-6 32 29"/>
        <path fill={gold} d="M29 34Q8 31 10 15q12 2 19 19m6 0q21-3 19-19-12 2-19 19"/>
        <path fill={rose} d="M29 38Q11 41 19 50q6 2 10-12m6 0q18 3 10 12-6 2-10-12"/>
        <path stroke={cream} strokeLinecap="round" strokeWidth="4" d="M14 21h.1M50 21h.1"/>
      </g>
      <path fill="none" stroke={ink} strokeLinecap="round" strokeWidth="3" d="M26 15l6 10 6-10m-6 10v19"/>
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
        className="portrait-light" fill={gold}
        d="M33 29q2 7 8 12 5 12-8 14-15-1-13-12 1-6 8-12-2 9 2 9z"
      />
    </>
  ),
  Dragon: (
    <>
      <path fill={ink} d="M21 21 7 11 4 26l9 6-7 8 13 3 13 13 14-13 12-3-7-8 9-6-3-15-14 10z" />
      <path fill="#30adab" d="M8 16l12 9-11 1zm48 0-12 9 11 1zM14 30l-8 4 11 4zm36 0 8 4-11 4z"/>
      <path fill={cream} d="M24 24Q7 17 14 3q1 10 15 13zm16 0Q57 17 50 3q-1 10-15 13z"/>
      <path fill="#208c91" d="M11 30 23 14h18l12 16-6 17-15 10-15-10z"/>
      <path fill={aqua} d="M12 27 24 13l8 6 8-6 12 14-13 4-7 10-7-10z"/>
      <path fill={gold} d="m32 3 6 12-6 10-6-10z"/>
      <path className="portrait-eyes" fill={ink} d="m15 29 12 4q-3 10-12-4zm34 0-12 4q3 10 12-4z"/>
      <rect x="19" y="38" width="26" height="14" rx="7" fill="#b9f1cb"/>
      <path d="m25 43 2 2m12-2-2 2" stroke={ink} strokeWidth="2.5" strokeLinecap="round"/>
      <path fill="white" d="m21 50 6 2-1 6zm22 0-6 2 1 6z"/>
    </>
  ),
  Phénix: (
    <>
      <path fill="#b62e58" d="M32 59 12 37 2 8l17 15L13 5l19 15L51 5l-6 18L62 8 52 37z"/>
      <path fill="#ff7145" d="M32 57 3 25l19 7-5-17 16 11L43 8l-1 23 19-6z"/>
      <path fill={gold} d="M32 52 5 33l20 5-5-16L36 5l-3 14 13-6-5 25 18-5z"/>
      <path className="portrait-spark" fill={cream} d="m32 47-11-9 6-8 5-15 4 13 7 6-6 7z"/>
      <path fill={ink} d="m30 30 8-3-3 5z"/>
      <path fill="#fd683d" d="m37 33 8 1-9 5z"/>
    </>
  ),
  Mage: (
    <>
      <path fill="#302255" d="M8 57q12-28 24-28t24 28l-24 4z"/>
      <path fill="#9784fe" d="M11 54q1-12 21-16L21 57zm42 0q-1-12-21-16l11 19z"/>
      <ellipse cx="32" cy="35" rx="17" ry="15" fill={ink}/>
      <g className="portrait-eyes" fill={aqua}><ellipse cx="25" cy="37" rx="2.4" ry="4"/><ellipse cx="39" cy="37" rx="2.4" ry="4"/></g>
      <path fill="#6444bb" d="M4 33 18 21 26 6l22-3-10 8 9 11 13 10-26-3z"/>
      <path fill="#af9dff" d="m17 25 9-19 22-3-17 7-5 14z"/>
      <path fill={gold} d="M4 30q34-14 56 0v4q-25-10-56 0zM32 47l5 5-5 7-5-7z"/>
      <path className="portrait-light" fill={cream} d="m49 5 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
    </>
  ),
  Samouraï: (
    <>
      <path fill={ink} d="M6 48 13 21q19-27 38 0l7 27-16-3-10 14-10-14z"/>
      <path fill="#c83b4f" d="M14 25Q32-4 50 25zM6 34h13l-3 13H3zm52 0H45l3 13h13zM18 37l14 6 14-6-4 13-10 7-10-7z"/>
      <path fill={gold} d="M32 31Q5 24 7 4q8 13 25 14Q49 17 57 4 59 24 32 31"/>
      <path fill={cream} d="M32 7 38 19 32 28 26 19z"/>
      <path className="portrait-eyes" fill={cream} d="m18 29 11 5-7 1zm28 0-11 5 7 1z"/>
      <path stroke={ink} strokeWidth="2.5" d="M5 38h12m30 0h12M6 43h10m32 0h10M28 45v5m4-4v7m4-8v5"/>
    </>
  ),
  Esprit: (
    <>
      <path fill={aqua} d="M31 58Q5 59 10 30l6 7Q9 17 33 2q-3 18 13 20l5-8q15 42-20 44"/>
      <path fill="#e1fff6" d="M32 54Q3 45 26 24q-2 9 7 6l2-13q2 11 11 14 11 14-14 23"/>
      <g className="portrait-eyes" fill="#144f60"><ellipse cx="26" cy="40" rx="2.6" ry="4"/><ellipse cx="40" cy="40" rx="2.6" ry="4"/></g>
      <path className="portrait-spark" fill={cream} d="m9 10 2 6 5 2-5 2-2 6-2-6-5-2 5-2zm35-8 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
    </>
  ),
  Golem: (
    <>
      <path fill="#36435e" d="M4 22 17 8l26-4 15 12 3 25-16 16H19L4 44z"/>
      <path fill="#8294a8" d="M5 22 17 8l26-4 15 12-8 9-18 5-20-5zM10 39l9 1 4 9-5 6-10-9zM54 39l-9 1-4 9 5 6 10-9z"/>
      <path fill="#bbcfcd" d="M17 8 43 4 28 15 5 22zM12 24l16-9 4 15z"/>
      <path className="portrait-eyes" fill={aqua} d="m12 28 16 5-5 5-9-3zm40 0-16 5 5 5 9-3z"/>
      <path fill={ink} d="m32 38 10 6-5 13H27l-5-13z"/>
      <path className="portrait-light" fill="#89ffea" d="M32 40 38 46 32 55 26 46zM9 17l10-15 4 10z"/>
    </>
  ),
  Griffon: (
    <>
      <path fill="#9d473b" d="M9 42 3 17l19 6L20 6l14 11L52 7l-4 15 13-6-6 26-23 17z"/>
      <path fill={gold} d="M5 22 22 30 15 8l17 12 17-12-7 22 17-8-7 19-20 15-20-15z"/>
      <path fill={cream} d="m10 17 17 9 6-17 5 16 17-8-9 19 6 6-11 1-9 12-9-12-11-1 6-6z"/>
      <path className="portrait-eyes" fill={ink} d="m17 27 12 5-4 5-5-3zm30 0-12 5 4 5 5-3z"/>
      <path fill="#ee7e32" d="m25 38 7-5 7 5-7 10z"/><path fill={gold} d="m25 38 7-5v15z"/>
    </>
  ),
  Méduse: (
    <>
      <g className="portrait-tendrils" fill="none" stroke="#ffe0fc" strokeWidth="4" strokeLinecap="round">
        <path d="M17 35q-7 7 0 15M28 37q-8 10 0 20M38 37q7 8 0 18M47 35q7 7 1 14"/>
      </g>
      <path fill="#ae5098" d="M7 32Q8 6 32 6t25 26q0 12-12 7-6 6-13 1-8 6-14-1Q6 43 7 32"/>
      <path fill="#ff9bcf" d="M7 32Q8 6 32 6t25 26q-27 8-50 0"/>
      <path fill="#ffdaec" d="M13 29Q15 6 36 8q-13 4-15 15z"/>
      <g className="portrait-eyes" fill={ink}><circle cx="25" cy="25" r="2.5"/><circle cx="40" cy="25" r="2.5"/></g>
      <path d="M30 29q3 3 6 0" stroke={ink} fill="none" strokeWidth="2" strokeLinecap="round"/>
    </>
  ),
  Poulpe: (
    <>
      <path className="portrait-tendrils" fill="none" stroke="#9857cb" strokeWidth="8" strokeLinecap="round"
        d="M22 35Q14 53 7 41M27 37Q26 57 16 53M37 37Q38 57 48 53M42 35Q50 53 57 41"/>
      <path fill="#d79aff" d="M12 32C10-1 54-1 52 32Q53 45 32 46T12 32"/>
      <path fill="#fff0ff" d="M18 22q3-10 14-9-4 7-14 9"/>
      {eyes}
      <circle cx="32" cy="39" r="3" fill={ink} stroke="#fa6185" strokeWidth="2"/>
    </>
  ),
  Requin: (
    <>
      <path fill="#263663" d="M19 24L33 4l5 15 11 8 11-9-2 17 2 12-13-6-12 6-5 8-11-9-12-5z"/>
      <path fill="#6ba9f8" d="M4 36Q19 9 44 26l6 7-12 12Q18 53 4 36"/>
      <path fill={cream} d="M5 37l27-1 11-4q-3 15-14 16Q11 49 5 37"/>
      <path fill={ink} d="M13 39l15-1 8-3-7 9-9-1zM34 26l2 6 1-4 3 2-1-3z"/>
      <path fill="white" d="m18 38 3 4 2-4 3 4 2-5z"/>
      <circle className="portrait-eyes" cx="23" cy="30" r="3" fill={ink}/>
    </>
  ),
  Tortue: (
    <>
      <path className="portrait-fins" fill="#337866" d="M18 20Q2 19 5 42l14-10 3 12-7 12q11 0 14-9h6q3 9 14 9l-7-12 3-12 14 10q3-23-13-22z"/>
      <ellipse cx="32" cy="35" rx="18" ry="21" fill="#174758" stroke={cream} strokeWidth="3"/>
      <path fill="#57d8ac" d="m32 26 10 7-4 11H26l-4-11zm0 26-6-5h12zm-12-7-2-8 5 7zm24 0 2-8-5 7z"/>
      <ellipse cx="32" cy="16" rx="12" ry="11" fill="#aaf48f"/>
      <g className="portrait-eyes" fill={ink}><circle cx="26" cy="16" r="2.4"/><circle cx="38" cy="16" r="2.4"/></g>
    </>
  ),
  Manta: (
    <>
      <path stroke={ink} strokeWidth="3" fill="none" d="M31 38q3 15 14 20"/>
      <path className="portrait-fins" fill={ink} d="M3 9q13 4 20 14l18 1Q49 12 61 9L55 33 32 49 9 33z"/>
      <path fill="#507abd" d="M7 16Q32 37 57 16L45 36H19z"/>
      <path fill={cream} d="M17 29l5-14 4 8h12l4-8 5 14-5 9-10 5-10-5z"/>
      {eyes}
      <path fill="#8bdafc" d="m11 26 5 3-2 3zm42 0-5 3 2 3z"/>
    </>
  ),
  Crabe: (
    <>
      <path stroke="#982f44" strokeWidth="4" fill="none" strokeLinecap="round" d="M9 49l5-7h36l5 7m-39 6 4-9h24l4 9"/>
      <path className="portrait-claws" fill="#ff753f" d="M20 39Q-3 32 7 10l5 10 7-8q6 8-2 15zM44 39q23-7 13-29l-5 10-7-8q-6 8 2 15z"/>
      <rect x="14" y="27" width="36" height="22" rx="11" fill={rose}/>
      <g fill={cream}><circle cx="25" cy="26" r="6"/><circle cx="39" cy="26" r="6"/></g>
      <g className="portrait-eyes" fill={ink}><circle cx="25" cy="26" r="3"/><circle cx="39" cy="26" r="3"/></g>
      <path stroke={ink} strokeWidth="3" fill="none" d="M26 37q6 7 12 0"/>
    </>
  ),
  Morse: (
    <>
      <path fill="#593848" d="M6 48Q9 8 32 8t26 40q-25 16-52 0"/>
      <path fill="#b46b52" d="M12 38Q14 10 32 10t20 28L32 51z"/>
      <g className="portrait-eyes" fill={ink}><circle cx="22" cy="26" r="3"/><circle cx="42" cy="26" r="3"/></g>
      <path fill={cream} d="M16 40h8v18q-8-4-8-18m32 0h-8v18q8-4 8-18"/>
      <path fill={gold} d="M32 32Q11 29 11 44q13 6 21-4 8 10 21 4 0-15-21-12"/>
      <path fill={ink} d="M25 31q7-4 14 0-7 12-14 0"/>
      <path stroke={cream} strokeWidth="2" d="m19 37-13 3m39-3 13 3M20 41 7 46m37-5 13 5"/>
    </>
  ),
};
