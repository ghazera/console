import { useEffect, useState } from "react";
import { api, isTauri } from "../api";
import { SettingChoice } from "./SettingControls";
import { toast } from "../toast";
const colors = [
  {value:"#b9ee64",label:"Citron"}, {value:"#2080ff",label:"Bleu"},
  {value:"#ff3040",label:"Rouge"}, {value:"#b040ff",label:"Violet"},
  {value:"#ffffff",label:"Blanc"}, {value:"#000000",label:"Éteinte"},
];
export function ControllerLed() {
  const [devices,setDevices]=useState<{path:string;name:string}[]>([]);
  const [colorsByDevice,setColors]=useState<Record<string,string>>({});
  const [error,setError]=useState("");
  const refresh=async()=>{try {setDevices(await api.ledDevices());setError("");}catch(e){setError(String(e));}};
  useEffect(()=>{
    if (!isTauri) return;
    let alive=true;
    void api.ledDevices().then(d=>{if(alive)setDevices(d);}).catch(e=>{if(alive)setError(String(e));});
    return ()=>{alive=false;};
  },[]);
  return <section><h3>Barre lumineuse</h3>
    <p>DualShock 4 et DualSense USB sous Windows. La couleur du joueur reste indépendante.</p>
    {isTauri && <button className="btn" onClick={()=>void refresh()}>Actualiser les manettes USB</button>}
    {error && <p role="alert">{error}</p>}
    {!devices.length && <p>Aucune barre compatible détectée. Bluetooth et Xbox ne sont pas pris en charge ici.</p>}
    {devices.map((d,i)=><SettingChoice key={d.path} label={`${d.name} · USB ${i+1}`} value={colorsByDevice[d.path]??"unknown"}
      options={[{value:"unknown",label:"Choisir une couleur"},...colors.map(c=>({...c,visual:<span style={{display:"block",width:40,height:40,borderRadius:"50%",background:c.value}}/>}))]}
      onChange={async value=>{if(value==="unknown")return false;try{await api.setControllerLed(d.path,[1,3,5].map(n=>parseInt(value.slice(n,n+2),16)));setColors(c=>({...c,[d.path]:value}));toast.show("Commande envoyée. Vérifiez la barre lumineuse.");}catch(e){toast.error(String(e));return false;}}}/>)}
    <p className="muted">Choix appliqué au périphérique indiqué, sans association automatique. Un jeu, Steam Input ou DS4Windows peut ensuite reprendre la couleur.</p>
  </section>;
}
