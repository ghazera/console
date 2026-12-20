import type { ReactNode } from "react";

const ink = "#32213b",
  cream = "#fff3d8",
  rose = "#ff9292";

function face(y = 32, gap = 10) {
  return (
    <g transform={"translate(32 " + y + ")"}>
      <g fill={rose} opacity=".86">
        <ellipse cx={-gap - 4} cy="5" rx="4" ry="2.3" />
        <ellipse cx={gap + 4} cy="5" rx="4" ry="2.3" />
      </g>
      <g className="portrait-eyes">
        {[-gap, gap].map((x) => (
          <g key={x}>
            <ellipse cx={x} rx="3" ry="3.7" fill={ink} />
            <circle cx={x - 1} cy="-1.4" r="1.15" fill="white" />
          </g>
        ))}
      </g>
    </g>
  );
}
const smile = (
  <path
    d="M28 37q2 4 4 0 2 4 4 0"
    fill="none"
    stroke={ink}
    strokeWidth="1.7"
    strokeLinecap="round"
  />
);
const star = (
  <path
    className="portrait-light"
    fill="#ffe687"
    d="m47 5 2.4 5.2 5.6.7-4 4 .9 5.7-4.9-2.7-5 2.7 1-5.7-4.1-4 5.6-.7z"
  />
);

