#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# One-time local browser setup for the e2e suite - NO sudo required.
#
#   yarn e2e:setup
#
# `npx playwright install --with-deps` needs sudo for the system libraries,
# which WSL and locked-down machines don't have. This does the same job in
# user space:
#   1. downloads the Chromium build that matches @playwright/test;
#   2. downloads any missing shared libraries with `apt-get download` (no root)
#      and unpacks them with `dpkg-deb -x` into a cache OUTSIDE /tmp, so a
#      reboot doesn't wipe them;
#   3. records that library path in .env.e2e as E2E_LD_LIBRARY_PATH, which
#      playwright.config.js hands to the browser process.
#
# Safe to re-run: it only fetches what is still missing. CI needs none of this
# (it runs in Playwright's Docker image).
# ---------------------------------------------------------------------------
set -euo pipefail

cd "$(dirname "$0")/../.."          # repo root
CACHE="${E2E_CACHE_DIR:-$HOME/.cache/usb-e2e}"
LIBS="$CACHE/libs/usr/lib/x86_64-linux-gnu"
DEBS="$CACHE/debs"
mkdir -p "$DEBS" "$CACHE/libs"

echo "==> 1/3 Chromium matching @playwright/test"
npx playwright install chromium

CHROME=$(node -e "console.log(require('playwright-core').chromium.executablePath())")
SHELL_BIN=$(ls -d "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | sort -V | tail -1 || true)

missing_libs() {
  for bin in "$CHROME" ${SHELL_BIN:+"$SHELL_BIN"}; do
    LD_LIBRARY_PATH="$LIBS" ldd "$bin" 2>/dev/null | awk '/not found/ {print $1}'
  done | sort -u
}

echo "==> 2/3 System libraries"
if [ -z "$(missing_libs)" ]; then
  echo "    nothing missing"
else
  echo "    missing: $(missing_libs | tr '\n' ' ')"
  # Chromium's usual runtime deps. Ubuntu 24.04+ renamed several with a t64
  # suffix, so each name is tried plain first, then with t64.
  PKGS=(libnspr4 libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2
        libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1
        libasound2 libpango-1.0-0 libcairo2 libatspi2.0-0 libxshmfence1)
  (
    cd "$DEBS"
    for pkg in "${PKGS[@]}"; do
      ls "${pkg}"_*.deb "${pkg}t64"_*.deb >/dev/null 2>&1 && continue
      apt-get download "$pkg" >/dev/null 2>&1 \
        || apt-get download "${pkg}t64" >/dev/null 2>&1 \
        || echo "    (could not download $pkg - may be fine if it isn't needed)"
    done
  )
  for deb in "$DEBS"/*.deb; do dpkg-deb -x "$deb" "$CACHE/libs"; done

  STILL=$(missing_libs)
  if [ -n "$STILL" ]; then
    echo "!!  still missing: $(echo "$STILL" | tr '\n' ' ')"
    echo "    find the package with: apt-cache search <libname>, add it to PKGS above."
    exit 1
  fi
  echo "    all libraries resolved"
fi

echo "==> 3/3 .env.e2e"
[ -f .env.e2e ] || cp .env.e2e.example .env.e2e
set_env() {   # set_env KEY VALUE - replace the line if present, else append
  if grep -q "^$1=" .env.e2e; then
    python3 - "$1" "$2" <<'PY'
import sys, re
key, val = sys.argv[1], sys.argv[2]
p = '.env.e2e'
s = open(p).read()
s = re.sub(rf'^{re.escape(key)}=.*$', f'{key}={val}', s, flags=re.M)
open(p, 'w').write(s)
PY
  else
    printf '%s=%s\n' "$1" "$2" >> .env.e2e
  fi
}
set_env E2E_LD_LIBRARY_PATH "$LIBS"
# The matching browser is installed now, so any old override is unnecessary.
set_env E2E_CHROMIUM_PATH ""
echo "    E2E_LD_LIBRARY_PATH=$LIBS"

echo
echo "Done. Fill in E2E_USER / E2E_PASSWORD in .env.e2e if you haven't, then: yarn e2e"
