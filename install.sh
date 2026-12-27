#!/usr/bin/env bash
# Installs KODEND (Ubuntu, Debian, Chromebook Linux). Safe to run again.
# Anything after it is run as a kodend command: "restore" puts back your own private box.
set -euo pipefail
main() {
  local K; K="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]:-$0}")")" 2>/dev/null && pwd || echo /)"
  export PATH="$HOME/.local/bin:$PATH"
  say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
  local log; log="$(mktemp)"
  try() { local what="$1"; shift; if "$@" >"$log" 2>&1; then echo "✓ $what"; else echo "✗ $what"; tail -3 "$log"; fi; }
  root() { if [ "$(id -u)" = 0 ]; then "$@"; else sudo "$@"; fi; }

  if [ -z "${KODEND_ONLY_FILES:-}" ]; then
    say "Outils"
    if command -v apt-get >/dev/null; then
      root apt-get update -qq || true
      try "outils de base" root env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq curl git gh openssl
      if ! node -e 'process.exit(+process.versions.node.split(".")[0] >= 22 ? 0 : 1)' 2>/dev/null; then
        curl -fsSL https://deb.nodesource.com/setup_22.x -o "$log.node" && root bash "$log.node" >/dev/null 2>&1 || true
        try "Node 22" root apt-get install -y -qq nodejs
      fi
    else echo "Il faut déjà avoir git, gh, openssl et Node 22 sur cette machine."; fi
    command -v claude >/dev/null || try "Claude Code" bash -c 'curl -fsSL https://claude.ai/install.sh | bash'
  fi

  if [ -n "${KODEND_CLONE:-}" ] || [ ! -x "$K/bin/kodend" ]; then
    K="$HOME/kodend"
    [ -d "$K" ] || git clone -q "${KODEND_REPO:-https://github.com/herbyrichardsincorporation-cmd/kodend.git}" "$K"
  fi

  mkdir -p "$HOME/.local/bin" "$HOME/.agents/skills" "$HOME/.claude/skills"
  ln -sfn "$K/bin/kodend" "$HOME/.local/bin/kodend"
  local s d
  for s in "$K"/skills/*/; do
    for d in "$HOME/.agents/skills" "$HOME/.claude/skills"; do
      [ -e "$d/$(basename "$s")" ] || ln -sfn "${s%/}" "$d/$(basename "$s")"
    done
  done
  grep -qs '.local/bin' "$HOME/.bashrc" || echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$HOME/.bashrc"
  rm -f "$log" "$log.node"
  say "KODEND est à bord."
  if [ $# -gt 0 ]; then "$K/bin/kodend" "$@"; else echo "Ouvre un nouveau terminal et tape : kodend"; fi
}
main "$@"
