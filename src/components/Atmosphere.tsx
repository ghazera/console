import { useId } from "react";

/** Original, layered scenery used when a game's landscape cannot be loaded. */
export function Atmosphere({ title }: { title: string }) {
  const id = useId().replace(/:/g, "");
  const racing = /forza|kart|racing/i.test(title);
  return (
    <div className={`atmosphere ${racing ? "racing" : ""}`} aria-hidden="true">
      <svg
        className="scene-distance"
        viewBox="0 0 1600 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`${id}sky`} x2="0" y2="1">
            <stop stopColor={racing ? "#142831" : "#102b38"} />
            <stop offset=".65" stopColor={racing ? "#8c655b" : "#377d87"} />
            <stop offset="1" stopColor="#172f39" />
          </linearGradient>
          <linearGradient id={`${id}rock`} x2=".3" y2="1">
            <stop stopColor="#244650" />
            <stop offset="1" stopColor="#07141e" />
          </linearGradient>
          <radialGradient id={`${id}light`}>
            <stop stopColor="#d1f9ef" stopOpacity=".5" />
            <stop offset="1" stopColor="#8de1e2" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path fill={`url(#${id}sky)`} d="M0 0h1600v800H0z" />
        <ellipse
          cx="1120"
          cy="320"
          rx="540"
          ry="400"
          fill={`url(#${id}light)`}
        />
        {!racing && (
          <g fill="none" stroke="#bcdfdc" transform="rotate(-28 1120 270)">
            <ellipse
              cx="1120"
              cy="270"
              rx="238"
              ry="470"
              strokeWidth="20"
              opacity=".1"
            />
            <ellipse
              cx="1120"
              cy="270"
              rx="222"
              ry="470"
              strokeWidth="2"
              opacity=".6"
            />
          </g>
        )}
        {racing && (
          <circle cx="1170" cy="250" r="82" fill="#ffd8a3" opacity=".6" />
        )}
        <path
          d="M0 520 180 375 265 434 430 260 580 405 740 326 900 425 1040 290 1160 364 1350 210 1600 420V800H0Z"
          fill="#365d67"
        />
        <path
          d="m720 530 110-172 50 62 130-149 95 179 135-61 100 99 160-158 100 180v290H0V580l235-135 155 82 165-145Z"
          fill={`url(#${id}rock)`}
        />
        <path
          d="m1010 271-36 168 52-35 79 46Zm340 59-43 155 63-40 80 65Z"
          fill="#a7d8d1"
          opacity=".14"
        />
        <path d="M0 655q430-140 800-30t800-50v225H0Z" fill="#0d2934" />
        {racing ? (
          <>
            <path
              d="M970 545q-90 80 80 120t-100 135H500q540-140 400-160t70-95"
              fill="#0a131a"
            />
            <path
              d="M970 545q-90 80 80 120t-100 135"
              fill="none"
              stroke="#ffc377"
              strokeWidth="3"
              opacity=".8"
            />
          </>
        ) : (
          <path
            d="M880 475 790 625 905 607 800 800H1050L990 680 1050 610Z"
            fill="#68b9bf"
            opacity=".12"
          />
        )}
      </svg>
      <div className="scene-haze" />
      <svg
        className="scene-foreground"
        viewBox="0 0 1600 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M1130 800 1270 662 1240 620 1350 540 1445 550 1480 430 1600 380V800Z"
          fill="#051015"
        />
        <path d="m1340 555 80-34 37 26-12 3Z" fill="#69aaa6" opacity=".45" />
        <path d="M0 800V650l80 21 125-20 126 80 160 69Z" fill="#060e13" />
      </svg>
      <div className="scene-grain" />
    </div>
  );
}
