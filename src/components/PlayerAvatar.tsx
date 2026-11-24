import {
  AVATAR_COLORS,
  AVATAR_FORMS,
  avatarForm,
  avatarGradient,
} from "../avatars";

export function AvatarMark({ value, name }: { value: number; name: string }) {
  const form = avatarForm(value);
  if (!form) return <>{name.charAt(0).toUpperCase() || "?"}</>;
  return (
    <svg viewBox="0 0 64 64" className="avatar-mark" aria-hidden="true">
      {form === 1 && (
        <g>
          <circle cx="32" cy="32" r="13" fill="currentColor" />
          <g className="avatar-orbit">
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
          className="avatar-wave"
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
  return (
    <div className="avatar-editor">
      <div
        className="profile-avatar-big"
        style={{ background: avatarGradient(value) }}
      >
        <AvatarMark value={value} name={name} />
      </div>
      <div className="avatar-forms">
        {AVATAR_FORMS.map((label, i) => (
          <button
            type="button"
            className="btn"
            key={label}
            aria-pressed={form === i}
            onClick={() => onChange(i * 16 + color)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="avatar-picker">
        {AVATAR_COLORS.map((_, i) => (
          <button
            type="button"
            aria-label={`Couleur ${i + 1}`}
            aria-pressed={color === i}
            className={`avatar-dot ${color === i ? "sel" : ""}`}
            style={{ background: avatarGradient(i) }}
            key={i}
            onClick={() => onChange(form * 16 + i)}
          />
        ))}
      </div>
    </div>
  );
}
