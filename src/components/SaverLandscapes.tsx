// Fixed coordinates keep the foreground silhouettes aligned across screen sizes.
// The sky and water use static gradients. Only individual layers move.
type SceneProps = { id: string };
const sequence = (n: number) => Array.from({length: n}, (_, i) => i);

export function Snowfield({id}: SceneProps) {
  return <>
    <defs>
      <linearGradient id={id+"veil"} x2="0" y2="1">
        <stop stopColor="#406ede" stopOpacity="0"/>
        <stop offset=".45" stopColor="#7b86ff" stopOpacity=".13"/>
        <stop offset=".84" stopColor="#0affc6" stopOpacity=".57"/>
        <stop offset="1" stopColor="#75ffb7"/>
      </linearGradient>
      <path id={id+"fir"} d="M0 0 -12 32 -7 29 -21 61 -12 56 -29 94H29L12 56 21 61 7 29 12 32Z"/>
    </defs>
    <g className="polar-sky">
      {sequence(9).map(n => n * 3).map(i => <path key={i} fill={`url(#${id}veil)`} opacity={i === 0 ? .72 : .14}
        d={`M-180 -340H1850V${290-i*4} C1440 ${660-i*10} 1250 ${102-i*4} 1010 ${314-i*5} S620 ${490-i*7} 694 ${334-i*9} S434 ${330-i*3} -180 ${149-i*7}Z`}/>)}
      <path fill="none" stroke="#88ffcd" strokeWidth="2" opacity=".48" d="M1850 290C1440 660 1250 102 1010 314S620 490 694 334S434 330 -180 149"/>
    </g>
    <path d="M0 419 242 542 411 413 625 531 706 486 824 522 1010 437 1110 493 1330 341 1600 492V800H0Z" fill="#435e86"/>
    <path d="M1110 493 1330 341 1470 418 1379 390 1406 433 1322 367 1286 419 1285 397Z M300 497 411 413 518 471 433 448 452 483 394 449Z" fill="#94d5e0"/>
    <path fill="#142e54" d="M0 329 280 537 398 465 540 565 628 523 753 583 936 484 1087 552 1329 401 1436 459 1600 371V720H0Z"/>
    <path fill="#367496" d="M714 618 936 484 874 556 923 538 884 600ZM1087 552 1329 401 1278 475 1295 468 1210 540Z"/>
    <path fill="#081935" d="M0 514Q530 575 972 554L1600 514V900H0Z"/>
    <g fill="#081935">{sequence(68).map(i=><use key={i} href={"#"+id+"fir"} transform={`translate(${i*24} ${501 + Math.sin(i*3.3)*17}) scale(${.9+(i%5)*.09})`}/>)}</g>
    <path fill="#76abc6" d="M0 640Q620 603 950 645T1600 628V900H0Z"/>
    <path fill="#3c6897" d="M0 702Q728 600 1221 733T1600 700V900H0Z"/>
    <g transform="translate(1030 545)">
      <path fill="#132442" d="M0 67 72 0H224L287 67H268V148H13V67Z"/>
      <path fill="#091427" d="M13 68 72 7 131 68V148H13Z"/>
      <path fill="#bdedff" d="M-9 68 69 -8H229L298 68H133L71 11 8 68Z"/>
      <path fill="#31557c" d="M71 11 133 68H298L237 57Z"/>
      <path fill="#091427" d="M193 -7V-34H212V-7Z"/>
      <g fill="#ffb452" className="scene-glimmer">
        <path d="M30 84h31v28H30zm52 0h24v48H82zm73-2h32v33h-32zm58 0h32v33h-32z"/>
        <path opacity=".3" d="M30 143h76l105 40-110-7z"/>
      </g>
      <path stroke="#63374a" strokeWidth="4" d="M46 83v29M171 82v33M229 82v33M155 97h90"/>
    </g>
    <path fill="#0b1c3a" d="M0 663Q408 826 1070 771Q1400 739 1600 648V900H0Z"/>
    <g fill="#051128">{[4,85,195,854,911,1360,1424,1548,1614].map((x,i)=>{
      const h=[410,285,195,219,140,196,267,433,560][i];
      return <use key={x} href={"#"+id+"fir"} transform={`translate(${x} ${790-h}) scale(${h/90})`}/>;
    })}</g>
  </>;
}

