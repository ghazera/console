import { useId, type CSSProperties } from "react";
import type { ExtraPage } from "../ctx";

type Destination = Exclude<ExtraPage, "me">;

// Shadow, midtone, lit face and edge of the material.
const colors = {
  explore: ["#142750", "#2957d7", "#70beff", "#d4f7ff"],
  awards: ["#321827", "#bb5023", "#ffa62f", "#fff0a3"],
  collections: ["#101b43", "#3539b1", "#6298ff", "#a3faff"],
  apps: ["#2b103e", "#932f91", "#fc71af", "#ffd9ef"],
  activity: ["#072b32", "#027a87", "#28e1bb", "#bcffde"],
  inbox: ["#341423", "#a8334a", "#ff7167", "#ffe0a6"],
  style: ["#2a1549", "#6836bc", "#c18bff", "#ffe0fa"],
  storage: ["#102440", "#195eae", "#42b5ff", "#a1ffff"],
  system: ["#152436", "#496884", "#a4cade", "#f1fbff"],
  random: ["#271b43", "#883893", "#fa69bf", "#ffe7cd"],
  search: ["#0a2931", "#057986", "#3dded7", "#d0fff2"],
} satisfies Record<Destination, string[]>;

function contours(destination: Destination, i: number) {
  switch (destination) {
    case "explore":
      return `M200 86m-${22 + i * 16} 0a${22 + i * 16} ${22 + i * 16} 0 1 1 0 1`;
    case "awards":
      return `M300 75L${-260 + i * 30} ${i * 35 - 200}`;
    case "collections":
      return `M${18 * i - 40} 212L${180 + i * 17} -10H405`;
    case "apps":
      return `M-12 ${22 * i - 15}C155 ${i * 20 - 160} 250 ${270 - i * 12} 415 ${195 - i * 16}`;
    case "activity":
      return `M-10 ${90 + i * 4}Q60 ${-30 + i * 12} 120 ${90 - i * 3}T245 90T430 90`;
    case "inbox":
      return `M${230 - i * 18} 74a${61 + i * 18} ${61 + i * 18} 0 1 0 1 -1`;
    case "style":
      return `M${-80 + i * 24} 220Q${64 + i * 16} ${-55 + i * 23} 430 ${20 + i * 9}`;
    case "storage":
      return `M-10 ${i * 15 + 54}L290 ${i * 15 - 28} 422 ${i * 15 + 35}`;
    case "system":
      return `M-10 ${i * 14}h${38 + i * 12}l40 -40h${150 - i * 9}l125 125h128`;
    case "random":
      return `M${-56 + i * 19} 220V${158 - i * 13}L${187 + i * 20} -10`;
    case "search":
      return `M${279 + i * 21} 84a${24 + i * 21} ${24 + i * 21} 0 1 1 0 -1Z`;
  }
}

