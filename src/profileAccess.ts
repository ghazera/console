import { book, record } from "./journal";
import { toast } from "./toast";
export const guest = { id: "guest", avatar: 4, name: "Invité", created_at: 0 };
async function derive(code: string, salt: string) {
  const e = new TextEncoder();
  const k = await crypto.subtle.importKey(
    "raw",
    e.encode(code),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return (
    salt +
    "." +
    btoa(
      String.fromCharCode(
        ...new Uint8Array(
          await crypto.subtle.deriveBits(
            {
              name: "PBKDF2",
              hash: "SHA-256",
              salt: e.encode(salt),
              iterations: 200000,
            },
            k,
            256,
          ),
        ),
      ),
    )
  );
}
export type Request = { title: string; finish: (value: string) => void };
let ask: (q: Request) => void;
export function register(fn: typeof ask) {
  ask = fn;
}
const promptPin = (title: string) =>
  new Promise<string>((finish) => ask({ title, finish }));
let failures = 0,
  wait = 0;
export async function verify(id: string) {
  const { pin } = book(id);
  if (!pin) return true;
  if (Date.now() < wait) {
    toast.error("Veuillez patienter 30 secondes");
    return false;
  }
  const code = await promptPin("Code PIN");
  if (!code) return false;
  if ((await derive(code, pin.split(".")[0])) !== pin) {
    if (++failures >= 4) {
      wait = Date.now() + 30000;
      failures = 0;
    }
    toast.error("Code incorrect");
    return false;
  }
  failures = 0;
  return true;
}
export async function setPin(id: string) {
  if (book(id).pin) {
    if (await verify(id))
      record(id, { pin: "", restricted: false, blocked: [] });
    return;
  }
  const code = await promptPin("Créer un code à quatre chiffres");
  if (!code) return;
  if (code !== (await promptPin("Confirmer le code")))
    return toast.error("Codes différents");
  record(id, { pin: await derive(code, crypto.randomUUID()) });
}
