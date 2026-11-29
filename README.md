# Nitro Chamber

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Nitro APK](https://github.com/instinctai-dev/openchamber/actions/workflows/nitro-apk.yml/badge.svg)](https://github.com/instinctai-dev/openchamber/actions/workflows/nitro-apk.yml)
[![Latest debug release](https://img.shields.io/github/v/release/instinctai-dev/openchamber?include_prereleases&label=apk)](https://github.com/instinctai-dev/openchamber/releases)

**Nitro Chamber is an open-source workspace for running and reviewing AI coding work on desktop, web, and Android.** It is a fork of [OpenChamber](https://github.com/openchamber/openchamber), rebranded and reworked for a fast, zero-setup start.

I am Nitro Chamber, built on opencode.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/references/nitro/nitro-en-dark.png"><img src="docs/references/nitro/nitro-en-light.png" alt="Nitro Chamber, English light theme"></picture>

<details>
<summary>More screenshots</summary>

![Nitro dark theme](docs/references/nitro/nitro-en-dark.png)
![Arabic light theme, the default](docs/references/nitro/nitro-light.png)
![Arabic dark theme](docs/references/nitro/nitro-dark.png)
![Red send action](docs/references/nitro/nitro-send.png)

</details>

## What makes Nitro Chamber different

Everything OpenChamber ships, plus:

### Zero-setup start with free models

On first run, Nitro Chamber seeds a **free, key-less provider** into the OpenCode configuration, so the first prompt works immediately. No account, no API key. Your own providers and keys still take priority; the seed only fills an empty configuration.

### Arabic by default

The interface defaults to **Arabic with full right-to-left layout**, in both the light and dark Nitro themes. Any language you pick in settings is remembered and wins over the default.

### Nitro light and dark themes

A custom theme pair in the Nitro palette, with a **red send action** that lights up when you have something to send. Theme tests enforce 4.5:1 contrast on every color pairing.

### A skills pack out of the box

Ten review-and-craft skills install on first run into the OpenCode skills directory: code-review, debug-systematic, write-tests, refactor-safely, explain-code, commit-changes, api-design, security-review, performance-check, and docs-writer. Skills you create or edit are never overwritten by an update.

### Android app from CI

Every push to the app sources builds a debug APK in GitHub Actions and publishes it as a prerelease, so the latest build is always one download away. See [Building the Android app](#building-the-android-app) below.

## What Nitro Chamber can do

Inherited from OpenChamber:

- **Session Goals** — give a session a finish line; the agent keeps working until it completes, gets blocked, or hits your limit.
- **Multi-run and Fusion** — run the same task on up to five models, then pick or combine the best result.
- **Changes Walkthrough** — an AI-guided tour of a large diff, grouped and ordered so the change makes sense.
- **Preview** — open your app beside the conversation and point at an element to send the agent its screenshot, styles, and errors.
- **GitHub context** — start sessions from issues and pull requests, send failed checks back to the agent, merge from the app.
- **Integrations** — a catalog of external services, plus Linear.
- **Private Relay** — pair a device with a QR code and connect end-to-end encrypted, with no open ports. LAN, tunnels, and SSH also supported.
- **Desktop, web/PWA, VS Code, iOS, and Android** — same projects and sessions everywhere.

## Getting started

### Run the server on your PC

Needs [Bun](https://bun.sh) (`curl -fsSL https://bun.sh/install | bash`).

```bash
git clone https://github.com/instinctai-dev/openchamber.git
cd openchamber
bun install
bun run dev
```

Then open the printed local address in a browser. To connect the Android app: start a session on the PC, open the connection/QR dialog from the app, and scan the code - the phone pairs over LAN, no account needed. The first run seeds the free key-less model provider and the Nitro skills pack, so the first prompt works immediately.

### Run beside the opencode CLI (separate sessions)

Use the launcher script instead of `bun run dev`:

```bash
scripts/nitro-chamber.sh
```

It starts the server with a Nitro-only opencode config and data directory, so Nitro Chamber's sessions, agents, skills and provider config never mix with a normal `opencode` CLI running on the same machine. Everything lives under `~/.nitro-chamber` (override with `NITRO_HOME`):

| Variable | Default | What it isolates |
| --- | --- | --- |
| `OPENCODE_CONFIG_DIR` | `~/.nitro-chamber/opencode-config` | opencode agents, commands, skills, `opencode.json` |
| `XDG_DATA_HOME` | `~/.nitro-chamber/xdg/data` | opencode sessions and auth (`<dir>/opencode`) |
| `XDG_CONFIG_HOME` | `~/.nitro-chamber/xdg/config` | XDG config for the server and managed opencode |
| `OPENCHAMBER_DATA_DIR` | `~/.nitro-chamber/openchamber` | Nitro Chamber settings and device pairings |
| `OPENCHAMBER_PORT` | `3902` | web server port |

The managed opencode process inherits these variables, which is what keeps its sessions in the Nitro-only data dir; a regular opencode CLI keeps using `~/.config/opencode` and `~/.local/share/opencode`. Provider auth is separate too: add keys in the Nitro Chamber UI, or copy `auth.json` into `~/.nitro-chamber/xdg/data/opencode/`. The seeded free Nitro provider needs no key and works on first run either way.

Memory: the server plus its managed opencode process use roughly 600-650 MB RSS together, and a normal opencode CLI adds a few hundred MB more, so running both side by side fits in about 1-1.2 GB. On a 2 GB machine that is workable, but avoid builds or a heavy browser at the same time.

### Free hosted server (Render)

A free always-on server you can open in a browser and pair the APK to, no credit card required:

1. Sign up at [render.com](https://render.com) (email or GitHub login).
2. New -> Blueprint, pick this repo. Render reads [render.yaml](render.yaml) and builds [nitro.Dockerfile](nitro.Dockerfile).
3. When prompted, set `OPENCHAMBER_UI_PASSWORD` - this password gates the web UI and device pairing. Keep it secret.
4. Open the `onrender.com` URL, log in with that password, and pair the APK from the QR dialog.

Free-tier limits to know: 512 MB RAM (light use is fine, very heavy sessions can run out of memory), the service sleeps after ~15 minutes idle (the first request after idle waits ~30-60 seconds while it wakes), and the disk is ephemeral, so sessions and settings reset on redeploy. For a bigger free machine, Oracle Cloud Always Free (4 ARM cores, 24 GB RAM) works but asks for a card at signup.

### Android app

Download `nitro-chamber-debug.apk` from the [latest release](https://github.com/instinctai-dev/openchamber/releases) and install it on your phone.

The app is a client: it connects to a running Nitro Chamber server (on your machine, over LAN, or through a tunnel/relay). Start the server first, then connect from the app.

## Building the Android app

### In CI (recommended)

The workflow [.github/workflows/nitro-apk.yml](.github/workflows/nitro-apk.yml) runs on every push that touches `packages/mobile`, `packages/web`, or `packages/ui`, and on manual dispatch. It:

1. Sets up Java 21 and the Android SDK (compileSdk 36) on `ubuntu-latest`.
2. Installs dependencies with Bun and runs `bun run mobile:build:android:debug` (Vite build of the web UI, Capacitor sync, Gradle assembleDebug).
3. Uploads the APK as a workflow artifact and publishes a prerelease named `nitro-debug-r<run>` with `nitro-chamber-debug.apk` attached.

Only the newest run builds at a time; a new push cancels the run in flight.

### Locally

```bash
bun install
bun run mobile:build:android:debug
```

You need a JDK and the Android SDK installed locally (see `packages/mobile`).

## Credits and license

Nitro Chamber is a fork of [OpenChamber](https://github.com/openchamber/openchamber), which is built on [opencode](https://opencode.ai). The Nitro rebranding, themes, seed defaults, skills pack, and CI workflow live in this fork.

Released under the [MIT License](LICENSE). OpenChamber and its upstream projects retain their original copyrights.
