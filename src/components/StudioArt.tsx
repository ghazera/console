import { useId } from "react";

export type Source = "folder" | "steam" | "pc" | "rom";
type ObjectKind = Source | "music" | "pad";

export function StudioArt({ kind }: { kind: ObjectKind }) {
  const id = useId();
  const paint = (key: string) => "url(#" + id + key + ")";
  const metal = paint("metal"), glass = paint("glass"), dark = paint("dark");
  return <svg className="studio-art" aria-hidden="true" viewBox="0 0 240 180">
    <defs>
      {Object.entries({
        metal: ["#fff", "#cae2ff", "#8194b2", "#495579"],
        glass: ["white", "var(--shine)", "var(--glaze)", "var(--ink)"],
        dark: ["#59627d","#24334a","#0e1426","#080c1a"],
      }).map(([key, colors]) => <linearGradient key={key} id={id+key} x2=".4" y2="1">
        {colors.map((color,i) => <stop key={color} offset={i/3} stopColor={color}/>)}
      </linearGradient>)}
    </defs>
    {kind === "folder" && <g transform="rotate(-11 120 90)">
      <path d="M37 134V38Q37 28 47 28H93L110 42H193Q202 42 202 51V140L54 151Z" fill={glass} stroke="#baffee"/>
      <rect x="46" y="52" width="147" height="85" rx="8" fill={dark}/>
      <g transform="rotate(19 140 94)" className="media-lift">
        <circle cx="142" cy="82" r="61" fill={metal} stroke="white"/>
        <circle cx="142" cy="82" r="56" fill={glass}/>
        <path d="M142 82L96 51A56 56 0 0 1 124 29Z M142 82L189 114A56 56 0 0 1 160 135Z" fill="#ffffff85"/>
        <circle cx="142" cy="82" r="18" fill={dark} stroke="white" strokeWidth="4"/>
        <circle cx="142" cy="82" r="8" fill={glass}/>
      </g>
      <path d="M47 141L26 81Q24 72 34 72H184Q192 72 195 81L211 140Q213 150 201 150H61Q51 150 47 141Z" fill={glass} stroke="#aefffe" strokeWidth="1.5"/>
      <path d="M99 100L124 117L137 97M113 100L127 110L136 99" fill="none" stroke="white" strokeWidth="5"/>
      <path d="M60 137H86" stroke="#fff9" strokeWidth="3" strokeLinecap="round"/>
    </g>}
    {kind === "steam" && <g transform="rotate(-12 120 90)">
      <circle cx="121" cy="94" r="76" fill={dark} stroke="#a9e3ff"/>
      <circle cx="120" cy="87" r="75" fill={glass} stroke="#cff5ff" strokeWidth="2"/>
      <circle cx="120" cy="87" r="67" fill={dark}/>
      <g stroke={metal} strokeWidth="12" fill="none">
        <path d="M52 80L99 112L149 69"/>
        <path d="M103 96L126 54L161 87L115 122Z" fill={metal}/>
        <circle cx="147" cy="66" r="24" fill="#142743"/>
        <circle cx="99" cy="112" r="17" strokeWidth="5"/>
      </g>
      <circle cx="147" cy="66" r="14" fill={glass}/>
      <circle cx="99" cy="112" r="9" fill="#ccdfff"/>
    </g>}
    {kind === "pc" && <g transform="translate(18 37) skewY(-7)">
      <path d="M78 104H122L130 133L160 139V144H49V139L76 133Z" fill={metal}/>
      <rect x="6" y="5" width="198" height="113" rx="8" fill={metal}/>
      <rect width="202" height="115" rx="7" fill="#070e1f" stroke="#c9dbff" strokeWidth="2"/>
      <rect x="6" y="6" width="190" height="100" rx="3" fill={glass}/>
      <path d="M6 80Q65 25 113 65T196 39V106H6Z" fill="#140844" opacity=".39"/>
      <path d="M6 88Q36 51 84 78T196 48V106H6Z" fill={dark} opacity=".7"/>
      <path d="M6 99Q85 105 130 72T196 83V106H6Z" fill={glass} opacity=".6"/>
      <path d="M80 31L121 77M121 31L80 77" stroke="#fff" strokeWidth="11"/>
      <path d="M179 111h11" stroke="var(--shine)" strokeWidth="2"/>
    </g>}
    {kind === "rom" && <g transform="rotate(14 120 90)">
      <rect x="56" y="26" width="141" height="135" rx="12" fill={dark} stroke="#ffdb9e"/>
      <path d="M47 30Q47 20 57 20H162L187 44V144Q187 154 177 154H57Q47 154 47 144Z" fill={glass} stroke="#fff5c3" strokeWidth="2"/>
      <rect x="65" y="44" width="105" height="75" rx="6" fill={dark}/>
      <path d="M78 36H151M85 30H144" stroke="#4c1c4099" strokeWidth="3" strokeLinecap="round"/>
      <path d="M65 90L92 65L113 99L138 79L170 110V113H65Z" fill={glass}/>
      <circle cx="137" cy="67" r="14" fill="#ffda91"/>
      <path d="M65 97L78 91L111 108L153 88L170 99V115H65Z" fill="#201734"/>
      <path d="M77 154V134H157V154" fill="#401a30"/>
      {Array.from({length:10},(_,i)=><path key={i} d={"M"+(81+8*i)+" 138v15"} stroke="#ffd99d" strokeWidth="5"/>)}
    </g>}
    {kind === "music" && <g className="record">
      <circle cx="120" cy="90" r="84" fill={dark} stroke="var(--shine)"/>
      {Array.from({length:11},(_,i)=><circle key={i} cx="120" cy="90" r={39+i*4} fill="none" stroke="#d8eaff26"/>)}
      <path d="M120 90L47 53Q63 23 90 14ZM120 90L193 127Q177 157 150 166Z" fill="#ffccea52"/>
      <circle cx="120" cy="90" r="34" fill={glass}/>
      <circle cx="120" cy="90" r="7" fill="#111129" stroke="white"/>
    </g>}
    {kind === "pad" && <g transform="rotate(-9 120 90)">
      <path d="M88 46H152Q193 29 207 79L223 143Q222 173 198 158L159 125H81L42 158Q18 173 17 143L33 79Q47 29 88 46Z" fill={metal} stroke="#fff" strokeWidth="2"/>
      <path d="M71 45Q120 50 169 45L153 88H87Z" fill={dark} stroke="var(--shine)" strokeWidth="3"/>
      <path d="M59 66v28M45 80h28" stroke="#102033" strokeWidth="10"/>
      {[88,152].map(x=><circle key={x} cx={x} cy="112" r="15" fill={dark} stroke="#556580" strokeWidth="4"/>)}
      {[0,90,180,270].map(a=><circle key={a} cx="181" cy="65" r="6" fill={dark} transform={"rotate("+a+" 181 80)"}/>)}
      <path d="M107 33Q120 22 133 33M97 23Q120 4 143 23" stroke="var(--shine)" strokeWidth="5" strokeLinecap="round" fill="none"/>
    </g>}
  </svg>;
}
