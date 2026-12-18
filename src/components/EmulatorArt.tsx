import { useId } from "react";

function Cross({x,y}: {x:number; y:number}) {
  return <path transform={`translate(${x} ${y})`} fill="#152238" stroke="#90a5bb" strokeWidth=".7"
    d="M-3-10H3V-3H10V3H3V10H-3V3H-10V-3H-3Z"/>;
}

function Keys({x,y}: {x:number; y:number}) {
  return <g transform={`translate(${x} ${y})`}>
    {["#ff8395","#8fffd4","#ffdc87","#8bdcff"].map((fill,i)=>
      <circle key={i} cx={[7,0,-7,0][i]} cy={[0,7,0,-7][i]} r="3" fill={fill} stroke="#152238"/>)}
  </g>;
}

function Display({x,y,w,h,scene}: {x:number; y:number; w:number; h:number; scene?:string}) {
  return <g transform={`translate(${x} ${y}) scale(${w/90} ${h/55})`}>
    <rect width="90" height="55" rx="3" fill="#162745"/>
    {scene === "vita3k" ? <g>
      <path d="M0 33Q17 16 48 32T90 19V55H0Z" fill="#2045af"/>
      {["#3de3ee","#ca75ff","#ff9882","#ffca59","#76eb93"].map((fill,i)=>
        <circle key={i} cx={20 + (i%3)*25 + (i>2?12:0)} cy={i<3?16:39} r="9" fill={fill}/>)}
    </g> : scene === "cemu" ? <g>
      <path fill="#237e85" d="M0 28H90V55H0Z"/>
      <path fill="#20354b" d="M39 28H51L78 55H12Z"/>
      <path stroke="#edd8a3" strokeWidth="4" d="M45 32v6m0 7v9"/>
      <path fill="#ef9167" d="M25 25V10H65V25H58V17H32V25Z"/>
    </g> : scene === "map" ? <g>
      <path fill="#39b6ad" d="M4 13 29 5 41 20 63 12 86 31 56 48 14 41Z"/>
      <path fill="none" stroke="#fff19f" strokeWidth="4" strokeDasharray="5 3" d="M14 30Q26 10 41 30T68 24"/>
      <circle cx="69" cy="24" r="7" fill="#ef6966"/>
    </g> : <>
      <path d="M0 39 28 14 60 41 73 29 90 39V55H0Z" fill="currentColor" opacity=".8"/>
      <circle cx="65" cy="15" r="9" fill="#ffe59a"/>
      <path d="M0 28 32 46 58 30 90 49V55H0Z" fill="#20375d"/>
    </>}
    <path className="machine-shine" fill="#f3ffff" opacity=".25" d="M20 0H43L13 55H0V37ZM48 0H53L23 55H18Z"/>
  </g>;
}

function Handheld({model}: {model:string}) {
  if (model === "melonds") return <g>
    <rect x="37" y="12" width="106" height="56" rx="7" fill="#8fbfc8"/>
    <rect x="37" y="9" width="106" height="54" rx="7" fill="#efffff"/>
    <Display x={57} y={14} w={66} h={43}/>
    <path d="M36 67H144L157 110Q158 118 150 118H30Q22 118 23 110Z" fill="#7aa3b1"/>
    <path d="M36 65H144L157 106Q157 112 149 112H31Q23 112 23 106Z" fill="#dcf4fa"/>
    <Display scene="map" x={57} y={71} w={66} h={35}/>
    <Cross x={43} y={88}/><Keys x={137} y={88}/>
    <path stroke="#607791" strokeWidth="3" d="M47 64h12m62 0h12"/>
  </g>;

  const hybrid = model === "ryujinx", pad = model === "cemu";
  const round = hybrid ? 14 : model === "vita3k" ? 33 : 22;
  return <g>
    <rect x="9" y="32" width="162" height="75" rx={round} fill="#071328"/>
    <rect x="9" y="27" width="162" height="75" rx={round} fill={pad?"#e2f5ff":"#26354d"} stroke="#bdcbeb" strokeWidth="1.5"/>
    {hybrid && <>
      <path fill="#42e8f4" d="M35 27H23Q9 27 9 42V87Q9 102 23 102H35Z"/>
      <path fill="#ff6973" d="M145 27H157Q171 27 171 42V87Q171 102 157 102H145Z"/>
    </>}
    <Display scene={model} x={40} y={33} w={100} h={62}/>
    <Cross x={25} y={pad||hybrid?77:56}/><Keys x={155} y={pad?77:55}/>
    <g fill="#07162c" stroke="#7595b5" strokeWidth="2">
      <circle cx="25" cy={pad||hybrid?49:82} r="7"/>
      {model!=="ppsspp" && <circle cx="155" cy={pad?49:82} r="7"/>}
    </g>
    <path stroke={pad?"#193857":"#b3c9df"} strokeLinecap="round" strokeWidth="3" d="M83 99H97"/>
  </g>;
}

