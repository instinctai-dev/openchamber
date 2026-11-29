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
# Render's free build caps at 8 GB and vite under bun would grow past it
# (bun ignores NODE_OPTIONS heap caps), so build steps run directly with
# `bun --smol` for the vite build instead of `bun run build:web` (whose
# script hard-codes a 6 GB NODE_OPTIONS that bun does not enforce anyway).
RUN bun install --frozen-lockfile \
  && cd packages/web \
  && bun run build:server \
  && bun --smol x vite build

FROM oven/bun:1
WORKDIR /app
COPY --from=build /app /app
ENV NODE_ENV=production \
    OPENCHAMBER_HOST=0.0.0.0
EXPOSE 10000
WORKDIR /app/packages/web
# Render injects PORT; default to 10000 elsewhere. --lan binds 0.0.0.0.
CMD ["sh", "-c", "bun --smol bin/cli.js serve --port ${PORT:-10000} --lan"]
