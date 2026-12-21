import { useGameTransition } from "../gameActions";
import { Artwork } from "./Artwork";
import { assetUrl } from "../cover";

export function LaunchTransition() {
  const scene = useGameTransition();
  if (!scene) return null;
  const { game, phase } = scene;
  const duration =
    scene.seconds === undefined
      ? ""
      : scene.seconds < 60
        ? `${scene.seconds} s`
        : `${Math.floor(scene.seconds / 60)} min ${scene.seconds % 60} s`;
  const heading =
    phase === "return"
      ? scene.success
        ? "Session terminée"
        : "Session interrompue"
      : phase === "steam"
        ? "En attente de Steam · vérifiez sa fenêtre"
        : phase === "prepare"
          ? "Préparation des manettes"
          : game.path.startsWith("steam://")
            ? "Démarrage via Steam"
            : game.kind === "emulated"
              ? "Démarrage de l’émulateur"
              : "Démarrage du jeu";
  const hero = assetUrl(game.hero);
  return (
    <aside
      key={scene.serial}
      className={`game-transition ${phase}`}
      role="status"
      aria-live="polite"
    >
      {hero && (
        <img
          className="transition-landscape"
          src={hero}
          alt=""
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
      )}
      <div className="transition-content">
        <Artwork
          src={game.cover}
          title={game.title}
          className="transition-cover"
          eager
        />
        <div>
          <small>{heading}</small>
          <strong>{game.title}</strong>
          {scene.progress && (
            <span>
              {scene.progress.label} · {scene.progress.percent} %
              <progress max={100} value={scene.progress.percent}/>
            </span>
          )}
          {duration && <span>{duration} de jeu</span>}
        </div>
      </div>
    </aside>
  );
}
