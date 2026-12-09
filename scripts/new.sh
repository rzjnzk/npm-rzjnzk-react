#!/bin/sh

set -eu

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
ROOT_DIR=$(CDPATH= cd "$SCRIPT_DIR/.." && pwd)
TEMPLATE_DIR="$SCRIPT_DIR/templates/component"

cd "$ROOT_DIR"

BLUE=$(tput setaf 4 2>/dev/null || true)
RESET=$(tput sgr0 2>/dev/null || true)

say()
{
    printf '%s\n' "${BLUE}$1${RESET}"
}

fail()
{
    printf '%s\n' "${BLUE}$1${RESET}" >&2
    exit 1
}

if [ "$#" -gt 1 ]; then
    fail "Pass one component name: npm run new react-alert-dialog"
fi

if [ "$#" -eq 1 ]; then
    RAW=$1
else
    if [ ! -t 0 ]; then
        fail "Pass a component name: npm run new react-alert-dialog"
    fi

    printf '%s' "${BLUE}Component name (kebab-case, for example react-alert-dialog): ${RESET}"
    read -r RAW || RAW=
    printf '\n'
fi

RAW=$(printf '%s' "$RAW" | tr -d '\r' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')

if [ -z "$RAW" ]; then
    fail "A component name is required. Example: npm run new react-alert-dialog"
fi

# The typed name is the package directory. Include react- in that name when
# the package should use the React namespace. A leading react- is omitted
# from the component identifier, so react-alert-dialog exports AlertDialog.
SLUG=$RAW

case "$SLUG" in
    *[!a-z0-9-]*)
        fail "Use lowercase kebab-case, such as react-alert-dialog."
        ;;
esac

case "$SLUG" in
    -*|*-|*--*)
        fail "Use lowercase kebab-case, such as react-alert-dialog."
        ;;
esac

REST=$SLUG
while [ -n "$REST" ]; do
    SEGMENT=${REST%%-*}
    case "$SEGMENT" in
        [a-z]*[a-z0-9]|[a-z]) ;;
        *)
            fail "Each word must start with a letter, such as react-alert-dialog."
            ;;
    esac

    if [ "$REST" = "$SEGMENT" ]; then
        break
    fi

    REST=${REST#*-}
done

COMPONENT_SLUG=$SLUG
case "$SLUG" in
    react-*)
        COMPONENT_SLUG=${SLUG#react-}
        ;;
esac

if [ -z "$COMPONENT_SLUG" ]; then
    fail "Use a kebab-case name such as react-alert-dialog."
fi

COMPONENT=$(printf '%s' "$COMPONENT_SLUG" | awk -F- '{
    out = ""
    for(i = 1; i <= NF; i++)
    {
        out = out toupper(substr($i, 1, 1)) substr($i, 2)
    }
    print out
}')

DIR=$SLUG
PACKAGE="@rzjnzk/$DIR"
DEST="$ROOT_DIR/packages/$DIR"

if [ -e "$DEST" ]; then
    fail "$DEST already exists."
fi

if [ ! -f "$TEMPLATE_DIR/package.json" ]; then
    fail "Component template is missing at $TEMPLATE_DIR."
fi

say "Creating $DEST ($PACKAGE) ..."

mkdir -p "$DEST/src"

render()
{
    sed \
        -e "s|__SLUG__|$SLUG|g" \
        -e "s|__DIR__|$DIR|g" \
        -e "s|__PACKAGE__|$PACKAGE|g" \
        -e "s|__COMPONENT__|$COMPONENT|g" \
        "$1" > "$2"
}

render "$TEMPLATE_DIR/package.json" "$DEST/package.json"
render "$TEMPLATE_DIR/README.md" "$DEST/README.md"
render "$TEMPLATE_DIR/src/index.js" "$DEST/src/index.js"
render "$TEMPLATE_DIR/src/__COMPONENT__.jsx" "$DEST/src/$COMPONENT.jsx"
render "$TEMPLATE_DIR/src/__COMPONENT__.module.scss" "$DEST/src/$COMPONENT.module.scss"

say "Installing workspace dependencies ..."
sh "$SCRIPT_DIR/utils/pnpm.sh" install
say "Workspace dependencies are installed."

printf '\n%s\n' "${BLUE}Created $PACKAGE${RESET}"
printf '%s\n' "${BLUE}  packages/$DIR${RESET}"
printf '%s\n' "${BLUE}  component $COMPONENT${RESET}"
printf '%s\n' "${BLUE}  playground route /$DIR${RESET}"
printf '%s\n' "${BLUE}Version is 0.0.0. A minor changeset publishes 0.1.0.${RESET}"
