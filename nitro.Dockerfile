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
RUN bun install --frozen-lockfile \
  && bun run build:web

FROM oven/bun:1
WORKDIR /app
COPY --from=build /app /app
ENV NODE_ENV=production \
    OPENCHAMBER_HOST=0.0.0.0
EXPOSE 10000
WORKDIR /app/packages/web
# Render injects PORT; default to 10000 elsewhere. --lan binds 0.0.0.0.
CMD ["sh", "-c", "bun bin/cli.js serve --port ${PORT:-10000} --lan"]
