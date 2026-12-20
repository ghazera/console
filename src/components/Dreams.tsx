import type { CSSProperties } from "react";
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
const x = (i: number) => Math.abs(i * 517 + Math.sin(i * 37) * 137) % 1600;
const y = (i: number) => Math.abs(i * 311 + Math.cos(i * 25) * 122) % 900;
const phase = (i: number) =>
  ({
    "--phase": -i * 0.87 + "s",
    "--flow": 0.55 + (i % 11) * 0.08,
  }) as CSSProperties;
export function Dreams({ theme, id }: { theme: number; id: string }) {
  const ref = (key: string) => "url(#" + id + key + ")";
  return (
    <>
      <defs>
        <radialGradient id={id + "glow"}>
          <stop stopColor="#fffadf" />
          <stop offset=".18" stopColor="#ffde88" stopOpacity=".78" />
          <stop offset="1" stopColor="#f99561" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "heat"} x2="0" y2="1">
          <stop stopColor="#ff3923" stopOpacity=".06" />
          <stop offset=".57" stopColor="#ff6d13" />
          <stop offset="1" stopColor="#fffeb8" />
        </linearGradient>
        <linearGradient id={id + "fin"} x2="0" y2="1">
          <stop stopColor="#fff6c1" />
          <stop offset=".4" stopColor="#fd8767" />
          <stop offset="1" stopColor="#990260" />
        </linearGradient>
        <g id={id + "tree"}>
          <path d="M-5 0h10v-56L52-39 24-99l18 11-27-67 13 8L0-240l-28 93 13-8-27 67 18-11-28 60 47-17Z" />
        </g>
      </defs>
      {theme === 9 && (
        <>
          <g opacity=".8">
            {series(95).map((i) => (
              <circle
                key={i}
                cx={x(i)}
                cy={370 + y(i) * 0.54}
                r={8 + (i % 6) * 5}
                fill={["#58d8ff", "#fc8887", "#ffe99d"][i % 3]}
                opacity={0.12 + 0.05 * (i % 5)}
              />
            ))}
          </g>
          <path
            stroke="#091528"
            strokeWidth="26"
            d="M100 0V900M1440 0V900M0 810H1600"
          />
          {series(142).map((i) => (
            <g
              key={i}
              transform={
                "translate(" +
                x(i) +
                " " +
                y(i) +
                ") scale(" +
                (0.33 + (i % 7) * 0.16) +
                ")"
              }
            >
              <g className="droplet" style={phase(i)}>
                <path
                  d="M0-22Q-12 0-5 6Q0 11 6 6Q12 0 0-22"
                  fill="#326490"
                  fillOpacity=".45"
                  stroke="#bce9ff"
                  strokeOpacity=".5"
                />
                <path
                  d="M-4 3q4 5 8 0"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1.8"
                />
              </g>
            </g>
          ))}
        </>
      )}
      {theme === 10 && (
        <>
          <g className="scene-drift" fill="#b3ffff" opacity=".14">
            {series(15).map((i) => (
              <path key={i} d={"M" + x(i) + " -15l-290 850 365-850Z"} />
            ))}
          </g>
          {series(75).map((i) => (
            <circle
              className="bubble"
              style={phase(i)}
              key={i}
              cx={x(i)}
              cy={y(i)}
              r={2 + (i % 8)}
              fill="none"
              stroke="#b7faff"
              opacity=".52"
            />
          ))}
          {series(14).map((i) => (
            <g
              key={i}
              transform={
                "translate(" +
                x(i) +
                " " +
                (140 + y(i) * 0.6) +
                ") scale(" +
                (0.32 + (i % 6) * 0.14) +
                ")"
              }
            >
              <g className="koi" style={phase(i)}>
                <path
                  d="M-67 0Q-5-58 48-15L97-42Q75 0 97 41L48 14Q-5 48-67 0"
                  fill={ref("fin")}
                />
                <path
                  d="M-28-19Q-20 1-28 18M6-23Q19 0 6 21"
                  fill="none"
                  stroke="#fffece"
                  strokeWidth="10"
                />
                <circle cx="-45" cy="-4" r="4" fill="#192048" />
              </g>
            </g>
          ))}
          {series(54).map((i) => (
            <path
              fill={i % 2 ? "#052344" : "#0d4052"}
              key={i}
              d={
                "M" +
                x(i) +
                " 910q-60 -100 0 -" +
                (60 + y(i) * 0.24) +
                "q-15 110 27 245Z"
              }
            />
          ))}
        </>
      )}
      {theme === 11 && (
        <>
          <circle cx="800" cy="450" r="135" fill={ref("glow")} opacity=".45" />
          {series(140).map((i) => (
            <g key={i} transform={"rotate(" + i * 137.5 + " 800 450)"}>
              <path
                d={"M" + (829 + (i % 41) * 18) + " 450h" + (3 + (i % 15))}
                stroke={i % 2 ? "#9fc9ff" : "#ffe6fd"}
                strokeWidth={1 + (i % 3)}
                style={phase(i)}
                className="warp"
              />
            </g>
          ))}
          <g className="scene-drift">
            <circle cx="1440" cy="94" r="305" fill="#ffb5ad" />
            <circle cx="1453" cy="84" r="307" fill="#140f35" />
            <path
              d="M976 362 Q1310 312 1780 31"
              stroke="#ca9fff"
              strokeWidth="19"
              opacity=".66"
              fill="none"
            />
          </g>
        </>
      )}
      {theme === 12 && (
        <>
          <circle cx="980" cy="210" r="250" fill={ref("glow")} opacity=".44" />
          <circle cx="980" cy="210" r="85" fill="#fff5c3" />
          {["#397678", "#1d555e", "#0f3347", "#08152e"].map((fill, n) => (
            <g key={n} fill={fill}>
              {series(34).map((i) => (
                <use
                  key={i}
                  href={"#" + id + "tree"}
                  transform={
                    "translate(" +
                    (i * 54 - 50) +
                    " " +
                    (580 + 130 * n) +
                    ") scale(" +
                    (0.7 +
                      n * 0.2 +
                      Math.cos(i * 12 + n) * 0.23 +
                      Math.abs(i - 19) * 0.046) +
                    ")"
                  }
                />
              ))}
            </g>
          ))}
          <path d="M0 823Q710 748 1600 829V900H0Z" fill="#08152e" />
          {series(53).map((i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={478 + y(i) * 0.44}
              r={6 + (i % 15)}
              fill={ref("glow")}
              className="firefly"
              style={phase(i)}
            />
          ))}
        </>
      )}
      {theme === 13 && (
        <>
          <ellipse cx="800" cy="756" rx="651" ry="87" fill="#160b14" />
          {series(9).map((i) => (
            <path
              key={i}
              d={
                "M" +
                (524 + i * 70) +
                " 708q-130 -250 14 -" +
                (230 + (i % 4) * 101) +
                "q-20 135 57 235t-71 242"
              }
              fill={ref("heat")}
              className="flame"
              style={phase(i)}
            />
          ))}
          {series(5).map((i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (420 + i * 47) +
                " " +
                (700 + (i % 3) * 35) +
                ") rotate(" +
                (i % 2 ? 7 : -9) +
                ")"
              }
            >
              <rect
                y="-31"
                width="600"
                height="76"
                rx="32"
                fill="#3b1715"
                stroke="#dc4f17"
                strokeWidth="5"
              />
              <path
                d="M40 1l150-4 22 17 161-7 32-19 147 5"
                stroke="#ed8523"
                strokeWidth="6"
                fill="none"
              />
            </g>
          ))}
          {series(66).map((i) => (
            <circle
              key={i}
              cx={500 + x(i) * 0.39}
              cy={350 + y(i) * 0.4}
              r={(i % 5) + 1}
              className="ember"
              style={phase(i)}
              fill="#ffac32"
            />
          ))}
        </>
      )}
    </>
  );
}
