#!/bin/sh

# Utility for the scripts in the parent directory. Do not run this file
# directly. It selects the Node version from .nvmrc and the pnpm version
# from packageManager, then runs the pnpm arguments it was given.

set -eu

if [ "$#" -eq 0 ]; then
    printf '%s\n' "scripts/utils/pnpm.sh is a helper for the other scripts. Run npm run dev, npm run build, or npm run test." >&2
    exit 1
fi

case " ${RES_OPTIONS-}" in
    *" edns0"*) ;;
    *) RES_OPTIONS="${RES_OPTIONS:+$RES_OPTIONS }edns0" ;;
esac
export RES_OPTIONS

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
ROOT_DIR=$(CDPATH= cd "$SCRIPT_DIR/../.." && pwd)
cd "$ROOT_DIR"

NODE_VERSION=$(sed 's/^v//' .nvmrc)
NVM_DIR=${NVM_DIR:-"$HOME/.nvm"}

if [ -s "$NVM_DIR/nvm.sh" ]; then
    # nvm.sh is a shell function library. It is not a POSIX script.
    # shellcheck disable=SC1091
    . "$NVM_DIR/nvm.sh"
fi

if command -v nvm >/dev/null 2>&1; then
    nvm use --silent "$NODE_VERSION" >/dev/null
elif ! command -v node >/dev/null 2>&1; then
    printf '%s\n' "Node.js and NVM are required. Run npm run setup." >&2
    exit 1
else
    CURRENT_NODE=$(node -p 'process.versions.node')
    if [ "$CURRENT_NODE" != "$NODE_VERSION" ]; then
        printf '%s\n' "Node.js $NODE_VERSION is required. Run npm run setup." >&2
        exit 1
    fi
fi

PNPM_VERSION=$(node -p 'JSON.parse(require("node:fs").readFileSync("package.json", "utf8")).packageManager.split("@").pop()')

if command -v pnpm >/dev/null 2>&1 && [ "$(pnpm --version)" = "$PNPM_VERSION" ]; then
    exec pnpm "$@"
fi

if ! command -v npx >/dev/null 2>&1; then
    printf '%s\n' "npx is required to run pnpm $PNPM_VERSION. Run npm run setup." >&2
    exit 1
fi

exec npx --yes --package="pnpm@$PNPM_VERSION" pnpm "$@"