const constellation = [[712,215],[865,261],[968,210],[1070,281],[1302,313],[1250,437],[1050,390]];
export function Observatory({id}: SceneProps) {
  return <>
    <defs>
      <radialGradient id={id+"spark"}>
        <stop stopColor="#fdfdfa"/><stop offset=".16" stopColor="#bbecff" stopOpacity=".78"/>
        <stop offset="1" stopColor="#7a90ff" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id+"comet"}>
        <stop stopColor="white"/><stop offset="1" stopColor="#7bfaff" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <g transform="rotate(-32 830 420)">
      {sequence(320).map(i=><circle key={i} fill="#dfceff" opacity={.24 + i%5*.1}
        cx={i*97%1800} cy={390 + 69*Math.sin(i)*Math.cos(i*13) + 145*Math.cos(i*3)} r={.7+(i%7)*.22}/>)}
    </g>
    <g className="night-trail" transform="translate(600 288)">
      <path d="M0 0 310 -134 3 4Z" fill={`url(#${id}comet)`}/>
      <circle r="9" fill={`url(#${id}spark)`}/>
    </g>
    <path fill="none" stroke="#99cbff" strokeOpacity=".64" strokeWidth="2.5" d={`M${constellation.join(" ")}L1070 281`}/>
    <g className="scene-glimmer">
      {constellation.map(([x,y],i)=><g key={x} transform={`translate(${x} ${y}) scale(${i % 2 ? .72:1})`}>
        <circle r="46" fill={`url(#${id}spark)`}/>
        <path fill="#fffdf3" d="M-21 0 -4 -4 0 -25 4 -4 21 0 4 4 0 25 -4 4Z"/>
      </g>)}
    </g>
    <path fill="#453364" d="M0 501 140 566 275 520 545 615 617 580 735 636 996 569 1100 624 1380 515 1600 624V900H0Z"/>
    <path fill="#201e48" d="M0 612 124 548 444 648 555 624 752 700 1050 667 1260 703 1600 514V900H0Z"/>
    <path fill="#0e1130" d="M0 584 370 689 720 725 1030 720 1390 655 1600 664V900H0Z"/>
    <g transform="translate(1145 645)">
      <path stroke="#ead5ff" strokeWidth="3" fill="#36315a" d="M-119 0a119 119 0 0 1 238 0"/>
      <path fill="#151a39" d="M-118 0Q-93-120 12-117Q-52-88-54 0ZM-123 0H122V106H-123Z"/>
      <path fill="#070d24" d="M-92-78 -33-114 9 0H-63ZM-132-7H130V5H-132ZM-121 5H-58V104H-121Z"/>
      <g transform="rotate(-48)">
        <path fill="#0a112e" d="M-23-187H19V-38H-23Z"/>
        <path fill="#52618f" d="M3-187H19V-74H3Z"/>
        <path stroke="#cad8ff" strokeWidth="3" fill="#202238" d="M-30-194H26V-167H-30Z"/>
      </g>
      {sequence(6).map(i=><rect key={i} x={i*23-38} y="35" width="10" height="19" fill="#ffbc7e"/>)}
      <path fill="#080d22" d="M-217 48H-68V110H-217ZM-221 39H-65V50H-221Z"/>
      <path stroke="#0a122d" strokeWidth="4" d="M-188 48V-49M-213-18h50M-204-30h32"/>
      <circle className="scene-glimmer" cx="-188" cy="-49" r="4" fill="#ff6855"/>
    </g>
    <path fill="#060b1e" d="M0 726 271 745 552 822 787 784 967 728H1297L1443 773 1600 717V900H0Z"/>
  </>;
}

