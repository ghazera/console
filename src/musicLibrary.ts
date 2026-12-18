import { useSyncExternalStore } from "react";
import { toast } from "./toast";

// Store file copies, never paths or temporary object URLs. IndexedDB returns
// Blob handles without decoding the entire library into memory.
export type Song = { id: string; title: string; file: File };
let songs: Song[] = [];
type TrackInfo = Pick<Song, "id" | "title">;
let playing: TrackInfo | null = null;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
const notify = () => listeners.forEach(fn => fn());
export const getSongs = () => songs;
export const useSongs = () => useSyncExternalStore(subscribe, getSongs);
export const usePlaying = () => useSyncExternalStore(subscribe, () => playing);
export function nowPlaying(track: TrackInfo | null) {
  if (playing?.id === track?.id) return;
  playing = track;
  notify();
}
export const selectSong = (id?: string) =>
  window.dispatchEvent(new CustomEvent("xeeron:track", { detail: id }));

let database: Promise<IDBDatabase> | undefined;
function openLibrary() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("xeeron.music", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("tracks", {keyPath: "id"});
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  return database;
}
async function update(write?: (store: IDBObjectStore) => void) {
  const db = await openLibrary();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("tracks", write ? "readwrite" : "readonly");
    const store = tx.objectStore("tracks");
    tx.onabort = () => reject(tx.error);
    write?.(store);
    const all = store.getAll();
    tx.oncomplete = () => {
      songs = (all.result as Song[]).sort((a,b) => a.title.localeCompare(b.title, "fr", {numeric:true}));
      notify();
      resolve();
    };
  });
}
let loading: Promise<void> | undefined;
export function loadSongs() {
  loading ??= update().catch(() => {
    loading = undefined;
    database = undefined;
    toast.error("Bibliothèque musicale locale inaccessible.");
  });
  return loading;
}
export async function importSongs(files: File[]) {
  await loadSongs();
  const added = new Map<string, Song>();
  const known = new Set(songs.map(s => s.id));
  for (const file of files) {
    if (!file.size || !/\.(mp3|wav|flac|ogg|opus|m4a|aac|webm)$/i.test(file.name)) continue;
    const id = file.name + ":" + file.size + ":" + file.lastModified;
    if (!known.has(id)) added.set(id, {id, title: file.name.replace(/\.[^.]+$/, ""), file});
  }
  if (added.size) await update(store => added.forEach(song => store.put(song)));
  return added.size;
}
export const removeSong = (id: string) => update(store => store.delete(id));
