#!/bin/bash
# Pide la key de CARTO Basemaps en una ventana de macOS con candado (campo oculto, como una contraseña),
# la guarda en assets/js/map-config.js y la publica. La key no se muestra en pantalla ni en la terminal.
# Uso: bash scripts/set-carto-key.sh
set -e
cd "$(dirname "$0")/.."
ICON="/System/Library/CoreServices/CoreTypes.bundle/Contents/Resources/LockedIcon.icns"
KEY="$(osascript <<'APPLESCRIPT' 2>/dev/null || true
set iconFile to POSIX file "/System/Library/CoreServices/CoreTypes.bundle/Contents/Resources/LockedIcon.icns"
try
  set r to display dialog "Pega aquí la key de CARTO (empieza con cb1_) y pulsa Guardar." default answer "" with hidden answer with title "glosx.app · Key de CARTO" with icon iconFile buttons {"Cancelar", "Guardar"} default button "Guardar" cancel button "Cancelar"
  return text returned of r
on error
  return ""
end try
APPLESCRIPT
)"
KEY="$(printf '%s' "$KEY" | tr -d '[:space:]')"
KEY="${KEY#*key=}"
if [ -z "$KEY" ]; then
  osascript -e 'display dialog "No se guardó nada (cancelado o vacío)." with title "glosx.app · Key de CARTO" buttons {"OK"} default button "OK"' >/dev/null 2>&1 || true
  exit 1
fi
if ! printf '%s' "$KEY" | grep -Eq '^cb1_[A-Za-z0-9_]{8,}$'; then
  osascript -e 'display dialog "Eso no parece una key de CARTO (tiene que empezar con cb1_). No se guardó nada: vuelve a intentarlo." with title "glosx.app · Key de CARTO" buttons {"OK"} default button "OK" with icon caution' >/dev/null 2>&1 || true
  exit 1
fi
printf "%s\n%s\n%s\n%s\n%s\n" "/*" " * Configuración de los mapas de glosx.app." " * Key de CARTO Basemaps (gratis hasta 1M teselas/mes en uso comercial; restringida a glosx.app)." " */" "window.GLOSX_CARTO_KEY = '$KEY';" > assets/js/map-config.js
unset KEY
git pull -q
git add assets/js/map-config.js
git commit -q -m "config(mapa): key de CARTO"
git push -q 2>/dev/null
osascript -e 'display dialog "Listo: la key de CARTO quedó guardada y publicada en glosx.app. Avísale a Claude." with title "glosx.app · Key de CARTO" buttons {"OK"} default button "OK"' >/dev/null 2>&1 || true
echo "Listo: key de CARTO guardada y publicada."
