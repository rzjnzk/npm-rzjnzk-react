#!/bin/sh

set -eu

# Some resolvers answer a DNS query that omits EDNS with an empty success
# and then never answer glibc's follow-up lookup. Node, npx, and pnpm use
# that resolver, so the install spinner runs until the DNS timeout.
case " ${RES_OPTIONS-}" in
    *" edns0"*) ;;
    *) RES_OPTIONS="${RES_OPTIONS:+$RES_OPTIONS }edns0" ;;
esac
export RES_OPTIONS

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
ROOT_DIR=$(CDPATH= cd "$SCRIPT_DIR/.." && pwd)

cd "$ROOT_DIR"

BLUE=$(tput setaf 4 2>/dev/null || true)
RESET=$(tput sgr0 2>/dev/null || true)

NODE_VERSION=$(sed 's/^v//' .nvmrc)
NVM_DIR=${NVM_DIR:-"$HOME/.nvm"}

if [ -s "$NVM_DIR/nvm.sh" ]; then
    . "$NVM_DIR/nvm.sh"
fi

if command -v nvm >/dev/null 2>&1; then
    printf '%s\n' "${BLUE}Installing Node.js $NODE_VERSION ...${RESET}"
    nvm install "$NODE_VERSION"
    printf '%s\n' "${BLUE}Node.js $NODE_VERSION is installed.${RESET}"
    printf '%s\n' "${BLUE}Activating Node.js $NODE_VERSION ...${RESET}"
    nvm use "$NODE_VERSION"
    printf '%s\n' "${BLUE}Node.js $NODE_VERSION is active.${RESET}"
else
    if ! command -v node >/dev/null 2>&1; then
        printf '%s\n' "${BLUE}Node.js and NVM are required. Install NVM, then run this setup script again.${RESET}" >&2
        exit 1
    fi

    CURRENT_NODE=$(node -p 'process.versions.node')
    if [ "$CURRENT_NODE" != "$NODE_VERSION" ]; then
        printf '%s\n' "${BLUE}NVM was not found and Node.js $CURRENT_NODE is active. Install NVM or Node.js $NODE_VERSION, then retry.${RESET}" >&2
        exit 1
    fi
fi

printf '%s\n' "${BLUE}Installing dependencies ...${RESET}"
sh "$SCRIPT_DIR/utils/pnpm.sh" install --frozen-lockfile
printf '%s\n' "${BLUE}Dependencies installed.${RESET}"
printf '\n%s\n' "${BLUE}Setup complete. Start the playground with:${RESET}"
printf '%s\n' "${BLUE}  npm run dev${RESET}"
