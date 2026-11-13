import { useEffect, useState } from 'react';
import { navBus } from './navBus';
import { sfx } from './sfx';

const TITLE = 'HOMECONSOLE';
const SUBTITLE = 'SYSTÈME DE JEU';

/**
 * Séquence de démarrage — non skippable : les entrées sont verrouillées
 * dans le bus de navigation pendant toute la séquence (aucune pression
 * n'est rejouée ensuite). 100 % CSS, aucune ressource externe : impossible
 * de bloquer l'application.
 */
export function Boot({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    navBus.lock();
    sfx.boot();
    const t1 = setTimeout(() => setLeaving(true), 2500);
    const t2 = setTimeout(onDone, 3150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      navBus.unlock();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={leaving ? 'boot leaving' : 'boot'}>
      <div className="boot-floor" />
      <div className="boot-halo" />
      <div className="boot-center">
        <div className="boot-logo-wrap">
          <div className="boot-logo">
            <span>◢</span>
          </div>
          <div className="boot-sweep" />
        </div>
        <div className="boot-title">
          {TITLE.split('').map((c, i) => (
            <span key={i} style={{ animationDelay: `${0.55 + i * 0.045}s` }}>
              {c}
            </span>
          ))}
        </div>
        <div className="boot-subtitle" style={{ animationDelay: '1.15s' }}>
          {SUBTITLE}
        </div>
        <div className="boot-bar" style={{ animationDelay: '.9s' }}>
          <div className="boot-fill" />
        </div>
      </div>
      <div className="boot-version">v0.1</div>
    </div>
  );
}
