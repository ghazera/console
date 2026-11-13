import { useState } from 'react';
import type { Profile } from './types';
import { useNavHandler } from './navBus';
import { sfx } from './sfx';
import { AVATAR_COLORS, avatarGradient } from './avatars';
import { IconPlus } from './icons';
import { OnscreenKeyboard } from './OnscreenKeyboard';

interface Props {
  profiles: Profile[];
  title: string;
  subtitle: string;
  onSelect: (id: string) => void;
  onCreate: (name: string, avatar: number) => void;
  onCancel?: () => void;
}

type Mode = 'grid' | 'color' | 'name';

/** Écran de sélection de profil façon console : choisir, ou créer en 2 étapes
 *  (couleur d'avatar → nom au clavier virtuel). 100 % manette. */
export function ProfileSelect({ profiles, title, subtitle, onSelect, onCreate, onCancel }: Props) {
  const [mode, setMode] = useState<Mode>(profiles.length === 0 ? 'color' : 'grid');
  const [sel, setSel] = useState(0);
  const [avatar, setAvatar] = useState(0);
  const [name, setName] = useState('');

  const total = profiles.length + 1; // + carte "Nouveau profil"

  const confirmSelect = (i: number) => {
    if (i < profiles.length) {
      sfx.open();
      onSelect(profiles[i].id);
    } else {
      sfx.toggle();
      setMode('color');
    }
  };

  useNavHandler(
    (a) => {
      if (mode === 'name') return; // le clavier virtuel gère (priorité supérieure)
      if (mode === 'color') {
        if (a === 'left') setAvatar((v) => (v + AVATAR_COLORS.length - 1) % AVATAR_COLORS.length);
        else if (a === 'right') setAvatar((v) => (v + 1) % AVATAR_COLORS.length);
        else if (a === 'confirm') {
          sfx.toggle();
          setMode('name');
        } else if (a === 'back') setMode('grid');
        return;
      }
      if (a === 'left') setSel((s) => Math.max(0, s - 1));
      else if (a === 'right') setSel((s) => Math.min(total - 1, s + 1));
      else if (a === 'confirm') confirmSelect(sel);
      else if (a === 'back' && onCancel) onCancel();
    },
    [mode, sel, total, profiles],
    10,
  );

  return (
    <div className="profile-overlay">
      <div className="profile-floor" />
      <div className="profile-box">
        <div className="profile-kicker">{subtitle}</div>
        <h1 className="profile-title">
          {mode === 'color' ? 'Choisis ta couleur' : mode === 'name' ? 'Ton nom' : title}
        </h1>

        {mode === 'color' && (
          <div className="profile-color-step">
            <div className="profile-avatar-big" style={{ background: avatarGradient(avatar) }}>
              {name.trim() ? name.trim().charAt(0).toUpperCase() : '?'}
            </div>
            <div className="avatar-picker">
              {AVATAR_COLORS.map((_, i) => (
                <span
                  key={i}
                  className={`avatar-dot ${i === avatar ? 'sel' : ''}`}
                  style={{ background: avatarGradient(i) }}
                  onClick={() => setAvatar(i)}
                />
              ))}
            </div>
            <p className="profile-step-hint">
              ◄ ► pour choisir · A pour continuer · B pour revenir
            </p>
          </div>
        )}

        {mode === 'name' && (
          <OnscreenKeyboard
            variant="embedded"
            title="Nom du profil"
            value={name}
            maxLength={16}
            onChange={setName}
            onSubmit={(v) => {
              sfx.open();
              onCreate(v, avatar);
            }}
            onCancel={() => setMode('color')}
          />
        )}

        {mode === 'grid' && (
          <div className="profile-grid">
            {profiles.map((p, i) => (
              <div
                key={p.id}
                className={`profile-card ${i === sel ? 'focused' : ''}`}
                onClick={() => confirmSelect(i)}
                onMouseEnter={() => setSel(i)}
              >
                <div className="profile-avatar-big" style={{ background: avatarGradient(p.avatar) }}>
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="profile-name">{p.name}</div>
              </div>
            ))}
            <div
              className={`profile-card add ${sel === profiles.length ? 'focused' : ''}`}
              onClick={() => {
                sfx.toggle();
                setMode('color');
              }}
              onMouseEnter={() => setSel(profiles.length)}
            >
              <div className="profile-avatar-big add">
                <IconPlus size={30} />
              </div>
              <div className="profile-name">Nouveau profil</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
