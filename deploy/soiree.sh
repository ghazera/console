#!/usr/bin/env bash
# La Nuit du Flamant, posée à côté de Monolith sur le même serveur : https://NOM/soiree
#   installer ou mettre à jour :  sudo bash soiree.sh
#   tout retirer               :  sudo bash soiree.sh retirer
# Ajoute un dossier dans /var/www, un petit programme (Python, déjà présent) et une ligne au site de
# Monolith. Les autres sites ne sont pas touchés, et tout est remis comme avant si l'un d'eux change.
set -euo pipefail
SOURCE="${SOURCE:-https://github.com/ghazera/console/raw/refs/heads/homeconsole-refonte/downloads/Nuit-du-Flamant.tar.gz}"
MORCEAUX="${MORCEAUX:-4}"
SOMME="${SOMME:-5e6a600a5a49075164cc0f64f5d02c6990d06ff78d736d1fcf35262111fe4544}"
DOSSIER=/var/www/soiree
MONOLITH=/etc/nginx/conf.d/monolith-telephone.conf
PLUS=/etc/nginx/xeeron.d
CONF=$PLUS/soiree.conf
SERVICE=/etc/systemd/system/soiree-relais.service
LIGNE="  include $PLUS/*.conf;"
dire() { printf '\n%s\n' "$*"; }
non() { printf '\nArrêt : %s\n' "$*" >&2; exit 1; }
recharger() { systemctl reload nginx 2>/dev/null || nginx -s reload; }

[ "$(id -u)" = 0 ] || non "à lancer avec sudo."
command -v nginx >/dev/null || non "nginx n'est pas installé directement sur ce serveur."

if [ "${1:-}" = retirer ]; then
  systemctl disable --now soiree-relais >/dev/null 2>&1 || true
  rm -f "$SERVICE" "$CONF"
  systemctl daemon-reload 2>/dev/null || true
  [ ! -f "$MONOLITH" ] || sed -i "\|^$LIGNE\$|d" "$MONOLITH"
  rmdir "$PLUS" 2>/dev/null || true
  rm -rf "$DOSSIER"
  nginx -t -q && recharger
  dire "La Nuit du Flamant est retirée. Monolith et vos autres sites n'ont pas bougé."
  exit 0
fi

# --- Avant de toucher à quoi que ce soit
command -v systemctl >/dev/null || non "ce serveur n'a pas systemd."
python3 -c 'import sys; sys.exit(sys.version_info < (3, 9))' 2>/dev/null || non "il faut Python 3.9 ou plus récent."
[ -f "$MONOLITH" ] || non "Monolith n'est pas installé ici. Lancez d'abord monolith-telephone.sh."
nginx -t -q 2>/dev/null || non "la configuration nginx actuelle a déjà une erreur. Je n'y touche pas. Voir : nginx -t"
NOM=$(sed -n 's/^  server_name \(.*\);$/\1/p' "$MONOLITH" | head -1)
[ -n "$NOM" ] || non "je ne trouve pas le nom du site de Monolith."
SUR=""
! grep -q 'listen 443 ssl' "$MONOLITH" || SUR=oui
[ -n "$SUR" ] || [ -n "${SANS_HTTPS:-}" ] || non "ce site n'a pas encore de cadenas, et les téléphones en ont besoin. Relancez monolith-telephone.sh."

temoins() {
  local a
  for a in http://127.0.0.1/ https://127.0.0.1/; do curl -sk -m 15 -o /dev/null -w '%{http_code} ' "$a" || true; done
  curl -sk --noproxy '*' -m 15 -o /dev/null -w '%{http_code} ' --resolve "$NOM:443:127.0.0.1" --resolve "$NOM:80:127.0.0.1" "http${SUR:+s}://$NOM/" || true
}
AVANT=$(temoins)

