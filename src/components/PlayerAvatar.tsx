import { useState } from "react";
import { illustrations } from "./AvatarIllustrations";
import {
  AVATAR_COLORS,
  AVATAR_COLLECTIONS,
  COLOR_NAMES,
  AVATAR_FORMS,
  avatarForm,
  avatarGradient,
} from "../avatars";

export function AvatarMark({
  value,
  name,
  still = false,
}: {
  value: number;
  name: string;
  still?: boolean;
}) {
  const form = avatarForm(value);
  if (!form) return (
    <span className="portrait-letter" aria-hidden="true">
      {Array.from(name.trim())[0]?.toLocaleUpperCase("fr") || "A"}
    </span>
  );
  return (
    <svg viewBox="0 0 64 64" className="avatar-mark" aria-hidden="true">
      <g className="portrait-body" data-form={AVATAR_FORMS[form]}>
      {form === 1 && (
        <g>
          <circle cx="32" cy="32" r="15" fill="#ffdb95" />
          <path fill="#f58960" d="M17 33q13 6 29-8-4 23-22 19z"/>
          <path fill="none" stroke="#fff1d0" strokeWidth="2" d="M21 27q3-6 10-7"/>
          <g className={still ? undefined : "avatar-orbit"}>
            <ellipse
              cx="32"
              cy="32"
              rx="27"
              ry="10"
              transform="rotate(-28 32 32)"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <circle cx="55" cy="20" r="4" fill="currentColor" />
          </g>
        </g>
      )}
      {form === 2 && (
        <g>
          <path fill="#713744" d="m7 5 19 13h12L57 5l-4 33-21 20-21-20z"/>
          <path fill="#ff8546" d="m10 11 16 8h12l16-8-4 20 7 6-25 20L7 37l7-6z"/>
          <path fill="#ffbd66" d="M16 24l16-8 16 8-16 20z"/>
          <path fill="#ffefd4" d="M8 36q14-5 24 9 10-14 24-9L32 57z"/>
          <path className="portrait-eyes" fill="#19243b" d="m17 29 10 5-4 3zm30 0-10 5 4 3z"/>
          <path fill="#19243b" d="M27 44h10l-5 6z"/>
        </g>
      )}
      {form === 3 && (
        <g
          className={still ? undefined : "avatar-wave"}
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        >
          {[16, 28, 42, 24, 14].map((h, i) => (
            <path
              key={i}
              d={`M${12 + i * 10} ${32 - h / 2}v${h}`}
              style={{ animationDelay: `${i * -0.27}s` }}
            />
          ))}
        </g>
      )}
      {form === 4 && (
        <g fill="currentColor">
          <path d="m32 4 21 25-21 30-21-30z" opacity=".65" />
          <path d="M32 4v55L20 29z" />
          <path d="M20 29h33L32 4z" fill="#8feaff" />
          <path d="M20 29h24L32 59z" fill="#8176fa"/>
          <path className="portrait-light" d="M46 7l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
        </g>
      )}
      {form >= 5 && illustrations[AVATAR_FORMS[form]]}
      </g>
    </svg>
  );
}

export function AvatarPicker({
  value,
  onChange,
  name,
}: {
  value: number;
  onChange: (v: number) => void;
  name: string;
}) {
  const form = avatarForm(value),
    color = value % 16;
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? value;
  const selected = AVATAR_FORMS[form];
  const collections = Object.entries(AVATAR_COLLECTIONS);
  const [collection, setCollection] = useState(
    () => collections.find(([, names]) => names.includes(selected))![0],
  );
  const forms =
    AVATAR_COLLECTIONS[collection as keyof typeof AVATAR_COLLECTIONS];
  return (
    <div className="avatar-studio">
      <div
        className="avatar-preview"
        style={{ background: avatarGradient(shown) }}
      >
        <div key={shown} className="avatar-portrait">
          <AvatarMark value={shown} name={name} />
        </div>
        <div className="avatar-preview-caption">
          <strong>{AVATAR_FORMS[avatarForm(shown)]}</strong>
          <span>{COLOR_NAMES[shown % 16]}</span>
        </div>
      </div>
      <div className="avatar-browser">
        <div
          className="avatar-collections"
          role="group"
          aria-label="Collections d’avatars"
        >
          {collections.map(([label]) => (
            <button
              type="button"
              key={label}
              aria-pressed={collection === label}
              onClick={() => { setCollection(label); setPreview(null); }}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          className="avatar-gallery"
          role="group"
          aria-label={`Avatars · ${collection}`}
        >
          {forms.map((label) => {
            const id = AVATAR_FORMS.indexOf(label) * 16 + color;
            return (
              <button
                key={label}
                type="button"
                className="avatar-tile"
                aria-pressed={selected === label}
                onFocus={() => setPreview(id)}
                onBlur={() => setPreview(null)}
                onClick={() => onChange(id)}
              >
                <span
                  className="avatar-sample"
                  aria-hidden="true"
                  style={{ background: avatarGradient(id) }}
                >
                  <AvatarMark value={id} name={name} still />
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <div className="avatar-color-group">
          <span>Couleur · {COLOR_NAMES[color]}</span>
          <div
            className="avatar-picker"
            role="group"
            aria-label="Couleur de l’avatar"
          >
            {AVATAR_COLORS.map((_, i) => (
              <button
                type="button"
                key={i}
                className={`avatar-dot ${color === i ? "sel" : ""}`}
                aria-label={`Couleur ${i + 1}`}
                title={COLOR_NAMES[i]}
                aria-description={COLOR_NAMES[i]}
                aria-pressed={color === i}
                style={{ background: avatarGradient(i) }}
                onFocus={() => setPreview(form * 16 + i)}
                onBlur={() => setPreview(null)}
                onClick={() => onChange(form * 16 + i)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
