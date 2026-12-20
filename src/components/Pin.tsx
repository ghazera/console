import { useEffect, useState } from "react";
import { Modal } from "./Modal";

import { register, type Request } from "../profileAccess";
export function PinDialog() {
  const [q, set] = useState<Request>(),
    [digits, write] = useState("");
  useEffect(() => {
    register(set);
  }, []);
  if (!q) return null;
  const done = (value: string) => {
    set(undefined);
    write("");
    q.finish(value);
  };
  return (
    <Modal
      className="pin-modal"
      priority={120}
      title={q.title}
      onClose={() => done("")}
    >
      <h2 style={{ textAlign: "center" }}>
        {"● ".repeat(digits.length) + "○ ".repeat(4 - digits.length)}
      </h2>
      <div className="pin-keys">
        {"123456789←0×".split("").map((v) => (
          <button
            className="btn"
            key={v}
            onClick={() => {
              if (v === "×") done("");
              else if (v === "←") write(digits.slice(0, -1));
              else if (digits.length === 3) done(digits + v);
              else write(digits + v);
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </Modal>
  );
}
