import {Dreams} from "./Dreams";
import { memo, useId } from "react";
import { Snowfield, Observatory, Beacon, Dunes, Sanctuary, DeepSea } from "./SaverLandscapes";

// The gallery and full-screen view share the same vector scenes and timing.
const stars = Array.from({length: 170}, (_,i) => ({
  x: (i * 181 + 70 * Math.sin(i * 5)) % 1600,
  y: (i * 433 + 29 * Math.sin(i)) % 890,
  r: i % 13 === 1 ? 2.4 : 1 + .6 * Math.sin(i),
}));
const peaks = [
  "M0 451 90 345 177 405 300 335 405 448 586 320 696 412 768 385 816 425 943 328 1000 391 1085 367 1226 474 1445 308 1600 442V620H0Z",
  "M0 294 152 355 350 501 427 478 491 495 707 403 881 499 1051 529 1131 490 1176 503 1374 383 1465 331 1600 412V620H0Z",
  "M0 355 268 480 307 473 491 557 677 580 790 603 992 616 1200 583 1260 560 1375 549 1600 393V620H0Z",
];
function Landscape({id}: {id:string}) {
  return <>
    <defs>
      <linearGradient id={id+"lake"} x2="0" y2="1">
        <stop stopColor="#f59782"/><stop offset=".35" stopColor="#784d88"/><stop offset="1" stopColor="#172547"/>
      </linearGradient>
      <path id={id+"pine"} d="M0 0-6 18-3 17-11 30-7 29-16 46-3 42-2 51H2L3 42 16 46 7 29 11 30 3 17 6 18Z"/>
    </defs>
    <g className="scene-drift">
      <circle cx="1100" cy="370" r="115" fill="#ffe2af"/>
      <circle cx="1100" cy="370" r="137" fill="none" stroke="#ffe2af" strokeOpacity=".44"/>
    </g>
    <path d="M0 619h1600v281H0z" fill={`url(#${id}lake)`}/>
    {peaks.map((d,i)=><path key={i} d={d} fill={["#875578","#503963","#1c203f"][i]}/>)}
    <path d="M946 327l-66 53 53-25 16 22-4-29 31 16zm-361-7-60 40 56-17 16 24 11-11 31 10z" fill="#ffc5a4" opacity=".8"/>
    <g className="scene-glimmer" strokeLinecap="round" stroke="#ffc491">
      {Array.from({length:39},(_,i)=><path key={i} opacity={.88-i/51} strokeWidth={2+i/24}
        d={`M${1080+Math.sin(i*17)*(i*3+12)} ${625+i*5.7}h${22+50*Math.abs(Math.cos(i))}`}/>)}
    </g>
    <path d="M0 644q395 95 836 104L0 808zM1600 604l-425 87 425 41z" fill="#202444" opacity=".7"/>
    <g fill="#0b162c">
      <path d="M0 681Q410 795 1102 926H0zM1600 675Q1390 820 825 900h775Z"/>
      {Array.from({length:48},(_,i)=>{
        const x=i*12;
        const scale=.75+2.7*Math.abs(Math.sin(i*9))*(1-i/48);
        return <g key={i}>
          <use href={`#${id}pine`} transform={`translate(${x} ${710+x*.24-47*scale}) scale(${scale})`}/>
          <use href={`#${id}pine`} transform={`translate(${1600-x} ${720+x*.44-60*scale}) scale(${scale*1.35})`}/>
        </g>;
      })}
    </g>
  </>;
}
function Orbit({id}: {id:string}) {
  return <>
    <defs>
      <radialGradient id={id+"giant"} cx=".8" cy=".08" r=".89">
        <stop stopColor="#e0fff3"/><stop offset=".23" stopColor="#51bfcb"/>
        <stop offset=".68" stopColor="#193b6c"/><stop offset="1" stopColor="#060c21"/>
      </radialGradient>
      <clipPath id={id+"orbit"}><circle cx="1095" cy="412" r="226"/></clipPath>
      <g id={id+"rings"} transform="rotate(-21 1095 412)" fill="none" stroke="#a2dded">
        {Array.from({length:24},(_,i)=><ellipse key={i} cx="1095" cy="412" rx={290+i*9} ry={60+i*2}
          strokeWidth={i%7===0?6:1.6} opacity={.19+.44*Math.sin(i*.65)**2}/>)}
      </g>
      <clipPath id={id+"front"}><path d="M430 667 1720 172V900H430Z"/></clipPath>
    </defs>
    <g className="scene-drift">
      <use href={`#${id}rings`}/>
      <circle cx="1095" cy="412" r="226" fill={`url(#${id}giant)`} stroke="#9cdaf6" strokeOpacity=".52" strokeWidth="2"/>
      <g clipPath={`url(#${id}orbit)`}>
        {Array.from({length:16},(_,i)=><path key={i} d={`M740 ${255+27*i}q270 135 670-245`}
          stroke="#caf9ff" opacity={.04+Math.sin(i*3)**2*.11} strokeWidth={2+17*Math.cos(i)**2} fill="none"/>)}
      </g>
      <g clipPath={`url(#${id}front)`}><use href={`#${id}rings`}/></g>
    </g>
    <circle className="scene-moon" cx="725" cy="185" r="38" fill={`url(#${id}giant)`}/>
    <circle className="scene-moon" cx="1430" cy="679" r="21" fill={`url(#${id}giant)`}/>
  </>;
}
function Skyline({id}: {id:string}) {
  return <>
    <defs>
      <linearGradient id={id+"sun"} x2="0" y2="1"><stop stopColor="#ffe99c"/><stop offset="1" stopColor="#fa369d"/></linearGradient>
      <pattern id={id+"lights"} width="24" height="32" patternUnits="userSpaceOnUse"><path d="M1 3h7v3H1zM14 22h7v4h-7z" fill="#e1aeff"/></pattern>
    </defs>
    <circle className="scene-drift" cx="1110" cy="397" r="197" fill={`url(#${id}sun)`}/>
    {Array.from({length:10},(_,i)=><path key={i} stroke="#672569" strokeWidth={1+i*.7} d={`M904 ${391+i*16}h411`}/>)}
    {["#452060","#16133b"].map((fill,layer)=> <g key={fill} fill={fill}>
      {Array.from({length:49},(_,i)=>{
        const x=i*35-35;
        const h=46+(117+74*Math.sin(i*.86))*Math.cos(i*31.7+layer)**2+56*(1-layer);
        return <g key={i} transform={`translate(${x} ${594-h})`}>
          <rect width="38" height={h}/>
          <path d="M7 0v-8h23v8M17 0v-34" stroke={fill} strokeWidth="3" />
          <rect className="city-lights" width="31" height={h-5} fill={`url(#${id}lights)`} opacity={i%4===0?.34:.13}/>
        </g>;
      })}
    </g>)}
    <path fill="#100b2a" d="M0 594h1600v306H0z"/>
    <g stroke="#c863ff" strokeOpacity=".45" strokeWidth="2">
      {Array.from({length:30},(_,i)=><path key={i} d={`M${570+i*17} 595L${-1880+i*194} 905`}/>)}
      {Array.from({length:12},(_,i)=><path key={i} d={`M0 ${595+i*i*2.7}h1600`}/>)}
    </g>
    <path className="scene-glimmer" stroke="#ff78ca" strokeWidth="4" d="M0 595h1600"/>
  </>;
}
const scenes = [Snowfield, Observatory, Beacon, Dunes, Sanctuary, DeepSea, Landscape, Orbit, Skyline];

export const SaverArt = memo(function SaverArt({theme}: {theme:number}) {
  const id = useId();
  const Scene = scenes[theme] ?? Snowfield;
  return <span className="saver-art" aria-hidden="true">
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      {[0, 1, 5, 6, 7, 8].includes(theme) && <g fill="white" opacity=".75" className="scene-stars">
        {stars.map(({x,y,r},i)=><circle cx={x} cy={y} r={r} key={i}/>)}
      </g>}
      {theme>=9?<Dreams theme={theme} id={id}/>:<Scene id={id}/>}
    </svg>
  </span>;
});