export function Beacon({id}: SceneProps) {
  return <>
    <defs>
      <linearGradient id={id+"beam"}>
        <stop stopColor="#fffbb5" stopOpacity="0"/><stop offset="1" stopColor="#ffffda" stopOpacity=".78"/>
      </linearGradient>
      <linearGradient id={id+"wave"} x2="0" y2="1">
        <stop stopColor="#4dd5cb"/><stop offset=".13" stopColor="#117999"/><stop offset="1" stopColor="#063353"/>
      </linearGradient>
    </defs>
    <circle cx="839" cy="248" r="87" fill="#fff5c3"/>
    <path fill="#c6ecff" opacity=".34" className="scene-drift" d="M567 292q168-30 244-14l221 8-98 5zM665 304q90-6 202 0l-20 6zM1054 193l94-11 138 10z"/>
    <path fill="#304566" d="M0 473 89 450 227 493 343 481 565 531 735 552 1076 533 1600 436V620H0Z"/>
    <path fill="#127191" d="M0 557H1600V900H0Z"/>
    <path fill={`url(#${id}beam)`} className="light-sweep" d="M1202 331 340 177 340 401Z"/>
    <g transform="translate(1200 327)">
      <path fill="#f3ddd1" d="M-24 13H24L46 223H-45Z"/>
      <path fill="#ec5e45" d="M-28 54H28L34 105H-34ZM-38 150H38L44 205H-44Z"/>
      <path fill="#312e52" opacity=".64" d="M0 14H24L46 223H-5Z"/>
      <path fill="#101e37" d="M-39 14H39V24H-39ZM-24 14V-13H24V14ZM-34-12 0-39 34-12ZM-3-60H3V-32H-3ZM-10 223V189H10V223Z"/>
      <rect x="-18" y="-8" width="36" height="21" fill="#ffffb6"/>
      <path stroke="#152941" strokeWidth="4" d="M-38 20V-1H-24M38 20V-1H24M3-12V16"/>
      <path fill="#11253c" d="M51 222V176L98 148 147 178V223Z"/>
      <path fill="#f9bd74" d="M67 184h15v14H67zm43 0h15v14h-15z"/>
    </g>
    <path fill="#081b32" d="M924 619 993 573 1098 552 1145 533 1330 529 1419 564 1510 575 1600 614V700H918Z"/>
    {sequence(4).map(i=><g key={i} transform={`translate(0 ${627+i*80})`}>
      <g className={i%2?"surf-back":"surf-front"}>
        <path fill={i===3?"#061933":`url(#${id}wave)`} stroke="#85ffed" strokeOpacity=".75" strokeWidth="4"
          d="M-275 0Q-136-78 0-6T300 0T600 0T900 0T1200 0T1500 0T1800 0L1910 230H-275Z"/>
        <path stroke="#8ef9f0" strokeWidth="2" opacity=".4" fill="none" d="M227 41q100-79 196-36M784 52q130-119 260-13M1313 59q118-117 247-57"/>
      </g>
    </g>)}
    <path stroke="#172c4a" strokeWidth="5" fill="none" className="scene-drift" d="M1000 359q14-3 23 8 5-15 17-17m-81 43q12-4 19 6 3-10 14-13m50 3q10-2 17 6 1-9 11-12"/>
  </>;
}

export function Dunes({id}: SceneProps) {
  return <>
    <defs>
      <g id={id+"balloon"}>
        <path fill="#8f2736" d="M-83 0a83 83 0 0 1 166 0C83 51 24 96 17 118H-17C-24 96-83 51-83 0Z"/>
        <path fill="#ffc15f" d="M0-83C-90-69-69 24-36 66L-12 118H12L36 66Q109-58 0-83Z"/>
        <path fill="#dc5232" d="M0-83Q-46-50-6 118H6Q52-50 0-83Z"/>
        <path fill="#56213a" opacity=".53" d="M0-83Q119-8-17 108L-17 118H17C24 96 83 51 83 0A83 83 0 0 0 0-83"/>
        <path fill="#531d38" d="M-18 113H18V120H-18ZM-12 139H12L9 155H-9Z"/>
        <path stroke="#531d38" strokeWidth="3" d="M-14 120l6 20m22-20-6 20"/>
      </g>
    </defs>
    <circle cx="960" cy="408" r="220" fill="#ffdfa1"/>
    <path className="scene-drift" fill="#ffe1b3" opacity=".4" d="M430 341q161-24 233-10l205 7-261 4ZM830 375q169-28 369-4l-71 5zM1000 393l148-6 124 6Z"/>
    <path fill="#b4594d" d="M0 400 246 384 322 412 342 452 466 490 704 500 788 482 812 433 843 420 876 420 897 457 991 494 1096 481 1120 436 1243 400 1280 341 1600 327V753H0Z"/>
    <path fill="#87354b" d="M0 444 189 458 226 499 420 546 690 526 817 562 1166 531 1254 485 1287 414 1327 383 1363 273 1450 272 1460 373 1523 427 1600 444V706H0Z"/>
    <path fill="#e4774a" d="M1287 414 1327 383 1363 273 1416 271 1362 300 1359 395 1316 423 1269 483 1188 530Z"/>
    <path fill="#f3a05e" d="M0 578Q174 449 511 542T1084 544Q1320 499 1600 600V900H0Z"/>
    <path fill="#b64540" d="M0 542C519 476 471 736 1095 541Q1245 541 1600 684V900H0Z"/>
    <path fill="#e47545" d="M0 666C651 471 600 756 1156 610Q1407 534 1600 564V900H0Z"/>
    <path fill="#822b43" d="M0 676C665 467 566 880 1600 561V900H0Z"/>
    <path fill="#a9413c" d="M0 755Q592 602 963 766T1600 675V900H0Z"/>
    <path fill="#361a33" d="M0 647C462 824 658 874 1062 758Q1357 666 1600 660V900H0Z"/>
    <g className="balloon-glide"><use href={"#"+id+"balloon"} transform="translate(1170 216) scale(1.05)"/></g>
    <g className="balloon-glide distant"><use href={"#"+id+"balloon"} transform="translate(714 276) scale(.43)"/><use href={"#"+id+"balloon"} transform="translate(598 349) scale(.22)"/></g>
  </>;
}

