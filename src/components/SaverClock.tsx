import { memo } from "react";
import type { Preferences } from "../preferences";

type Style = Preferences["saverClockStyle"];
const digits = [
  [14,17,17,17,17,17,14], [4,12,4,4,4,4,14], [14,17,1,2,4,8,31],
  [30,1,1,14,1,1,30], [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
  [14,16,16,30,17,17,14], [31,1,2,4,8,8,8], [14,17,17,14,17,17,14],
  [14,17,17,15,1,1,14], [0,0,4,0,4,0,0],
];

export const SaverClock = memo(function SaverClock({ style, hours = 21, minutes = 8 }: {
  style: Style; hours?: number; minutes?: number;
}) {
  const title = String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0");
  return <time className={"night-clock clock-" + style} dateTime={title} aria-label={title}>
    {style === "digital" ? title : style === "dial" ?
      <svg viewBox="-54 -54 108 108" aria-hidden="true" fill="none" stroke="currentColor">
        <circle r="51" fill="#04122c4d" strokeOpacity=".4"/>
        {Array.from({length:60}, (_,i) =>
          <path key={i} transform={"rotate(" + i * 6 + ")"}
            d={i%5 ? "M0 -47v2" : "M0 -47v7"} strokeWidth={i%5 ? .55 : 1.8}
            opacity={i%5 ? .5 : 1}/>)}
        <g strokeLinecap="round">
          <path d="M0 4V-25" strokeWidth="4" transform={"rotate(" + (hours%12*30 + minutes/2) + ")"}/>
          <path d="M0 7V-37" strokeWidth="2.4" transform={"rotate(" + minutes*6 + ")"}/>
        </g>
        <circle r="3" fill="#b9ffcf"/>
      </svg> :
      <svg viewBox="0 0 135 35" aria-hidden="true" fill="currentColor">
        {Array.from(title, (symbol, i) => <g key={i} transform={"translate(" + [0,30,55,80,110][i] + " 0)"}>
          {digits[symbol === ":" ? 10 : Number(symbol)].map((bits, y) =>
            Array.from({length:5}, (_, x) => bits & (16 >> x) ?
              <circle key={x} cx={2.5+x*5} cy={2.5+y*5} r="2"/> : null))}
        </g>)}
      </svg>}
  </time>;
});
