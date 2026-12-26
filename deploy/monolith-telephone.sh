#!/usr/bin/env bash
# Monolith pour téléphone, servi par le nginx déjà présent sur un serveur Ubuntu ou Debian.
#   installer ou mettre à jour :  sudo bash monolith-telephone.sh NOM.DU.SITE
#   tout retirer               :  sudo bash monolith-telephone.sh retirer
# N'ajoute qu'un fichier à nginx et un dossier dans /var/www ; les autres sites ne sont pas touchés.
set -euo pipefail
SOURCE="${SOURCE:-https://github.com/ghazera/console/raw/refs/heads/homeconsole-refonte/downloads/Monolith-telephone.tar.gz}"
SOMME="${SOMME:-fbac0b0fb58c063816738bb6b7427aed1d6dfc252bfe42e530e306333909ff69}"
DOSSIER=/var/www/monolith-telephone
CONF=/etc/nginx/conf.d/monolith-telephone.conf
CLES=/etc/monolith-telephone.cles
dire() { printf '\n%s\n' "$*"; }
non() { printf '\nArrêt : %s\n' "$*" >&2; exit 1; }
recharger() { systemctl reload nginx 2>/dev/null || nginx -s reload; }

[ "$(id -u)" = 0 ] || non "à lancer avec sudo."
command -v nginx >/dev/null || non "nginx n'est pas installé directement sur ce serveur."

if [ "${1:-}" = retirer ]; then
  [ ! -f /etc/nginx/xeeron.d/soiree.conf ] || non "La Nuit du Flamant passe par ce site. Retirez-la d'abord : bash soiree.sh retirer"
  # Le certificat n'est retiré que si c'est ce script qui l'a demandé.
  CERTIFICAT=$(sed -n 's/^CERTIFICAT=//p' "$CLES" 2>/dev/null || true)
  rm -f "$CONF" "$CLES"
  rm -rf "$DOSSIER"
  nginx -t -q && recharger
  [ -z "$CERTIFICAT" ] || certbot delete --cert-name "$CERTIFICAT" --non-interactive >/dev/null 2>&1 || true
  dire "Monolith est retiré. Vos autres sites n'ont pas bougé."
  exit 0
fi

NOM="${1:-}"
[[ "$NOM" =~ ^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$ ]] || non "il manque le nom du site."
nginx -t -q 2>/dev/null || non "la configuration nginx actuelle a déjà une erreur. Je n'y touche pas. Voir : nginx -t"
nginx -T 2>/dev/null | grep "include /etc/nginx/conf.d/\*.conf" >/dev/null || non "ce nginx ne lit pas /etc/nginx/conf.d."
if nginx -T 2>/dev/null | awk -v moi="$CONF:" '/^# configuration file /{f=$4; next} f!=moi && !/^[ \t]*#/' | tr '\n' ' ' | grep -oE 'server_name[^;]*;' | tr -s ' \t;' '\n' | grep -Fxi "$NOM" >/dev/null; then
  non "un autre site utilise déjà le nom $NOM."
fi

# --- Ce nom mène-t-il bien ici ? (le serveur se connaît lui-même, il faut donc demander dehors)
if [ -z "${SANS_HTTPS:-}" ]; then
  VUE=$(curl -fsS -m 10 -H 'accept: application/dns-json' "https://1.1.1.1/dns-query?name=$NOM&type=A" 2>/dev/null | grep -oE '"data":"[0-9.]+"' | grep -oE '[0-9.]+' || true)
  ICI=$(hostname -I | tr ' ' '\n')
  if [ -z "$VUE" ]; then non "le nom $NOM n'existe pas sur internet. Rien n'a été changé."; fi
  if ! grep -Fxf <(printf '%s\n' "$ICI" | grep .) <<<"$VUE" >/dev/null; then non "le nom $NOM mène à un autre serveur. Rien n'a été changé."; fi
fi

# --- Ce que répondent les sites déjà là, pour comparer après
temoins() {
  local a
  for a in http://127.0.0.1/ https://127.0.0.1/; do curl -sk -m 15 -o /dev/null -w '%{http_code} ' "$a" || true; done
}
AVANT=$(temoins)

# --- Le jeu
dire "Téléchargement du jeu..."
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
curl -fL --retry 3 --progress-bar -o "$TMP/jeu.tar.gz" "$SOURCE"
echo "$SOMME  $TMP/jeu.tar.gz" | sha256sum -c --quiet - || non "le fichier reçu n'est pas le bon."
mkdir -p "$TMP/jeu" "$DOSSIER/defi"
tar -xzf "$TMP/jeu.tar.gz" -C "$TMP/jeu" --no-same-owner
[ -f "$TMP/jeu/index.html" ] || non "l'archive est incomplète."
chmod -R a+rX "$TMP/jeu"
rm -rf "$DOSSIER/ancien"
[ ! -d "$DOSSIER/jeu" ] || mv "$DOSSIER/jeu" "$DOSSIER/ancien"
mv "$TMP/jeu" "$DOSSIER/jeu"
rm -rf "$DOSSIER/ancien"
chmod a+rx "$DOSSIER" "$DOSSIER/defi"

