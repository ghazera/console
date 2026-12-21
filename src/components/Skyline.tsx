import { useId, type CSSProperties } from "react";

import { skies } from "../skies";

export function Skyline({ index }: { index: number }) {
  const id = useId();
  const [, night, sky, horizon, rock] = skies[index] ?? skies[7];
  const grad = (name: string) => "url(#" + id + name + ")";
  const pine = (
    <path d="M0-38-6-21-3-22-10-12-5-14-13-3-2-5-2 2H2V-5L13-3 6-14 10-12 3-22 6-21Z" />
  );
  const spire = (
    <g>
      <path d="M-5 0V-26L-8-28-4-31-2-50 0-67 3-33 8-29 5-27V0Z" />
      <path d="M-4-25V-13M0-25V-18" stroke={horizon} strokeWidth="1.5" />
    </g>
  );
  return (
    <span
      aria-hidden="true"
      className="skyline"
      style={
        {
          "--night": night,
          "--sky": sky,
          "--horizon": horizon,
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 900 260" preserveAspectRatio="xMaxYMid meet">
        <defs>
          <linearGradient id={id + "air"} x2="0" y2="1">
            <stop stopColor={night} />
            <stop offset=".42" stopColor={sky} />
            <stop offset=".75" stopColor={horizon} />
            <stop offset="1" stopColor={rock} />
          </linearGradient>
          <radialGradient id={id + "glow"}>
            <stop stopColor="#fffadf" />
            <stop offset=".5" stopColor={horizon} stopOpacity=".72" />
            <stop offset="1" stopColor={horizon} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + "sun"} x2="0" y2="1">
            <stop stopColor="#fffde7" />
            <stop offset="1" stopColor={horizon} />
          </linearGradient>
          <linearGradient id={id + "crag"} x2=".15" y2="1">
            <stop stopColor={rock} />
            <stop offset="1" stopColor={night} />
          </linearGradient>
        </defs>
        <rect width="900" height="260" fill={grad("air")} />
        <circle cx="595" cy="104" r="209" fill={grad("glow")} />
        <g fill="none" stroke="#fff9df">
          <circle cx="595" cy="104" r="83" opacity=".36" />
          <circle
            cx="595"
            cy="104"
            r="88"
            opacity=".27"
            strokeDasharray="1 5"
          />
          <path d="M200 45Q630 185 870-30" opacity=".32" />
        </g>
        <circle cx="595" cy="104" r="74" fill={grad("sun")} />
        <circle cx="343" cy="43" r="9" fill="#fff6de" opacity=".61" />
        <g className="sky-stars" fill="#fff">
          {Array.from({ length: 96 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 387.7) % 900}
              cy={(i * i * 3.67) % 108}
              r={i % 9 === 1 ? 1.32 : 0.55}
              opacity={0.38 + (i % 6) * 0.09}
            />
          ))}
          <path d="M429 25l1 5 5 1-5 1-1 5-1-5-5-1 5-1zm304 12 1 4 4 1-4 1-1 4-1-4-4-1 4-1z" />
        </g>
        <g className="sky-streak" fill="white">
          <path d="m435 63 118-54-114 55zM785 53l67-32-65 33z" />
          <circle cx="437" cy="63" r="1.7" />
        </g>
        <g className="sky-cloud" fill="#fff2de">
          <path
            d="M171 94l83-6q10-9 31-5 18-21 45-5 18-5 22 5l99 4-139 3zM733 73l40-6q9-8 26-6 28-25 51-6l116 3v18z"
            opacity=".44"
          />
          <path
            d="M450 107l36-5q8-11 24-7 11-21 42 2l66 4zm169-30 20-3q17-13 30-3l47 2zm-286 44 14-4q18-20 47-5l56 5zm314-16 38-5q19-19 31-8 6-6 20 1l94 7z"
            opacity=".71"
          />
        </g>
        <path
          fill={rock}
          opacity=".42"
          d="M0 113 310 72 337 103 362 92 390 99 443 148 516 112 535 128 561 123 600 149 652 122 680 126 708 112 727 120 775 90 826 121 901 90V260H0Z"
        />
        <path
          fill={horizon}
          opacity=".68"
          d="M0 155Q230 134 452 150T936 121V223H0Z"
        />
        <path
          fill={rock}
          opacity=".68"
          d="M0 174 260 121 304 140 332 138 390 158 432 154 456 170 480 165 508 172 584 162 613 167 682 144 756 155 858 101 900 113V260H0Z"
        />
        <path
          fill={sky}
          opacity=".76"
          d="M0 184Q380 212 528 179T900 166V260H0Z"
        />
        <g className="sky-island">
          <path
            fill={grad("crag")}
            d="M349 125 384 122 397 112 446 116 466 125 500 122 485 136 470 139 464 148 453 144 429 168 421 154 411 158 394 140 376 139Z"
          />
          <path
            fill={horizon}
            opacity=".73"
            d="m500 122-19 9-16 3-10 9 2-12zm-61 19-9 21 3-14z"
          />
          <g fill={rock}>
            <path d="M374 125 410 108 416 89H432L437 108 480 126Z" />
            {[
              [394, 121, 0.49],
              [405, 115, 0.72],
              [416, 114, 0.92],
              [425, 111, 1.3],
              [436, 115, 0.72],
              [444, 119, 0.9],
              [456, 122, 0.45],
            ].map(([x, y, s]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                {spire}
              </g>
            ))}
            <path d="m425 32 19 3-19 4z" fill="#ff766b" />
          </g>
          <path
            d="M391 135v42l3-40M395 136l2 31 2-27m65-6-1 38 4-38"
            fill="#d0fcff"
            opacity=".66"
          />
        </g>
        <g fill={night} opacity=".79">
          <path d="M0 123 152 119 215 160 254 166 293 192 329 184 381 201 429 211 437 240 0 252ZM900 94 841 125 804 142 795 155 722 170 687 201 675 221 900 220Z" />
          {Array.from({ length: 36 }, (_, i) => {
            const x = 704 + i * 6;
            return (
              <g
                key={i}
                transform={`translate(${x} ${190 - i * 2.35}) scale(${0.35 + ((i * 11) % 9) / 12})`}
              >
                {pine}
              </g>
            );
          })}
        </g>
        <path
          fill={night}
          opacity=".82"
          d="M0 220Q297 192 419 221T760 193L900 184V260H0Z"
        />
        <g
          className="sky-birds"
          stroke={night}
          fill="none"
          strokeWidth="1.65"
          strokeLinecap="round"
        >
          <path d="M490 97q5-2 8 2 1-5 6-5m-22-13q5 0 7 3 2-5 7-5m26 40q3-1 5 2 2-4 6-4m169-57q5-1 7 2 2-4 6-4" />
        </g>
        <g fill="#071325">
          <path d="M0 248 264 205 314 221 351 222 408 246 470 251 534 225 579 229 613 212 605 191 573 183 566 173 622 166 647 172 682 191 728 200 744 211 822 177 900 155V261H0Z" />
          <path d="m565 173 57-7 25 6 35 19-53-16-33 4z" fill={rock} />
          <path d="M565 173 622 166 579 174Z" fill={horizon} />
          <path d="M607 170 610 149 606 142 610 129 618 128 620 138 618 147 623 170H618L614 152 611 170Z" />
          <circle cx="614" cy="124" r="5.6" />
          <path d="M610 128 620 130 631 153 614 148Z" />
          <path d="m603 160 11-28" stroke="#fff4dd" strokeWidth="1.2" />
          <path
            className="sky-scarf"
            fill="#ff5348"
            d="M609 128Q616 132 627 126T646 123L663 114Q654 129 641 128T620 134L610 131Z"
          />
          {Array.from({ length: 19 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${749 + i * 9} ${215 - i * 2.6}) scale(${0.4 + i * 0.1 + ((i * 7) % 5) / 3})`}
            >
              {pine}
            </g>
          ))}
        </g>
        <path
          d="M705 213l15-2-6 3zm39-10 16-9-9 9zm-76-26 8 2-3-5zm-124 0-12-10 14 2z"
          fill={horizon}
        />
      </svg>
    </span>
  );
}
