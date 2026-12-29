const IMAGES = import.meta.glob("./images/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
export const image = (n: string) => IMAGES[`./images/${n}.webp`];