# --- Le code d'accès : gardé d'une mise à jour à l'autre
CODE=$(sed -n 's/^CODE=//p' "$CLES" 2>/dev/null || true)
JETON=$(sed -n 's/^JETON=//p' "$CLES" 2>/dev/null || true)
CERTIFICAT=$(sed -n 's/^CERTIFICAT=//p' "$CLES" 2>/dev/null || true)
if [ -z "$CODE" ] || [ -z "$JETON" ]; then
  CODE=$(head -c 4000 /dev/urandom | LC_ALL=C tr -dc 'ACDEFHJKMNPRTUVWXY3479' | cut -c1-6)
  JETON=$(head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n')
fi
garder() { (umask 077; printf 'NOM=%s\nCODE=%s\nJETON=%s\nCERTIFICAT=%s\n' "$NOM" "$CODE" "$JETON" "$CERTIFICAT" > "$CLES"); }
garder

# --- Le site
SUR=""
PORT6=""
[ ! -e /proc/net/if_inet6 ] || PORT6=oui
ecrire() {
  local ecoute retour=""
  if [ -n "$SUR" ]; then
    ecoute="listen 443 ssl;"
    [ -z "$PORT6" ] || ecoute="$ecoute listen [::]:443 ssl;"
    ecoute="$ecoute
  ssl_certificate /etc/letsencrypt/live/$NOM/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/$NOM/privkey.pem;"
    retour="
server {
  listen 80;${PORT6:+ listen [::]:80;}
  server_name $NOM;
  location ^~ /.well-known/acme-challenge/ { root $DOSSIER/defi; }
  location / { return 301 https://\$host\$request_uri; }
}"
  else
    ecoute="listen 80;${PORT6:+ listen [::]:80;}"
  fi
  (umask 077; cat > "$CONF" <<FIN
# Monolith pour téléphone. Pour le retirer : bash monolith-telephone.sh retirer
map \$cookie_monolith \$monolith_ouvert { default 0; "$JETON" 1; }
limit_req_zone \$binary_remote_addr zone=monolith_code:1m rate=12r/m;
server {
  $ecoute
  server_name $NOM;
  root $DOSSIER/jeu;
  include /etc/nginx/xeeron.d/*.conf;
  access_log off;
  gzip on;
  gzip_types text/css text/javascript application/javascript;
  add_header X-Robots-Tag "noindex, nofollow";
  location ^~ /.well-known/acme-challenge/ { root $DOSSIER/defi; }
  location = /entrer/$CODE {
    add_header Set-Cookie "monolith=$JETON; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${SUR:+; Secure}";
    add_header Cache-Control "no-store";
    return 302 /;
  }
  location /entrer/ { limit_req zone=monolith_code burst=6 nodelay; limit_req_status 429; try_files /entrer.html =404; add_header Cache-Control "no-store"; }
  location = /entrer.html { internal; add_header Cache-Control "no-store"; }
  location = /manifest.webmanifest { types { } default_type application/manifest+json; }
  location ~ ^/(icon-[0-9]+\\.png|sw\\.js)\$ { add_header Cache-Control "no-cache"; }
  location /assets/ {
    if (\$monolith_ouvert = 0) { return 403; }
    add_header Cache-Control "private, max-age=31536000, immutable";
  }
  location / {
    if (\$monolith_ouvert = 0) { rewrite ^ /entrer.html last; }
    add_header Cache-Control "no-cache";
    add_header X-Monolith "jeu";
    try_files \$uri /index.html;
  }
}$retour
FIN
  )
}
# Rien de cassé ne reste derrière.
revenir() { if [ -f "$TMP/avant.conf" ]; then cp "$TMP/avant.conf" "$CONF"; else rm -f "$CONF"; fi; }
activer() {
  local apres i
  if ! nginx -t -q; then
    revenir
    non "nginx refuse la nouvelle configuration. Elle est retirée, vos sites n'ont pas bougé."
  fi
  recharger
  for i in 1 2 3; do
    sleep 1
    apres=$(temoins)
    [ "$apres" != "$AVANT" ] || return 0
  done
  revenir
  nginx -t -q && recharger
  non "un site déjà là répondait $AVANT et répond maintenant $apres. Tout est remis comme avant."
}
[ ! -f "$CONF" ] || cp "$CONF" "$TMP/avant.conf"
[ ! -f "/etc/letsencrypt/live/$NOM/fullchain.pem" ] || SUR=oui
ecrire
activer

# --- Le cadenas : sans lui le jeu marche, mais sans mémoire hors ligne ni manette
if [ -z "$SUR" ] && [ -z "${SANS_HTTPS:-}" ]; then
  if ! command -v certbot >/dev/null; then
    dire "Installation de certbot, pour le cadenas..."
    DEBIAN_FRONTEND=noninteractive apt-get install -y -qq certbot >/dev/null || true
  fi
  if command -v certbot >/dev/null && certbot certonly --webroot -w "$DOSSIER/defi" -d "$NOM" --cert-name "$NOM" --non-interactive --agree-tos --register-unsafely-without-email --deploy-hook "nginx -s reload"; then
    cp "$CONF" "$TMP/avant.conf"
    CERTIFICAT="$NOM"
    garder
    SUR=oui
    ecrire
    activer
  else
    dire "Pas de cadenas pour l'instant : le jeu s'ouvre quand même en http."
  fi
fi

ADRESSE="http${SUR:+s}://$NOM"
PORT=80
[ -z "$SUR" ] || PORT=443
curl -fsS -m 15 --resolve "$NOM:$PORT:127.0.0.1" "$ADRESSE/" 2>/dev/null | grep 'Code d’accès' >/dev/null || non "le jeu est posé mais ne répond pas encore à $ADRESSE."
dire "C'est prêt."
printf '\n  Adresse : %s\n  Code    : %s\n\n' "$ADRESSE" "$CODE"