// One illustration per supported family. All lighting follows the tile's accent.
export function EmulatorArt({model}: {model:string}) {
  const id = useId();
  const top = `url(#${id})`;
  return <svg className="machine-art" viewBox="0 0 180 136" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2=".8" y2="1">
        <stop stopColor="#f4ffff"/><stop offset=".35" stopColor="currentColor"/>
        <stop offset="1" stopColor="#162448"/>
      </linearGradient>
    </defs>
    {model === "dolphin" ? <g>
      <path fill="#363580" d="M78 26Q161 0 153 38L148 78H127V37L86 50Z"/>
      <path fill="#23204f" d="M29 40 95 17 147 40V98L83 125 29 102Z"/>
      <path fill={top} d="M29 40 93 16 147 40 83 65Z"/>
      <ellipse cx="88" cy="40" rx="38" ry="15" fill="#212345" stroke="#c6cdff" strokeWidth="2"/>
      <ellipse cx="88" cy="40" rx="14" ry="5" fill="#8589ed"/>
      <path fill="#574fa6" d="M29 40 83 65V125L29 102Z"/>
      <path fill="#dfecff" d="M83 65 147 40V75L83 100Z"/>
      {[0,1,2,3].map(i=><circle key={i} cx={92+i*15} cy={79-i*6} r="6" fill="#242744"/>)}
      <path stroke="#171e4f" strokeWidth="4" d="M40 66l32 14M40 74l32 14M40 82l32 14M93 107l18-7m8-3 19-8"/>
    </g> : model === "pcsx2" ? <g>
      <path fill="#0b1533" d="M54 111 92 94 145 103 104 123Z"/>
      <path fill="#213cac" d="M54 111 104 123 145 103V111L104 131 54 119Z"/>
      <path fill="#10172c" d="M56 35 123 8 123 100 56 113Z"/>
      <path fill={top} d="M56 35 123 8 145 14 79 42Z"/>
      <path fill="#182446" d="M79 42 145 14V95L79 118Z"/>
      <path fill="#40518c" d="M56 35 79 42V118L56 113Z"/>
      <path stroke="#72bfff" strokeWidth="3" d="M71 41V114M77 72v17"/>
      <path stroke="#061125" strokeWidth="4" d="M62 43v49M69 45v44M60 100l13 3M60 106l13 3M89 45l50-21M89 52l50-21M89 59l50-21"/>
      <circle cx="64" cy="94" r="2" fill="#90ff9c"/>
    </g> : model === "rpcs3" ? <g>
      <path fill="#0e162a" d="M21 61 108 34 162 56V88L77 117 21 97Z"/>
      <path fill={top} d="M21 65Q29 15 105 27L162 48Q94 38 77 91Z"/>
      <path fill="#353656" d="M77 91Q90 38 162 48V80L77 108Z"/>
      <path fill="#101526" d="M21 65 77 91V105L21 82Z"/>
      <path stroke="#bbc6ea" strokeWidth="3" d="M21 83 77 106 162 78"/>
      <path stroke="#0f182d" strokeWidth="5" d="M104 84l47-16M25 92l46 18"/>
      <path className="machine-shine" stroke="#f4eeff" opacity=".5" strokeWidth="4" d="M50 38l54 21"/>
      <circle cx="95" cy="88" r="2" fill="#7fffd7"/>
    </g> : ["melonds","ryujinx","vita3k","ppsspp","cemu"].includes(model) ?
      <Handheld model={model}/> : <g>
        <path fill="#142035" d="M41 8H137L151 58 144 66 151 126H29L36 66 29 58Z"/>
        <path fill={top} d="M41 8H137L146 20H34Z"/>
        <path fill="#324157" d="M36 66H144L151 125H29Z"/>
        <Display x={51} y={25} w={78} h={38}/>
        <path fill="currentColor" d="M36 66H144L154 81H26ZM31 115H149V125H31Z"/>
        <path stroke="#14182b" strokeWidth="4" d="M64 76V62M74 90H106"/>
        <circle cx="64" cy="61" r="6" fill="#ff5974"/>
        <path stroke="#912247" strokeWidth="5" strokeLinecap="round" d="M106 74h4m10 0h4"/>
      </g>}
  </svg>;
}
