import { controllers, type Controller } from "../controllers";
import { useEffect, useState } from "react";
import { api, isTauri } from "../api";
import { SettingChoice } from "./SettingControls";
import { toast } from "../toast";
const colors = [
  {value:"#b9ee64",label:"Citron"}, {value:"#2080ff",label:"Bleu"},
  {value:"#ff3040",label:"Rouge"}, {value:"#b040ff",label:"Violet"},
  {value:"#ffffff",label:"Blanc"}, {value:"#000000",label:"Éteinte"},
];
export function ControllerLed({controller}:{controller?:Controller}) {
  const [devices,setDevices]=useState<{path:string;name:string;transport?:string;rumble?:boolean}[]>([]);
  const [colorsByDevice,setColors]=useState<Record<string,string>>({});
  const [error,setError]=useState("");
  const refresh=async()=>{try {setDevices(await api.ledDevices());setError("");}catch(e){setError(String(e));}};
  useEffect(()=>{
    if (!isTauri) return;
    let alive=true;
    void api.ledDevices().then(d=>{if(alive)setDevices(d);}).catch(e=>{if(alive)setError(String(e));});
    return ()=>{alive=false;};
  },[]);
  if (controller) return <section>
    {isTauri ? <>
      <SettingChoice label="Barre lumineuse associée" value={controller.ledPath??""}
        options={[{value:"",label:"Aucune"},...devices.map((d,i)=>({value:d.path,label:`${d.name} · ${d.transport??"USB"} ${i+1}`}))]}
        onChange={async path=>{
          try {
            if(path) await api.setControllerLed(path,[1,3,5].map(i=>parseInt(controller.config.color.slice(i,i+2),16)));
            if(!controller.connected) throw new Error("Manette déconnectée.");
            controllers.attachLed(controller.index,path,devices.find(d=>d.path===path)?.rumble===true);
            if(path) toast.show("Couleur envoyée. Vérifiez la manette choisie.");
          } catch(e) {toast.error(String(e));return false;}
        }}/>
      <button className="btn" onClick={()=>void refresh()}>Actualiser les manettes</button>
      <p className="muted">Choisissez le périphérique physique à associer. La couleur du joueur pilotera sa LED jusqu’à la déconnexion. DualShock 4 : LED et vibrations en USB ou Bluetooth. DualSense : LED USB.</p>
    </> : <p className="muted">Pour appliquer cette couleur aux LED, ouvrez HomeConsole avec npx tauri dev.</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
  return <section><h3>Barre lumineuse</h3>
    <p>DualShock 4 USB/Bluetooth et DualSense USB sous Windows. La couleur du joueur reste indépendante.</p>
    {isTauri && <button className="btn" onClick={()=>void refresh()}>Actualiser les manettes</button>}
    {error && <p role="alert">{error}</p>}
    {!devices.length && <p>Aucune barre compatible détectée. Xbox et DualSense Bluetooth ne sont pas pris en charge ici.</p>}
    {devices.map((d,i)=><SettingChoice key={d.path} label={`${d.name} · ${d.transport??"USB"} ${i+1}`} value={colorsByDevice[d.path]??"unknown"}
      options={[{value:"unknown",label:"Choisir une couleur"},...colors.map(c=>({...c,visual:<span style={{display:"block",width:40,height:40,borderRadius:"50%",background:c.value}}/>}))]}
      onChange={async value=>{if(value==="unknown")return false;try{await api.setControllerLed(d.path,[1,3,5].map(n=>parseInt(value.slice(n,n+2),16)));setColors(c=>({...c,[d.path]:value}));toast.show("Commande envoyée. Vérifiez la barre lumineuse.");}catch(e){toast.error(String(e));return false;}}}/>)}
    <p className="muted">Choix appliqué au périphérique indiqué, sans association automatique. Un jeu, Steam Input ou DS4Windows peut ensuite reprendre la couleur.</p>
  </section>;
}
