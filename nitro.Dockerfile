# Nitro Chamber server, all-in-one image for free container hosts (Render, ...).
# Builds the web UI + server, then runs `bun bin/cli.js serve` from packages/web.
#
# Required environment at runtime:
#   OPENCHAMBER_UI_PASSWORD  password for the web UI and pairing (set it, never commit it)
# Optional:
#   OPENCHAMBER_PORT         listen port (Render injects PORT; defaults to 10000 here)
#
# Note: free tiers usually have ephemeral disks - sessions and settings under
# OPENCHAMBER_DATA_DIR are lost on redeploy unless you attach a persistent disk.

FROM oven/bun:1 AS build
WORKDIR /app
COPY . .
# The vite UI build needs more memory than free-tier build containers allow
# (Render caps builds at 8 GB and it still overflowed), so the UI is built in
# GitHub Actions (see .github/workflows/nitro-server-dist.yml) and downloaded
# here as a rolling release asset. Only bun install runs in this image.
RUN bun install --frozen-lockfile \
  && bun -e "const r = await fetch('https://github.com/instinctai-dev/openchamber/releases/download/nitro-server-dist/nitro-server-web.tar.gz'); if (!r.ok) throw new Error('bundle download failed: ' + r.status); await Bun.write('/tmp/bundle.tar.gz', await r.arrayBuffer());" \
  && tar -xzf /tmp/bundle.tar.gz -C packages/web \
  && rm /tmp/bundle.tar.gz

FROM oven/bun:1
# The server runs under bun, which cannot launch the bundled node variant of
# opencode-server, so it resolves the opencode CLI from PATH. Install it
# globally; in the oven/bun:1 image bun's global bin dir IS /usr/local/bin,
# which is already on PATH, so no extra linking (a symlink into the same dir
# is self-referential and breaks the binary).
RUN bun install -g --trust @opencode/cli@2.4.2 \
  && GB="$(bun pm -g bin)" && echo "global bin dir: $GB" && ls -la "$GB" \
  && command -v opencode && opencode --version
WORKDIR /app
COPY --from=build /app /app
ENV NODE_ENV=production \
    OPENCHAMBER_HOST=0.0.0.0
EXPOSE 10000
WORKDIR /app/packages/web
# Render injects PORT; default to 10000 elsewhere. --lan binds 0.0.0.0.
# --foreground: the CLI daemonizes by default, and the container's main
# process exiting makes the host kill the instance before the port is seen.
CMD ["sh", "-c", "bun --smol bin/cli.js serve --foreground --port ${PORT:-10000} --lan"]