export function PortalArt({ destination }: { destination: Destination }) {
  const [base, shade, tone, light] = colors[destination];
  const id = useId();
  const face = "url(#" + id + "-face)",
    side = "url(#" + id + "-side)",
    rim = "url(#" + id + "-rim)";
  const star = <path d="M0-15 4-5 15-4 7 4 9 15 0 9-9 15-7 4-15-4-4-5Z" />;
  const sparkle = <path d="M0-10Q1-1 9 0 1 1 0 10-1 1-9 0-1-1 0-10Z" />;
  function object() {
    switch (destination) {
      case "explore":
        return (
          <g transform="rotate(-12 100 100)">
            <circle cx="100" cy="106" r="77" fill={side} />
            <circle
              cx="100"
              cy="100"
              r="74"
              fill={face}
              stroke={rim}
              strokeWidth="7"
            />
            <circle
              cx="100"
              cy="100"
              r="64"
              fill={base}
              fillOpacity=".52"
              stroke={shade}
              strokeWidth="3"
            />
            <circle
              cx="100"
              cy="100"
              r="55"
              fill="none"
              stroke={light}
              strokeWidth="8"
              strokeDasharray="2 12.4"
            />
            <g className="compass-needle">
              <path d="M56 144 81 81 144 56 119 119Z" fill={rim} />
              <path d="M56 144 119 119 81 81Z" fill={shade} />
              <path d="M56 144 100 100 119 119Z" fill={tone} />
              <path d="M81 81 144 56 100 100Z" fill="white" />
              <circle
                cx="100"
                cy="100"
                r="10"
                stroke={rim}
                strokeWidth="4"
                fill={base}
              />
            </g>
            <path
              d="M48 54Q89 12 141 44"
              fill="none"
              stroke="white"
              opacity=".8"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        );
      case "awards":
        return (
          <g transform="rotate(10 100 100)">
            <path
              d="M57 53H24Q26 110 86 110M143 53H176Q174 110 114 110"
              fill="none"
              stroke={rim}
              strokeWidth="10"
            />
            <path
              d="M89 108H111Q104 148 131 149L136 161H64L69 149Q96 148 89 108"
              fill={side}
            />
            <rect
              x="61"
              y="151"
              width="78"
              height="19"
              rx="6"
              fill={side}
              stroke={tone}
            />
            <rect x="80" y="155" width="40" height="10" rx="2" fill={rim} />
            <path
              d="M51 40H149Q145 123 100 126 55 123 51 40"
              fill={face}
              stroke={light}
            />
            <path
              d="M60 46Q64 103 91 118 75 96 76 46"
              fill="#fff"
              opacity=".34"
            />
            <ellipse
              cx="100"
              cy="40"
              rx="51"
              ry="9"
              stroke={rim}
              strokeWidth="6"
              fill={side}
            />
            <g className="portal-glint" fill={light}>
              <g transform="translate(103 84) scale(1.2)">{star}</g>
            </g>
            <g transform="translate(141 33)" fill="white">
              {sparkle}
            </g>
          </g>
        );
      case "collections":
        return (
          <g transform="rotate(-9 100 100)">
            <path
              d="M32 64Q32 54 42 54H76L91 66H158Q168 66 168 76V153H42Z"
              fill={side}
              stroke={tone}
            />
            <g className="portal-peek">
              {["#8981ff", "#61d8fc", "#efffff"].map((fill, i) => (
                <g
                  key={fill}
                  transform={"rotate(" + (i * 18 - 24) + " 104 135)"}
                >
                  <rect
                    x="68"
                    y={31 + i * 4}
                    width="80"
                    height="100"
                    rx="9"
                    fill={fill}
                    stroke={base}
                  />
                  <path
                    d="M77 62 91 49 103 61 118 48 137 67H77Z"
                    fill={shade}
                    opacity=".42"
                  />
                </g>
              ))}
            </g>
            <path
              d="M28 89Q26 80 37 80H82L94 90H166Q176 90 174 99L164 149Q163 157 152 157H50Q41 157 39 149Z"
              fill={face}
              stroke={light}
              strokeWidth="2"
            />
            <path
              d="M46 97H84M48 105H69"
              stroke="white"
              opacity=".76"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M42 150 144 92H168L159 151Z" fill="white" opacity=".12" />
          </g>
        );
      case "apps":
        return (
          <g transform="rotate(12 100 100)">
            {["#ff4e6f", "#894efa", "#20bdaf", "#f88435"].map((fill, i) => (
              <g
                key={fill}
                transform={
                  "translate(" +
                  ((i % 2) * 68 + 66) +
                  " " +
                  (Math.floor(i / 2) * 68 + 66) +
                  ")"
                }
              >
                <g
                  className="portal-tile"
                  style={{ animationDelay: -i * 0.55 + "s" }}
                >
                  <rect
                    x="-29"
                    y="-25"
                    width="58"
                    height="58"
                    rx="16"
                    fill={base}
                  />
                  <rect
                    x="-29"
                    y="-29"
                    width="58"
                    height="58"
                    rx="16"
                    fill={fill}
                    stroke="#ffffff99"
                  />
                  <path
                    d="M-28 0V-12Q-28-28-12-28H14Q24-28 27-16Z"
                    fill="white"
                    opacity=".21"
                  />
                  <g fill="white">
                    {
                      [
                        <path key="play" d="M-9-15 15 0-9 15Z" />,
                        <path
                          key="audio"
                          d="M-17 1h2m6-10V8m8-24V14M7-10V7m8-9v5"
                          stroke="white"
                          strokeWidth="4"
                          strokeLinecap="round"
                        />,
                        <path key="chat" d="M-15-11H15V8H-2L-10 15V8H-15Z" />,
                        star,
                      ][i]
                    }
                  </g>
                </g>
              </g>
            ))}
          </g>
        );
      case "activity":
        return (
          <>
            {[42, 75, 60, 106, 88, 123].map((h, i) => (
              <g key={h} transform={"translate(" + (28 + i * 25) + " 160)"}>
                <g
                  className="portal-bar"
                  style={{ animationDelay: -0.38 * i + "s" }}
                >
                  <rect
                    y={-h}
                    width="17"
                    height={h}
                    rx="8"
                    fill={face}
                    opacity={0.45 + i * 0.08}
                  />
                  <rect y={-h} width="17" height="17" rx="8" fill={light} />
                </g>
              </g>
            ))}
            <path
              d="M22 130H48L73 85 98 118 128 65 144 86 175 40"
              stroke={base}
              strokeWidth="11"
              fill="none"
              strokeLinejoin="round"
              opacity=".6"
            />
            <path
              className="portal-signal"
              d="M22 130H48L73 85 98 118 128 65 144 86 175 40"
              stroke="white"
              strokeWidth="4"
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx="175" cy="40" r="7" fill="#fff" />
          </>
        );
      case "inbox":
        return (
          <g className="portal-chime">
            <g transform="rotate(14 100 100)">
              <circle cx="100" cy="43" r="12" fill={rim} />
              <circle
                cx="100"
                cy="145"
                r="19"
                fill={side}
                stroke={light}
                strokeWidth="2"
              />
              <path
                d="M34 134C34 121 51 122 51 88A49 49 0 0 1 149 88C149 122 166 121 166 134Q166 148 100 148T34 134"
                fill={face}
                stroke={light}
                strokeWidth="2"
              />
              <path
                d="M64 98Q64 60 94 52Q76 63 77 94L72 111H58Z"
                fill="#fff6"
              />
              <ellipse
                cx="100"
                cy="136"
                rx="63"
                ry="10"
                fill={side}
                stroke={rim}
                strokeWidth="4"
              />
            </g>
            <circle
              cx="144"
              cy="58"
              r="21"
              fill={light}
              stroke={shade}
              strokeWidth="5"
            />
            <circle cx="139" cy="51" r="6" fill="white" />
          </g>
        );
      case "style":
        return (
          <g transform="translate(66 146)">
            {["#ff7765", "#ffbd50", "#4ae4c8", "#6294ff", "#b986ff"].map(
              (fill, i) => (
                <g key={fill} transform={"rotate(" + (76 - i * 24) + ")"}>
                  <g
                    className="portal-fan"
                    style={{ "--spread": (2 - i) * 6 + "deg" } as CSSProperties}
                  >
                    <rect
                      x="-20"
                      y="-111"
                      width="40"
                      height="131"
                      rx="8"
                      fill={fill}
                      stroke="#ffeaff"
                      strokeWidth="1.5"
                    />
                    <path d="M-19-78H19V-48H-19Z" fill="#fff4" />
                    <path d="M-19-46H19V-16H-19Z" fill="#fff9" />
                    <path
                      d="M-19-14H19V11Q19 19 11 19H-11Q-19 19-19 11Z"
                      fill="#fff"
                    />
                  </g>
                </g>
              ),
            )}
            <circle r="8" fill={side} />
            <circle r="4" fill={light} />
          </g>
        );
      case "storage":
        return (
          <g transform="rotate(9 100 100)">
            {[125, 89, 53].map((y, i) => (
              <g key={y} transform={"translate(100 " + y + ")"}>
                <g
                  className="portal-disk"
                  style={{ animationDelay: i * -0.58 + "s" }}
                >
                  <path
                    d="M-64 0V22C-64 55 64 55 64 22V0Z"
                    fill={side}
                    stroke={tone}
                  />
                  <ellipse
                    rx="64"
                    ry="23"
                    fill={face}
                    stroke={light}
                    strokeWidth="2"
                  />
                  <ellipse
                    rx="26"
                    ry="9"
                    fill={side}
                    stroke={rim}
                    strokeWidth="2"
                  />
                  <circle cx="39" cy="29" r="4" fill="#c6ffeb" />
                  <path
                    d="M-47 24Q-30 32-11 32"
                    stroke={tone}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            ))}
          </g>
        );
      case "system":
        return (
          <>
            {[1, 0.64].map((s, i) => (
              <g
                key={s}
                transform={
                  "translate(" +
                  (i ? "145 134" : "79 74") +
                  ") scale(" +
                  s +
                  ")"
                }
              >
                <g
                  className="portal-gear"
                  style={{ animationDirection: i ? "reverse" : "normal" }}
                >
                  <path
                    d={
                      Array.from({ length: 40 }, (_, j) => {
                        const a = (j * Math.PI) / 20,
                          r = j % 4 < 2 ? 61 : 49;
                        return (
                          (j ? "L" : "M") +
                          Math.cos(a) * r +
                          " " +
                          Math.sin(a) * r
                        );
                      }).join("") + "Z"
                    }
                    fill={face}
                    stroke={light}
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <circle r="32" fill={side} stroke={light} strokeWidth="3" />
                  <circle r="21" fill={base} stroke={tone} strokeWidth="3" />
                  <path
                    d="M-24-26A36 36 0 0 1 20-30"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                  />
                </g>
              </g>
            ))}
          </>
        );
      case "random":
        return (
          <g transform="rotate(-12 100 100)">
            <path
              d="M100 23 169 59 100 98 31 59Z"
              fill={rim}
              stroke={light}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path
              d="M31 59 100 98V177L31 137Z"
              fill={face}
              stroke={light}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M169 59 100 98V177L169 137Z"
              fill={side}
              stroke={light}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <ellipse cx="100" cy="59" rx="15" ry="8" fill={shade} />
            {[
              [-20, 0],
              [0, 0],
              [20, 0],
            ].map(([x]) => (
              <ellipse
                key={x}
                cx={66 + x}
                cy={118 + x * 1.3}
                rx="7"
                ry="9"
                fill={base}
              />
            ))}
            <g transform="matrix(.95 -.5 0 1 134 117)" fill={light}>
              <circle cx="-16" cy="-16" r="7" />
              <circle cx="16" cy="-16" r="7" />
              <circle cx="-16" cy="16" r="7" />
              <circle cx="16" cy="16" r="7" />
            </g>
          </g>
        );
      case "search":
        return (
          <g className="portal-lens">
            <path
              d="M118 116 163 161"
              stroke={light}
              strokeWidth="24"
              strokeLinecap="round"
            />
            <path
              d="M118 116 163 161"
              stroke={side}
              strokeWidth="20"
              strokeLinecap="round"
            />
            <circle
              cx="85"
              cy="83"
              r="57"
              fill={side}
              stroke={face}
              strokeWidth="13"
            />
            <circle
              cx="85"
              cy="80"
              r="57"
              fill="none"
              stroke={light}
              strokeWidth="3"
            />
            <circle cx="85" cy="83" r="47" fill={tone} opacity=".36" />
            <path
              d="M46 75Q52 47 79 44"
              fill="none"
              stroke="white"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <g transform="translate(93 89) scale(1.6)" fill={light}>
              {sparkle}
            </g>
          </g>
        );
    }
  }
  return (
    <span
      aria-hidden="true"
      className="portal-art"
      data-scene={destination}
      style={
        {
          "--base": base,
          "--shade": shade,
          "--tone": tone,
          "--light": light,
        } as CSSProperties
      }
    >
      <svg
        className="portal-contours"
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={contours(destination, i)}
            stroke="currentColor"
            fill="none"
            opacity={0.06 + i * 0.013}
          />
        ))}
      </svg>
      <svg className="portal-object" viewBox="0 0 200 200">
        <defs>
          <linearGradient id={id + "-face"} x2=".8" y2="1">
            <stop stopColor={light} />
            <stop offset=".43" stopColor={tone} />
            <stop offset="1" stopColor={shade} />
          </linearGradient>
          <linearGradient id={id + "-side"} x2="1" y2=".15">
            <stop stopColor={base} />
            <stop offset=".45" stopColor={shade} />
            <stop offset=".84" stopColor={tone} />
            <stop offset="1" stopColor={shade} />
          </linearGradient>
          <linearGradient id={id + "-rim"} x2=".94" y2=".3">
            <stop stopColor="#fff" />
            <stop offset=".28" stopColor={light} />
            <stop offset=".68" stopColor={tone} />
            <stop offset="1" stopColor={light} />
          </linearGradient>
        </defs>
        <g className="portal-float">{object()}</g>
        <g className="portal-shimmer" fill={light}>
          <g transform="translate(25 50)">{sparkle}</g>
          <g transform="translate(161 20) scale(.66)">{sparkle}</g>
          <g transform="translate(173 134) scale(.5)">{sparkle}</g>
        </g>
      </svg>
    </span>
  );
}