export const doudous: Record<string, ReactNode> = {
  Shiba: (
    <>
      <path fill="#f35a5d" d="m14 43 34-1 6 13-12-3-10 8-17-10z" />
      <path fill="#ad3948" d="m32 56 10-10 9 2z" />
      <g className="doudou-ears">
        <path fill="#f38a3e" d="M10 30Q7-6 25 17h14Q57-6 54 30Z" />
        <path fill="#9c4644" d="m14 24 1-11 7 6zm36 0-1-11-7 6z" />
      </g>
      <path fill="#ffa64c" d="M8 32C12 6 52 6 56 32Q61 51 32 51T8 32" />
      <path
        fill={cream}
        d="M8 35q8 6 16 1 8-7 16 0 8 5 16-1 2 16-24 16T8 35M17 25q3-7 8-1zM47 25q-3-7-8-1z"
      />
      {face(31)}
      <path fill={ink} d="M28 34q4-2 8 0-4 8-8 0" />
      <path fill="#f57b87" d="M29 40h6q0 10-6 3z" />
      <path
        d="M26 39q4 3 6-1 2 4 6 1"
        stroke={ink}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  Capybara: (
    <>
      <g fill="#83453a">
        <circle cx="16" cy="21" r="6" />
        <circle cx="48" cy="21" r="6" />
      </g>
      <path fill="#d78a56" d="M9 39Q8 15 32 15t23 24q0 16-23 16T9 39" />
      <ellipse cx="32" cy="42" rx="12" ry="10" fill="#a45b40" />
      {face(33, 13)}
      <path
        d="m28 38 1 1m7-1-1 1m-3 3v3m-4 1q2 1 4-1 2 2 4 1"
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g className="doudou-bob">
        <ellipse cx="32" cy="14" rx="9" ry="7" fill="#ff951f" />
        <path fill="#96e685" d="M32 9q0-7 10-6-4 8-10 6" />
        <ellipse fill="#ffdb78" cx="28" cy="12" rx="2.5" ry="1.6" />
      </g>
    </>
  ),
  Koala: (
    <>
      <g className="doudou-ears">
        {[14, 50].map((x) => (
          <g key={x}>
            <circle cx={x} cy="22" r="12" fill="#cfdce8" />
            <circle cx={x} cy="22" r="8" fill="#edabbf" />
          </g>
        ))}
      </g>
      <path fill="#a2b8d5" d="M11 37q1-23 21-23t21 23Q53 53 32 53T11 37" />
      <ellipse cx="32" cy="43" rx="11" ry="9" fill="#f4f4ff" />
      {face(32, 11)}
      <path d="M26 37q1-9 6-9t6 9c0 6-12 6-12 0" fill={ink} />
      <ellipse cx="30" cy="32" rx="1.2" ry="2" fill="#8d7f99" />
      <path d="M29 44q3 3 6 0" stroke={ink} strokeWidth="1.5" fill="none" />
      <g className="doudou-wave">
        <path fill="#36bf91" d="M41 54q-2-12 15-13-1 12-15 13" />
        <path fill="#9cee99" d="M42 54q-12-3-5-14 8 6 5 14" />
        <circle cx="42" cy="54" r="5" fill="#d9e7f7" />
      </g>
    </>
  ),
  Poussin: (
    <>
      <path
        className="doudou-ears"
        fill="#ffb238"
        d="M30 19Q15 1 32 10q8-11 5 5z"
      />
      <path fill="#ffdb55" d="M10 36q0-23 22-23t22 23q0 17-22 17T10 36" />
      <g className="doudou-wave">
        <ellipse
          fill="#ffbe30"
          cx="11"
          cy="36"
          rx="6"
          ry="10"
          transform="rotate(-25 11 36)"
        />
      </g>
      <ellipse
        fill="#ffbe30"
        cx="51"
        cy="41"
        rx="6"
        ry="9"
        transform="rotate(32 51 41)"
      />
      {face(30)}
      <path fill="#ef702a" d="M25 35q7-8 14 0-7 10-14 0" />
      <path fill="#ffa530" d="M25 35q7-8 14 0z" />
      <path fill="#fffbed" d="m9 40 9 5 6-5 9 7 8-7 6 5 8-5q-3 19-23 19T9 40" />
      <path fill="#fadccc" d="m21 46 7 5-3 6z" />
    </>
  ),
  Hamster: (
    <>
      <g className="doudou-ears">
        {[16, 48].map((x) => (
          <g key={x}>
            <circle cx={x} cy="18" r="9" fill="#ed9047" />
            <circle cx={x} cy="18" r="5" fill="#fcb4a1" />
          </g>
        ))}
      </g>
      <path fill={cream} d="M7 38Q7 14 32 14t25 24q0 15-25 15T7 38" />
      <path
        fill="#f8a957"
        d="M7 36Q8 14 29 14q-1 16-10 18zm50 0Q56 14 35 14q1 16 10 18z"
      />
      {face()}
      {smile}
      <g className="doudou-bob">
        <path d="M32 40C17 55 27 59 32 59s15-4 0-19" fill="#735362" />
        <path d="M32 45q-4 10-1 14h2q3-4-1-14" fill="#ecdbc1" />
        {[23, 41].map((x) => (
          <circle key={x} cx={x} cy="49" r="5" fill="#ffc2a3" />
        ))}
      </g>
    </>
  ),
  "Chaton lunaire": (
    <>
      <path
        className="doudou-ears"
        fill="#b5acff"
        d="M12 30Q9 0 24 19h16Q55 0 52 30Z"
      />
      <ellipse cx="32" cy="33" rx="21" ry="17" fill="#d2caff" />
      <path fill="#8878d4" d="m27 17 2 6 3-7 3 7 2-6z" />
      {face(31)}
      {smile}
      <path d="m29 34h6l-3 3z" fill="#cc668f" />
      <path
        d="M8 36h7m-6 6 6-3m41-3h-7m6 6-6-3"
        stroke={cream}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path fill="#ffce64" d="M6 22q10 40 51 18Q46 66 21 54 3 44 6 22" />
      <path fill="#fff09e" d="M6 22q10 40 51 18Q36 61 15 44 8 38 6 22" />
      <g className="doudou-bob">{star}</g>
      <g fill="#edeaff">
        <circle cx="23" cy="46" r="5" />
        <circle cx="41" cy="46" r="5" />
      </g>
    </>
  ),
  "Bébé phoque": (
    <>
      <path fill="#e1faff" d="M7 37Q8 12 32 12t25 25q0 16-25 16T7 37" />
      <path fill="#fff" d="M12 31Q15 13 32 13t20 18Q32 21 12 31" />
      {face(31, 12)}
      <path fill={ink} d="M28 33q4-3 8 0-4 7-8 0" />
      {smile}
      <path
        stroke="#738bb9"
        strokeWidth="1.5"
        strokeLinecap="round"
        d="m13 40 9-2m-5 6 6-4m28 0-9-2m5 6-6-4"
      />
      <path fill="#67abc8" d="M10 44q6 4 16 5-12 17-16-5" />
      <g className="doudou-wave">
        <path fill="#b2ecff" d="M43 49q14-21 17-10 2 10-14 16Z" />
        <path fill="#ffadbf" d="M53 41q-3-4-4 0l4 5 4-5q0-4-4 0" />
      </g>
      <g className="portrait-light" fill="#fff297">
        <path d="m17 6 2 6 5 2-5 2-2 6-2-6-5-2 5-2z" />
      </g>
    </>
  ),
  Bourdon: (
    <>
      <g className="portrait-wings" fill="#caf7ff">
        <ellipse cx="15" cy="27" rx="9" ry="15" transform="rotate(-36 15 27)" />
        <ellipse cx="49" cy="27" rx="9" ry="15" transform="rotate(36 49 27)" />
      </g>
      <path
        d="M29 22q0-9-9-13m15 13q0-9 9-13"
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
      />
      <g fill={ink}>
        <circle cx="20" cy="9" r="3.5" />
        <circle cx="44" cy="9" r="3.5" />
      </g>
      <ellipse cx="32" cy="38" rx="21" ry="21" fill="#513647" />
      <ellipse cx="32" cy="33" rx="20" ry="16" fill="#ffda57" />
      <path fill="#ffc132" d="M15 50q17 7 34 0-17 14-34 0" />
      {face()}
      <path fill={ink} d="M28 36q4 2 8 0 0 11-8 0" />
      <g className="doudou-bob">
        <path
          fill="#fff"
          d="M44 21c-11-3-3-10 1-4-2-10 10-5 4 1 11-2 5 10 0 4 2 10-10 5-5-1"
        />
        <circle cx="46" cy="20" r="3" fill="#fc916a" />
      </g>
    </>
  ),
};
