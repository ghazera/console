import { useNativeDevices } from "../nativeControllers";
import { Medal } from "./Medal";
import { controllerLabel } from "../controllerIdentity";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { invoke } from "@tauri-apps/api/core";
import { isTauri } from "../api";
import { useControllers } from "../controllers";
import { sourceFor } from "../gameControllerRoutes";
import { notify, type Notice } from "../journal";
import { IconGamepad, IconStar, IconInfo } from "../icons";
import type { Game, NativeGamepad } from "../types";
import { toast } from "../toast";

import { scan } from "../gameDiscovery";
let devices: NativeGamepad[] = [];
const watchers = new Set<() => void>();
function watch(fn: () => void) {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
}
export function Pulse({ games, active }: { games: Game[]; active: boolean }) {
  const { pads } = useControllers();
  const hid = useNativeDevices();
  const latest = useRef(hid);
  useEffect(() => { latest.current = hid; }, [hid]);
  const signature = JSON.stringify(
    pads.filter((v) => v.connected).map((v) => [v.index, v.player]),
  );
  const prior = useRef(new Map<number, number>()),
    low = useRef(new Set<number>());
  const [item, show] = useState<Notice>();
  useEffect(() => {
    let timer: number;
    function receive(e: Event) {
      show((e as CustomEvent<Notice>).detail);
      clearTimeout(timer);
      timer = window.setTimeout(() => show(undefined), 3400);
    }
    window.addEventListener("xeeron:notice", receive);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("xeeron:notice", receive);
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    const refresh = () => void scan(games).catch(() => {});
    const timer = setTimeout(refresh, 2000),
      interval = setInterval(refresh, 240000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [active, games]);
  useEffect(() => {
    const players = pads.filter((p) => p.connected);
    const current = new Map(players.map((v) => [v.index, v.player]));
    for (const [i, n] of prior.current)
      if (!current.has(i)) {
        notify("Manette J" + n + " déconnectée", "out");
        low.current.delete(i);
      }
    for (const [i, n] of current)
      if (!prior.current.has(i)) notify("Manette J" + n + " connectée", "in");
    prior.current = current;
    if (!isTauri || !current.size) return;
    let live = true;
    async function poll() {
      const list = await invoke<NativeGamepad[]>("get_native_gamepads").catch(
        () => null,
      );
      if (!live) return;
      if (Array.isArray(list)) {
        devices = list;
        watchers.forEach((f) => f());
      }
      for (const p of players) {
        const source = readSource(p, devices, players);
        const power = latest.current.devices.find(d => d.path === p.nativePath)?.power ?? devices.find((v) => v.id === source)?.power;
        if (
          power?.state === "discharging" &&
          power.percent != null &&
          power.percent <= 15
        ) {
          if (!low.current.has(p.index))
            notify(
              "Batterie faible · J" + p.player + " · " + power.percent + " %",
              "battery",
            );
          low.current.add(p.index);
        } else if (power?.percent && power.percent > 20)
          low.current.delete(p.index);
      }
    }
    void poll();
    const interval = setInterval(poll, 15000);
    return () => {
      live = false;
      clearInterval(interval);
    };
  }, [signature, pads]);
  if (!item) return null;
  const Icon =
    item.type === "award"
      ? IconStar
      : ["in", "out", "battery"].includes(item.type)
        ? IconGamepad
        : IconInfo;
  return (
    <aside key={item.time} className={"pulse-toast " + item.type} role="status">
      {item.trophy ? <Medal name={item.trophy} won /> : <Icon size={28} />}
      {item.message}
    </aside>
  );
}
function readSource(...args: Parameters<typeof sourceFor>) {
  try {
    return sourceFor(...args);
  } catch {
    const [player, inventory, players] = args;
    const inputs = inventory.filter((v) => v.is_connected);
    if (
      players.length === 1 &&
      inputs.length === 1 &&
      !player.config.disableAutoAssociation &&
      player.gameSource === undefined
    )
      return inputs[0].id;
    return undefined;
  }
}
export function PadStatus({
  full = false,
  onHost,
}: {
  full?: boolean;
  onHost?: (index: number, player: number) => void;
}) {
  const list = useSyncExternalStore(watch, () => devices);
  const hid = useNativeDevices();
  const { pads, host } = useControllers();
  const players = pads
    .filter((v) => v.connected)
    .sort((a, b) => a.player - b.player);
  const unassigned = onHost && players.some(p => !p.nativePath && p.association !== "off")
    ? hid.devices.filter(d => d.vendor === 0x054c && d.led && !players.some(p => p.nativePath === d.path))
    : [];
  // Keep the host in the compact two-player display even when J3 or J4 takes over.
  const visible = full ? players : players.slice(0, 2);
  const primary = players.find((p) => p.index === host);
  if (primary && !visible.includes(primary)) visible[1] = primary;
  if (!players.length && onHost) return null;
  if (!players.length)
    return full ? (
      <span>Aucune manette connectée</span>
    ) : (
      <IconGamepad size={20} />
    );
  return (
    <span
      className={
        "pad-status " + (full ? "full" : "") + (onHost ? " host-actions" : "")
      }
    >
      {visible.map((p) => {
        const source = readSource(p, list, players);
        const power = hid.devices.find(d => d.path === p.nativePath)?.power ?? list.find((v) => v.id === source)?.power;
        const pct =
          power?.percent != null && power.percent >= 0 && power.percent <= 100
            ? power.percent
            : null;
        const battery =
          power?.state === "wired"
            ? "USB"
            : power?.state === "charged"
              ? "100%"
              : pct !== null
                ? (power?.state === "charging" ? "⚡" : "") + pct + "%"
                : full
                  ? "Batterie indisponible"
                  : "—";
        if (onHost) {
          const current = p.index === host;
          const status = (
            <>
              <IconGamepad />
              <span>
                J{p.player} · {controllerLabel(p.name)}
              </span>
              <b
                data-low={
                  pct !== null && pct <= 20 && power?.state !== "charging"
                }
              >
                {battery}
              </b>
            </>
          );
          if (current)
            return (
              <span className="quick-pad" key={p.index}>
                {status}
                <small>Hôte</small>
              </span>
            );
          return (
            <button
              key={p.index}
              className="quick-pad"
              aria-label={"Définir J" + p.player + " comme hôte"}
              title={"Définir J" + p.player + " comme hôte"}
              onClick={() => onHost(p.index, p.player)}
            >
              {status}
              <small>Passer hôte</small>
            </button>
          );
        }
        return (
          <span
            key={p.index}
            data-host={(p.index === host && players.length > 1) || undefined}
            title={p.name + (p.index === host ? " · Hôte des menus" : "")}
          >
            <IconGamepad size={17} /> J{p.player}{" "}
            {full && controllerLabel(p.name)} <b>{battery}</b>
          </span>
        );
      })}
      {unassigned.length > 0 && (
        <span className="quick-unpaired">
          {unassigned.map(d => (
            <span key={d.path}>
              {d.name} · {d.transport}
              <b>{d.power?.state === "charged" ? "100%" : d.power?.percent != null ? d.power.percent + "%" : "—"}</b>
            </span>
          ))}
          <small>Maintenez L3 + R3 sur une seule manette pour l’associer à son joueur.</small>
        </span>
      )}
      {!full && players.length > 2 && "+" + (players.length - 2)}
    </span>
  );
}
export function PerformancePanel({
  id,
  home,
}: {
  id: string;
  home: () => void;
}) {
  const [stats, set] = useState("");
  useEffect(() => {
    let last: { total: number; idle: number } | undefined;
    async function poll() {
      const v = await invoke<{ memory: number; total: number; idle: number }>(
        "system_metrics",
      ).catch(() => null);
      if (!v?.total) return;
      const cpu =
        last && last.total < v.total
          ? Math.round(
              100 * (1 - (v.idle - last.idle) / (v.total - last.total)),
            ) + " %"
          : "…";
      set("CPU " + cpu + "   ·   RAM " + v.memory + " %");
      last = v;
    }
    void poll();
    const timer = setInterval(poll, 1800);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <div className="perf">
        {stats} <PadStatus />
      </div>
      <div className="toolbar-x">
        {["down", "up", "mute", "capture"].map((key, i) => (
          <button
            key={key}
            className="btn"
            onClick={() =>
              void invoke("system_key", { id, key }).catch((e) =>
                toast.error(String(e)),
              )
            }
          >
            {["Volume −", "Volume +", "Muet", "Capture et reprise"][i]}
          </button>
        ))}
        <button className="btn" onClick={home}>
          Accueil
        </button>
      </div>
    </>
  );
}