export function Sanctuary({id}: SceneProps) {
  return <>
    <defs>
      <g id={id+"petal"}>
        <path fill="#ffb5b0" d="M-9-5Q3-11 11 4Q-4 9-9-5Z"/>
        <path fill="#ea647e" d="M-9-5Q3 3 11 4Q-4 9-9-5Z"/>
      </g>
      <linearGradient id={id+"water"} x2="0" y2="1">
        <stop stopColor="#92caba"/><stop offset="1" stopColor="#1c505d"/>
      </linearGradient>
    </defs>
    <circle cx="1052" cy="348" r="132" fill="#fff1d2"/>
    <path fill="#729e9b" d="M0 181Q172 403 342 386Q422 364 517 227Q636 91 780 382L979 523Q1204 423 1314 282Q1476 176 1600 353V636H0Z"/>
    <path fill="#517e82" d="M0 333Q215 208 381 447Q589 381 660 350Q730 311 833 403T1198 446Q1313 451 1600 250V650H0Z"/>
    <g className="valley-fog" fill="#d2efdd" opacity=".48">
      <path d="M121 448Q550 364 943 458Q730 428 675 449T121 448M886 402q261-56 630-5l-227 9Z"/>
      <path d="M10 484q447-55 730 3l-208 7ZM630 525q284-82 990-59L951 534Z"/>
    </g>
    <path fill="#1e4e58" d="M0 282Q144 447 317 497T746 581L1302 534Q1412 411 1600 360V615H0Z"/>
    <path fill={`url(#${id}water)`} d="M0 590H1600V900H0Z"/>
    <path fill="#1a454e" opacity=".6" d="M0 590 346 710 720 590ZM1600 590 1260 590 1440 684Z"/>
    <g transform="translate(1051 319)">
      <path fill="#91323a" d="M-108 4H-83L-103 308H-133ZM108 4H83L103 308H133Z"/>
      <path fill="#ed6042" d="M-98 5H-83L-103 308H-117ZM108 5H96L116 308H133ZM-152 51H152V67H-152ZM-156 0Q0 24 156 0L151 22Q0 46-151 22Z"/>
      <path fill="#1a2331" d="M-185-24Q0 8 185-24L171-2Q0 32-171-2ZM-140 269H-96V305H-140ZM140 269H96V305H140ZM-15 17H15V58H-15Z"/>
      <path fill="#f4b65d" d="M-7 26H7V48H-7Z"/>
      <path fill="none" stroke="#382738" strokeWidth="4" d="M-102 75Q0 147 102 75"/>
      <path stroke="#fff1d2" strokeWidth="7" d="M-49 101l-3 19m52-9v21m49-31 3 19"/>
      <path fill="#682a39" opacity=".44" d="M-132 305H-101L-92 431-143 479ZM131 305H102L86 456 122 432Z"/>
    </g>
    <g className="scene-glimmer" stroke="#c1ebd2" strokeWidth="3">
      {sequence(32).map(i=><path key={i} d={`M${650+i*47%600} ${602+i*23%177}h${24+(i*83%127)}`}/>)}
    </g>
    <path fill="#0b2738" d="M0 573Q106 546 383 641L310 658 602 723 477 764 751 900H0ZM1600 408Q1462 569 1370 593L1462 615 1289 707 1313 749 1193 900H1600Z"/>
    <path fill="#241f30" d="M1600 609 1483 395 1451 184 1287 118 1077 165 1282 90 1440 127 1365 0H1420L1528 186 1574 33 1600 0 1552 257 1600 361Z"/>
    <g>{sequence(93).map(i=><ellipse key={i} cx={1102+i*71%555} cy={105+Math.sin(i*12)*68 + (i*71%555)*.18} rx={34+i%31} ry={23+i%17} fill={["#782e51","#b84462","#df627a","#f39494"][i%4]}/>)}</g>
    {sequence(15).map(i=><g key={i} transform={`translate(${720+i*173%781} ${225+i*127%556})`}>
      <g className="petal-fall" style={{animationDelay:`${-i*1.7}s`}}><use href={"#"+id+"petal"}/></g>
    </g>)}
  </>;
}

