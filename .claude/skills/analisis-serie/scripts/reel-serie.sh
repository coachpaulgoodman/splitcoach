#!/usr/bin/env bash
# Genera el reel vertical (mp4, 15 s) del análisis de serie, siempre con el mismo diseño.
# Uso: bash reel-serie.sh datos-reel.json salida.mp4 [carpeta_de_trabajo]
# datos-reel.json: {"nombre","serie","prueba","dist","pb","ritmo","reps":[...],"equivale","meta"}
#   opcionales: "frase_reps" y "frase_equivale":["línea 1","línea 2"] (si no van, se arman solas)
set -euo pipefail
DATOS=$(realpath "$1"); OUT=$(realpath -m "$2")
SKILL=$(cd "$(dirname "$0")/.." && pwd)
WORK=${3:-${TMPDIR:-/tmp}/reel-serie}
mkdir -p "$WORK"
# Copia la plantilla a una carpeta de trabajo (node_modules no va en el repo).
cp -r "$SKILL/reel/." "$WORK/"
cd "$WORK"
[ -d node_modules/remotion ] || npm install --no-audit --no-fund --loglevel=error
# Usa el Chromium del sistema si existe (en la nube no hay que descargar uno).
BROWSER=""
for b in /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell; do
  [ -x "$b" ] && BROWSER="--browser-executable=$b" && break
done
npx remotion render ReelSerie "$OUT" --props="$DATOS" --codec=h264 --crf=20 $BROWSER --log=error
echo "Reel listo: $OUT"
