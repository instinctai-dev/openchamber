#!/usr/bin/env bash
# Nitro Chamber launcher.
#
# Starts the Nitro Chamber server with a Nitro-only opencode config and data
# directory, so its sessions, agents, skills and provider config stay fully
# separate from a normal opencode CLI running on the same machine.
#
# What it sets (all overridable by exporting the variable first):
#
#   NITRO_HOME            Root of every Nitro-only path below.
#                         Default: ~/.nitro-chamber
#   OPENCODE_CONFIG_DIR   opencode config dir used by Nitro Chamber
#                         (agents, commands, skills, opencode.json).
#                         Default: $NITRO_HOME/opencode-config
#   XDG_CONFIG_HOME       XDG config root for the server and the managed
#                         opencode process it spawns.
#                         Default: $NITRO_HOME/xdg/config
#   XDG_DATA_HOME         XDG data root. opencode stores sessions and auth
#                         under <XDG_DATA_HOME>/opencode, so pointing this at
#                         a Nitro-only root is what separates sessions.
#                         Default: $NITRO_HOME/xdg/data
#   OPENCHAMBER_DATA_DIR  Nitro Chamber's own state (settings, pairings).
#                         Default: $NITRO_HOME/openchamber
#   OPENCHAMBER_PORT      Port for the web server. Default: 3902
#
# A regular opencode CLI keeps using ~/.config/opencode and
# ~/.local/share/opencode, so the two never see each other's sessions.
# Note: provider auth is separate too. Add provider keys in the Nitro
# Chamber UI (or copy auth.json into $XDG_DATA_HOME/opencode/) the first
# time you run it.
#
# Usage:
#   scripts/nitro-chamber.sh            # start the server in the foreground
#   NITRO_HOME=/data/nitro scripts/nitro-chamber.sh
set -euo pipefail

cd "$(dirname "$0")/.."

export NITRO_HOME="${NITRO_HOME:-$HOME/.nitro-chamber}"
export OPENCODE_CONFIG_DIR="${OPENCODE_CONFIG_DIR:-$NITRO_HOME/opencode-config}"
export XDG_CONFIG_HOME="${XDG_CONFIG_HOME:-$NITRO_HOME/xdg/config}"
export XDG_DATA_HOME="${XDG_DATA_HOME:-$NITRO_HOME/xdg/data}"
export OPENCHAMBER_DATA_DIR="${OPENCHAMBER_DATA_DIR:-$NITRO_HOME/openchamber}"
export OPENCHAMBER_PORT="${OPENCHAMBER_PORT:-3902}"

mkdir -p "$OPENCODE_CONFIG_DIR" "$XDG_CONFIG_HOME" "$XDG_DATA_HOME" "$OPENCHAMBER_DATA_DIR"

echo "Nitro Chamber starting with isolated state under: $NITRO_HOME"
echo "  opencode config:  $OPENCODE_CONFIG_DIR"
echo "  opencode data:    $XDG_DATA_HOME/opencode"
echo "  Nitro state:      $OPENCHAMBER_DATA_DIR"
echo "  port:             $OPENCHAMBER_PORT"

cd packages/web
exec bun run dev:server