export function DeepSea({id}: SceneProps) {
  return <>
    <defs>
      <linearGradient id={id+"rays"} x2="0" y2="1">
        <stop stopColor="#96ffff" stopOpacity=".33"/><stop offset="1" stopColor="#9bffff" stopOpacity="0"/>
      </linearGradient>
      <radialGradient id={id+"bell"} cx=".43" cy=".29" r=".7">
        <stop stopColor="#fbe8ff"/><stop offset=".24" stopColor="#ff93e3" stopOpacity=".82"/>
        <stop offset=".81" stopColor="#9262ff" stopOpacity=".64"/><stop offset="1" stopColor="#7ce7ff"/>
      </radialGradient>
      <path id={id+"coral"} d="M0 0Q-16-118-6-205M-3-33Q-69-70-59-121M-8-108Q46-142 33-188M-8-148Q-46-161-38-190M-5-71Q75-111 58-154M-23-50Q-14-87-41-108" strokeWidth="11" strokeLinecap="round" fill="none"/>
    </defs>
    <path className="valley-fog" fill={`url(#${id}rays)`} d="M869-50 512 692 1012-50ZM1073-50 647 782 1307-50ZM1391-50 1130 744 1448-50Z"/>
    {[[692,503,.51,-22],[1378,387,.45,24],[928,193,.27,-23],[1084,340,1.1,13]].map(([x,y,size,angle])=>
      <g key={x} transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
        <g className="jelly-drift" style={{animationDelay:`${-size*11}s`}}>
          <g className="jelly-arms" strokeLinecap="round" fill="none">
            {sequence(13).map(i=><path key={i} stroke={i%3?"#ffabf9":"#83faff"} opacity={.35+(i%4)*.13}
              strokeWidth={i%4===0 ? 8:2.5} d={`M${-98+i*16} 0 q${30*Math.cos(i)} 55 0 105 t${i*4-29} ${82+i*13%62} t${i*6-38} ${45+i*11%64}`}/>)}
          </g>
          <g className="jelly-bell">
            <path fill={`url(#${id}bell)`} stroke="#ffe0ff" strokeWidth="3" d="M-139 12C-148-174 125-202 139 7Q109 36 83 17Q46 51 26 24Q4 57-23 27Q-49 47-80 17Q-113 39-139 12Z"/>
            <g stroke="#ffdefb" strokeWidth="2" fill="none" opacity=".64">
              <path d="M-107 22Q-91-121-9-130Q-67-93-57 28M34 30Q46-106-9-130Q101-119 106 21"/>
              <path strokeWidth="6" d="M-131-2Q-8-55 133-3"/>
            </g>
            {sequence(21).map(i=><circle key={i} cx={-117+i*11.7} cy={-45+Math.sin(i*4.3)*8+Math.cos(i*.32)*15} r={1.7+i%4} fill="#fff3ff"/>)}
          </g>
        </g>
      </g>)}
    <path fill="#06253f" d="M0 450Q441 860 960 821T1600 503V900H0Z"/>
    {sequence(18).map(i=><use key={i} href={"#"+id+"coral"} stroke={i%2?"#133b5e":"#11526c"}
      transform={`translate(${(i%2?1240:0)+i*53%380} 896) rotate(${i%2?-13:12}) scale(${.8+(i%5)*.24})`}/>)}
    <path fill="#011427" d="M0 557Q348 688 611 900H0ZM1600 654Q1459 717 1082 900H1600Z"/>
  </>;
}
