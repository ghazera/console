import { useState, type CSSProperties } from "react";
import { Modal } from "./Modal";
import { SettingRow } from "./SettingControls";
import { toast } from "../toast";

const palette = [
  ["#ff3040","Rouge"], ["#ff6240","Corail"], ["#ff8000","Orange"], ["#f6c66a","Ambre"],
  ["#ffdf00","Jaune"], ["#b9ee64","Vert aurore"], ["#00ff00","Vert"], ["#00bf70","Émeraude"],
  ["#48ffbf","Menthe"], ["#00d9cb","Turquoise"], ["#00ffff","Cyan"], ["#79bfff","Bleu glacier"],
  ["#2080ff","Bleu"], ["#0000ff","Outremer"], ["#7045ff","Indigo"], ["#b89aff","Violet"],
  ["#da68ff","Orchidée"], ["#ff00be","Fuchsia"], ["#ff8eb0","Rose nébuleuse"], ["#ffe7ce","Ivoire"],
  ["#eeeeee","Blanc doux"], ["#ffffff","Blanc"], ["#000000","Éteinte"],
];
const channels = ["Rouge","Vert","Bleu"];
export function LightbarColor({label,value,note,onChange}: {
  label:string; value?:string; note?:string; onChange:(color:string)=>Promise<boolean | void>;
}) {
  const [open,setOpen]=useState(false);
  const [draft,setDraft]=useState("#ffffff");
  const [busy,setBusy]=useState(false);
  function changeChannel(index:number, channel:number) {
    const offset=1+2*index;
    setDraft(color=>color.slice(0,offset)+Math.max(0,Math.min(255,channel)).toString(16).padStart(2,"0")+color.slice(offset+2));
  }
  return <>
    <SettingRow label={label} note={note} indicator={value && <i className="color-sample" aria-hidden="true" style={{backgroundColor:value}}/>} value={palette.find(([color])=>color===value)?.[1] ?? value ?? "Choisir une couleur"} onClick={()=>{setDraft(value ?? "#ffffff");setOpen(true);}} />
    {open && <Modal title={label} className="lightbar-modal" onClose={()=>{if(!busy)setOpen(false);}} onAction={action=>{
      const node=document.activeElement;
      if(node instanceof HTMLInputElement && node.dataset.channel && (action==="left" || action==="right")){
        changeChannel(Number(node.dataset.channel),Number(node.value)+(action==="right"?1:-1));return true;
      }
    }}>
      <div className="lightbar-preview" style={{"--light": draft} as CSSProperties}>
        <div className="lightbar-housing" aria-hidden="true"><i/></div>
        <div className="lightbar-caption"><strong>{palette.find(([c])=>c===draft)?.[1] ?? "Sur mesure"}</strong><code>{draft.toUpperCase()}</code></div>
      </div>
      <div className="lightbar-palette">{palette.map(([color,name])=>
        <button key={color} aria-label={name} title={name} aria-pressed={draft===color}
          data-nav-initial={color===value || undefined} onClick={()=>setDraft(color)}>
          <i style={{backgroundColor:color}}/>
        </button>)}</div>
      <fieldset className="lightbar-channels"><legend>Ajustement RVB</legend>
        {channels.map((name,i)=>{
          const channel=parseInt(draft.slice(1+i*2,3+i*2),16);
          return <label key={name} style={{"--channel":["#ff676c","#78dfa0","#72adff"][i]} as CSSProperties}>{name}<input type="range" aria-label={name} data-channel={i} min={0} max={255} value={channel}
            onChange={event=>changeChannel(i,Number(event.target.value))}/><output>{channel}</output></label>;
        })}
      </fieldset>
      <div className="panel-actions"><button className="btn" disabled={busy} onClick={()=>setOpen(false)}>Annuler</button>
        <button className="btn accent" disabled={busy} onClick={async()=>{
          setBusy(true);
          try {if(await onChange(draft)!==false)setOpen(false);} catch(e){toast.error(String(e));} finally {setBusy(false);}
        }}>Appliquer</button></div>
    </Modal>}
  </>;
}
