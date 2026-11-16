import { api } from "./api";
import { controllers, type Controller } from "./controllers";
import { toast } from "./toast";
export async function setControllerColor(controller:Controller,color:string) {
  try {
    const path=controller.ledPath;
    if(path) await api.setControllerLed(path,[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)));
    if (!controller.connected || controller.ledPath !== path) return false;
    return controllers.update(controller.index,{color});
  } catch(e) { toast.error(`Couleur non appliquée : ${String(e)}`); return false; }
}