# --- Le jeu
dire "Téléchargement du jeu..."
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
# Trop gros pour un seul fichier : il arrive en morceaux, que l'on recolle.
for n in $(seq "$MORCEAUX"); do
  curl -fL --retry 3 --progress-bar -o "$TMP/morceau.$n" "$SOURCE.$n"
  cat "$TMP/morceau.$n" >> "$TMP/jeu.tar.gz" && rm "$TMP/morceau.$n"
done
echo "$SOMME  $TMP/jeu.tar.gz" | sha256sum -c --quiet - || non "le fichier reçu n'est pas le bon."
mkdir -p "$TMP/jeu" "$DOSSIER"
tar -xzf "$TMP/jeu.tar.gz" -C "$TMP/jeu" --no-same-owner
{ [ -f "$TMP/jeu/soiree/index.html" ] && [ -f "$TMP/jeu/relais.py" ]; } || non "l'archive est incomplète."
chmod -R a+rX "$TMP/jeu"

# --- Une porte libre pour le relais, gardée d'une mise à jour à l'autre
PORT=$(sed -n 's|^ExecStart=.*relais\.py \([0-9]*\)$|\1|p' "$SERVICE" 2>/dev/null || true)
if [ -z "$PORT" ]; then
  for PORT in 8791 8792 8793 8794 8795 ""; do
    [ -n "$PORT" ] || non "aucune porte libre entre 8791 et 8795."
    (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null || break
  done
fi

# --- Tout remettre comme avant, si besoin
for f in "$MONOLITH" "$CONF" "$SERVICE"; do [ ! -f "$f" ] || cp "$f" "$TMP/$(basename "$f").avant"; done
revenir() {
  local f
  for f in "$MONOLITH" "$CONF" "$SERVICE"; do
    if [ -f "$TMP/$(basename "$f").avant" ]; then cat "$TMP/$(basename "$f").avant" > "$f"; else rm -f "$f"; fi
  done
  if [ -f "$TMP/$(basename "$SERVICE").avant" ]; then
    if [ -d "$DOSSIER/ancien" ]; then rm -rf "$DOSSIER/jeu"; mv "$DOSSIER/ancien" "$DOSSIER/jeu"; fi
    systemctl daemon-reload
    systemctl restart soiree-relais || true
  else
    # Première fois : il ne reste rien du tout.
    systemctl disable --now soiree-relais >/dev/null 2>&1 || true
    systemctl daemon-reload
    rmdir "$PLUS" 2>/dev/null || true
    rm -rf "$DOSSIER"
  fi
  nginx -t -q 2>/dev/null && recharger
}
rm -rf "$DOSSIER/ancien"
[ ! -d "$DOSSIER/jeu" ] || mv "$DOSSIER/jeu" "$DOSSIER/ancien"
mv "$TMP/jeu" "$DOSSIER/jeu"
chmod a+rx "$DOSSIER"

# --- Le relais : il ne garde rien, n'écoute que ce serveur, et n'a droit à rien d'autre
cat > "$SERVICE" <<FIN
[Unit]
Description=La Nuit du Flamant, entre le mur et les telephones
After=network.target
[Service]
ExecStart=/usr/bin/env python3 -I $DOSSIER/jeu/relais.py $PORT
Restart=on-failure
RestartSec=2
DynamicUser=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictAddressFamilies=AF_INET AF_UNIX
RestrictNamespaces=yes
LockPersonality=yes
CapabilityBoundingSet=
SystemCallArchitectures=native
IPAddressDeny=any
IPAddressAllow=localhost
MemoryMax=160M
TasksMax=32
[Install]
WantedBy=multi-user.target
FIN
systemctl daemon-reload
systemctl enable soiree-relais >/dev/null 2>&1
systemctl restart soiree-relais
for i in 1 2 3 4 5 6 7 8 9 10 ""; do
  [ -n "$i" ] || { revenir; non "le relais ne démarre pas. Tout est remis comme avant. Voir : journalctl -u soiree-relais -n 20"; }
  sleep 0.5
  ! (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null || break
done

# --- Une ligne chez Monolith, et l'adresse /soiree
mkdir -p "$PLUS"
cat > "$CONF" <<FIN
# La Nuit du Flamant. Pour la retirer : bash soiree.sh retirer
location = /soiree { add_header Cache-Control "no-store"; return 302 http${SUR:+s}://\$host/soiree/; }
location = /soiree/ws {
  proxy_pass http://127.0.0.1:$PORT;
  proxy_http_version 1.1;
  proxy_set_header Upgrade \$http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host \$host;
  proxy_read_timeout 1h;
  proxy_send_timeout 1h;
  proxy_buffering off;
}
location ^~ /soiree/s/ { root $DOSSIER/jeu; add_header Cache-Control "public, max-age=31536000, immutable"; }
location = /soiree/ { root $DOSSIER/jeu; try_files /soiree/index.html =404; add_header Cache-Control "no-cache"; add_header X-Robots-Tag "noindex, nofollow"; }
location ^~ /soiree/ { root $DOSSIER/jeu; try_files \$uri \$uri.html =404; add_header Cache-Control "no-cache"; add_header X-Robots-Tag "noindex, nofollow"; add_header Referrer-Policy "no-referrer"; }
FIN
grep -qxF "$LIGNE" "$MONOLITH" || sed -i "s|^  root /var/www/monolith-telephone/jeu;\$|&\n$LIGNE|" "$MONOLITH"
grep -qxF "$LIGNE" "$MONOLITH" || { revenir; non "je ne reconnais pas le site de Monolith. Rien n'a changé."; }
nginx -t -q || { revenir; non "nginx refuse la nouvelle configuration. Tout est remis comme avant."; }
recharger
for i in 1 2 3 ""; do
  [ -n "$i" ] || { revenir; non "un site déjà là répondait $AVANT et répond maintenant $APRES. Tout est remis comme avant."; }
  sleep 1
  APRES=$(temoins)
  [ "$APRES" != "$AVANT" ] || break
done

# --- Est-ce que ça répond vraiment, de bout en bout ?
ADRESSE="http${SUR:+s}://$NOM/soiree"
vu() { curl -sk --noproxy '*' -m 15 --resolve "$NOM:443:127.0.0.1" --resolve "$NOM:80:127.0.0.1" "$@"; }
vu "$ADRESSE/" | grep -q 'La Nuit du Flamant' || { revenir; non "la page ne répond pas. Tout est remis comme avant."; }
LIEN=$(vu -o /dev/null -w '%{http_code}' --http1.1 -m 3 -H 'Upgrade: websocket' -H 'Connection: Upgrade' -H 'Sec-WebSocket-Version: 13' -H 'Sec-WebSocket-Key: AAAAAAAAAAAAAAAAAAAAAA==' "$ADRESSE/ws?salle=verification&jeton=verification" || true)
[ "$LIEN" = 101 ] || { revenir; non "le lien avec les téléphones ne passe pas ($LIEN). Tout est remis comme avant."; }
VOIX=$(cd "$DOSSIER/jeu/soiree/s" && ls voix-*-000.bin)
[ "$(vu "$ADRESSE/s/$VOIX" | wc -c)" = "$(wc -c < "$DOSSIER/jeu/soiree/s/$VOIX")" ] || { revenir; non "la voix de Marcel n'arrive pas entière. Tout est remis comme avant."; }
[ "$(vu -o /dev/null -w '%{http_code}' "$ADRESSE/sw.js")$(vu -o /dev/null -w '%{http_code}' "$ADRESSE/manette.json")" = 200200 ] || { revenir; non "l'application pour téléphone ne répond pas. Tout est remis comme avant."; }
rm -rf "$DOSSIER/ancien"
dire "C'est prêt."
printf '\n  Sur le vidéoprojecteur : %s\n  Sur les téléphones     : visez le carré affiché au mur\n  Pour garder l’appli    : sur le téléphone, « Installer l’appli »\n\n' "$ADRESSE"
