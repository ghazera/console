// Small phrases and turns shared by the menus.
import { controllerLabel } from "../../../controllerIdentity";
import type { Seat } from "../../common/pads";
import type { Entry } from "../sim/save";
import { regionName } from "../ui/text";

export const seatName = (seat: Seat) => (seat.kind === "pad" ? controllerLabel(seat.name) : seat.hand === "mouse" ? "Clavier et souris" : "Clavier, flèches");
export const cycle = <T>(list: readonly T[], value: T) => list[(list.indexOf(value) + 1) % list.length];
export const summary = (e: Entry) => `Jour ${Math.floor(e.day) + 1}, ${regionName(e.region ? 1 : 0)}`;
