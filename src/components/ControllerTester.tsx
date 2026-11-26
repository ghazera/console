import { inputPads } from "../inputPads";
import { playRumble } from "../rumble";
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { controllers, type Controller } from "../controllers";
import { controllerTest } from "../controllerTest";
import { detectPadKind } from "../useConsoleInput";
import { Modal } from "./Modal";
import { toast } from "../toast";
const ControllerScene = lazy(() => import("./ControllerScene"));
const xbox = ['A','B','X','Y','LB','RB','LT','RT','View','Menu','Stick gauche','Stick droit','Haut','Bas','Gauche','Droite','Xbox'];
const sony = ['Croix','Rond','Carré','Triangle','L1','R1','L2','R2','Share / Create','Options','L3','R3','Haut','Bas','Gauche','Droite','PS','Pavé tactile'];
export function ControllerTester({ device, mappedButtons, onClose }: {device: Controller; mappedButtons?:number[]; onClose: () => void}) {
  const [live, setLive] = useState<{connected:boolean; axes:number[]; buttons:number[]; pressed:boolean[]; standard:boolean; seen:number[]}>({connected:false,axes:[],buttons:[],pressed:[],standard:false,seen:[]});
  const [selected, select] = useState(0);
  const [angle, rotate] = useState(0);
  const [attempt, resume] = useState(0);
  const [reconnect, setReconnect] = useState(false);
  const kind = detectPadKind(device.name);
  useLayoutEffect(() => controllerTest.begin(device.index, device.name, onClose), [device.index,device.name,onClose,attempt]);
  useEffect(() => {
    let armed = false;
    let disconnected = false;
    const connection = controllers.get().pads.find(c => c.connected && c.index === device.index && c.name === device.name);
    let previous: boolean[] = [];
    const seen = new Set<number>();
    const read = () => {
      const p = inputPads().find(p=>p?.connected && p.index===device.index && p.id===device.name);
      if (!p || !connection?.connected) { disconnected=true; setReconnect(true); setLive(old=>({...old,connected:false,axes:[],buttons:[],pressed:[]})); return; }
      if (disconnected) return;
      if (p.buttons.every(b=>!b.pressed && b.value<.1)) armed=true;
      if (armed) p.buttons.forEach((b,i)=>{
        if(b.pressed || b.value>.1) { seen.add(i); if (!previous[i]) select(i); }
      });
      previous = p.buttons.map(b=>b.pressed || b.value>.1);
      setLive({connected:true,axes:[...p.axes],buttons:p.buttons.map(b=>b.value),pressed:p.buttons.map(b=>b.pressed),standard:p.mapping==='standard',seen:[...seen]});
    };
    read(); const timer=setInterval(read,50);
    return ()=>clearInterval(timer);
  },[device.index,device.name,attempt]);
  const label = (i:number) => live.standard ? (kind==='playstation' ? sony : xbox)[i] ?? `Bouton ${i}` : `Bouton ${i}`;
  return <Modal title="Tester la manette" onClose={onClose} className="controller-test-modal" priority={50}>
    <p className="muted">Les entrées physiques sont réservées au test. Échap ou « Fermer » pour sortir ; sur une manette standard, maintenez View + Menu / Share + Options pendant 2 secondes. Relâchez ensuite les commandes.</p>
    <p className="test-device">{device.name} · {live.connected ? 'Connectée' : 'Déconnectée — reconnectez cette manette ou fermez le test'} <span className="muted">· Gyroscope non exposé</span></p>
    {reconnect && <div>
      <p>La connexion a été perdue. Vérifiez la manette avant de reprendre : son nom de modèle ne permet pas de reconnaître un exemplaire identique.</p>
      <button className="btn" onClick={()=>{setReconnect(false); resume(attempt+1);}}>Reprendre après reconnexion</button>
    </div>}
    {!live.standard && <p>Mapping non standard : les indices bruts font référence, la disposition 3D est indicative.</p>}
    <div className="controller-test-layout">
      <div>
        <Suspense fallback={<p>Chargement du modèle…</p>}>
          <ControllerScene kind={kind} name={device.name} axes={live.axes} buttons={live.buttons} angle={angle} color={device.config.color} deadzone={device.config.deadzone} selectedButton={selected} onButtonSelect={select} />
        </Suspense>
        <p>Cliquez sur une touche du modèle ou de la liste pour l’inspecter. Un clic ne simule pas une pression matérielle.</p>
        <div className="controller-list">
          <button className="btn" onClick={()=>rotate(angle-20)}>Tourner à gauche</button>
          <button className="btn" onClick={()=>rotate(angle+20)}>Tourner à droite</button>
          <button className="btn" onClick={()=>rotate(0)}>Recentrer la vue</button>
        </div>
        {mappedButtons && live.connected && <div className="routing-preview">
          <small>Entrée physique</small><b>{live.buttons.flatMap((v,i)=>v>.1?[`#${i}`]:[]).join(" + ") || "Au repos"}</b>
          <small>Sortie Xbox prévue pour ce jeu</small><b>{mappedButtons.flatMap((input,i)=>live.buttons[input]>.1?[xbox[i]]:[]).join(" + ") || "Au repos"}</b>
        </div>}
        <div className="test-inspector" aria-label="Entrée inspectée">
          <strong>{label(selected)} · #{selected}</strong>
          <meter min="0" max="1" value={live.buttons[selected] ?? 0} aria-label="Valeur du bouton inspecté" />
          <span>{(live.buttons[selected] ?? 0).toFixed(2)} · {live.pressed[selected] ? 'Appuyé' : 'Relâché'}</span>
        </div>
        <div className="axis-plots">
          {[0,1].map(i=><figure key={i}>
            <svg viewBox="0 0 100 100" role="img" aria-label={`Position brute du stick ${i ? 'droit' : 'gauche'}`}>
              <circle cx="50" cy="50" r="45" fill="#10191e" stroke="#65727a" />
              <path d="M5 50H95M50 5V95" stroke="#65727a" />
              <circle cx={50+(live.axes[i*2] ?? 0)*43} cy={50+(live.axes[i*2+1] ?? 0)*43} r="4" fill={device.config.color} />
            </svg>
            <figcaption>{(live.axes[i*2] ?? 0).toFixed(2)} / {(live.axes[i*2+1] ?? 0).toFixed(2)}</figcaption>
          </figure>)}
        </div>
        <p className="test-axes">Axes bruts : {live.axes.map((v,i)=>`#${i} ${v.toFixed(2)}`).join(' · ') || 'indisponibles'}</p>
      </div>
      <div>
        <h3>Signaux reçus · {live.seen.length} boutons</h3>
        <div className="test-buttons">{live.buttons.map((value,i)=><button key={i} className="test-button" data-pressed={live.pressed[i]} data-seen={live.seen.includes(i)} aria-pressed={selected===i} onClick={()=>select(i)}>
          <strong>{label(i)} <small>#{i}</small></strong><meter min="0" max="1" value={value} aria-label={`Valeur ${label(i)}`} /><span>{value.toFixed(2)} · {live.seen.includes(i) ? 'Reçu' : 'À tester'}</span>
        </button>)}</div>
        <button className="btn" disabled={!live.connected || !device.config.vibration} onClick={async()=>{
          try {
            const p=inputPads().find(p=>p?.connected && p.index===device.index && p.id===device.name);
            const current = controllers.get().pads.find(c=>c.connected && c.index===device.index && c.name===device.name);
            if (!current || reconnect) return;
            const result=await playRumble(current,p,{duration:device.config.rumbleDuration,strongMagnitude:device.config.rumbleStrength/100,weakMagnitude:device.config.rumbleStrength/100},true);
            toast.show(result==='complete' ? 'Commande de vibration terminée — confirmez physiquement la sensation.' : 'Vibration interrompue ou non disponible.');
          } catch(e) { toast.error(`Vibration non disponible. ${String(e)}`); }
        }}>Tester les vibrations</button>
        <h3>Gyroscope / Sixaxis</h3>
        <p>Non exposé par la Gamepad API ni par le pont natif actuel. Aucun test de mouvement n’est possible ici ; cela ne signifie pas que le capteur est défectueux.</p>
        <p className="muted">La rotation du modèle est une vue manuelle, pas une mesure du gyroscope. Batterie et LED matérielles ne sont pas disponibles dans ce test. Les boutons système peuvent être réservés par Windows.</p>
      </div>
    </div>
  </Modal>;
}
