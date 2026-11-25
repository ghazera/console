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
  if (!form) return <>{name.charAt(0).toUpperCase() || "A"}</>;
  return (
    <svg viewBox="0 0 64 64" className="avatar-mark" aria-hidden="true">
      {form === 1 && (
        <g>
          <circle cx="32" cy="32" r="13" fill="currentColor" />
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
        <g fill="currentColor">
          <path d="M8 9 29 20h6L56 9l-4 30-20 17-20-17z" />
          <path
            fill="#202b42"
            d="m17 32 10 4-4 4zm30 0-10 4 4 4zM27 46h10l-5 5z"
          />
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
          <path d="M20 29h33L32 4z" opacity=".7" />
        </g>
      )}
      {form >= 5 && (
        <g
          className={
            !still &&
            ["Baleine", "Fusée", "Fantôme", "Papillon", "Satellite"].includes(
              AVATAR_FORMS[form],
            )
              ? "avatar-float"
              : undefined
          }
        >
          {illustrations[AVATAR_FORMS[form]]}
        </g>
      )}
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
        style={{ background: avatarGradient(value) }}
      >
        <div className="avatar-portrait">
          <AvatarMark value={value} name={name} />
        </div>
        <div className="avatar-preview-caption">
          <strong>{selected}</strong>
          <span>{COLOR_NAMES[color]}</span>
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
              onClick={() => setCollection(label)}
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
          <span>Couleur</span>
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
                onClick={() => onChange(form * 16 + i)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
