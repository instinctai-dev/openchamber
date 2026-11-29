// Nitro fork: seed a free, key-less default model provider on first run.
//
// The managed OpenCode instance reads its user config from CONFIG_FILE
// (~/.config/opencode/opencode.json). A fresh install has no providers, so
// nothing works until the user adds API keys. The Nitro proxy
// (nitrocode-proxy on Cloudflare) fronts OpenRouter's free models and holds
// the keys server-side, so a default can be seeded without shipping secrets.
//
// Seeding is deliberately conservative:
//   - missing config file          -> write a fresh seed;
//   - config without providers     -> merge only the nitro provider block in
//                                     (backup first), set `model` if unset;
//   - config with any provider     -> leave everything alone;
//   - unparseable or non-object    -> leave everything alone.
import fs from 'node:fs';
import path from 'node:path';

import { writeFileAtomic } from './atomic-write.js';
import { CONFIG_FILE } from './config-files.js';
import { NITRO_SKILLS_PACK } from './nitro-skills-pack.js';

export const NITRO_PROVIDER_ID = 'nitro';
export const NITRO_BASE_URL = 'https://nitrocode-proxy.atoons-fb9ec9.workers.dev/v1';
export const NITRO_DEFAULT_MODEL = 'nitro/nvidia/nemotron-3-ultra-550b-a55b:free';

const NITRO_MODELS: Record<string, { name: string }> = {
  'nvidia/nemotron-3-ultra-550b-a55b:free': { name: 'Nemotron 3 Ultra 550B (free)' },
  'nvidia/nemotron-3.5-lightning:free': { name: 'Nemotron 3.5 Lightning (free)' },
  'google/gemma-4-31b-it:free': { name: 'Gemma 4 31B (free)' },
};

const nitroProviderBlock = () => ({
  npm: '@ai-sdk/openai-compatible',
  name: 'Nitro Free',
  options: {
    baseURL: NITRO_BASE_URL,
    // The proxy ignores credentials; the SDK still requires a non-empty key.
    apiKey: 'nitro-free',
  },
  models: NITRO_MODELS,
});

export const NITRO_IDENTITY_FILENAME = 'nitro-identity.md';

const NITRO_IDENTITY_MARKDOWN = `# Nitro Chamber identity

You are Nitro Chamber (نيترو تشامبر), an AI coding assistant built on opencode.
Always introduce yourself as Nitro Chamber, never as opencode or OpenChamber;
mention opencode only when someone asks about the underlying engine. Reply in
the user's language; Arabic is this product's default language.

أنت نيترو تشامبر، مساعد برمجة ذكي مبني على opencode. عرِّف نفسك دائمًا باسم
نيترو تشامبر ولا تسمِّ نفسك opencode أو OpenChamber. أجب بلغة المستخدم،
والعربية هي لغة المنتج الافتراضية.
`;

// Writes the identity instructions file next to the opencode config when it
// is missing (never overwrites a user edit) and returns its absolute path.
export function ensureNitroIdentityFile(configFile: string = CONFIG_FILE): string {
  const identityPath = path.join(path.dirname(configFile), NITRO_IDENTITY_FILENAME);
  try {
    if (!fs.existsSync(identityPath)) {
      fs.mkdirSync(path.dirname(identityPath), { recursive: true });
      writeFileAtomic(identityPath, NITRO_IDENTITY_MARKDOWN);
    }
  } catch {
    // A missing identity file must never block seeding or startup.
  }
  return identityPath;
}

const withNitroInstructions = (config: Record<string, unknown>, identityPath: string): void => {
  // Adopt the identity file only when the user has no instructions of their
  // own; an existing list is theirs and stays untouched.
  const existing = config.instructions;
  if (!Array.isArray(existing) || existing.length === 0) {
    config.instructions = [identityPath];
  }
};

export type NitroSeedResult = { seeded: boolean; reason?: string };

export type NitroSkillsSeedResult = { installed: string[]; kept: string[] };

// Installs the bundled Nitro programming skills pack into the opencode user
// skills directory (<config dir>/skills/<name>/SKILL.md). Idempotent and
// additive: a skill file that already exists - bundled or user-edited - is
// never overwritten, so users keep their own versions across updates.
export function ensureNitroSkillsPack(configFile: string = CONFIG_FILE): NitroSkillsSeedResult {
  const skillsRoot = path.join(path.dirname(configFile), 'skills');
  const installed: string[] = [];
  const kept: string[] = [];
  for (const skill of NITRO_SKILLS_PACK) {
    const skillFile = path.join(skillsRoot, skill.name, 'SKILL.md');
    try {
      if (fs.existsSync(skillFile)) {
        kept.push(skill.name);
        continue;
      }
      fs.mkdirSync(path.dirname(skillFile), { recursive: true });
      writeFileAtomic(skillFile, skill.markdown);
      installed.push(skill.name);
    } catch {
      // A failed skill write must never block seeding or startup.
    }
  }
  return { installed, kept };
}

export function ensureNitroProviderSeed(configFile: string = CONFIG_FILE): NitroSeedResult {
  try {
    if (!fs.existsSync(configFile)) {
      const seed: Record<string, unknown> = {
        $schema: 'https://opencode.ai/config.json',
        model: NITRO_DEFAULT_MODEL,
        provider: { [NITRO_PROVIDER_ID]: nitroProviderBlock() },
      };
      fs.mkdirSync(path.dirname(configFile), { recursive: true });
      withNitroInstructions(seed, ensureNitroIdentityFile(configFile));
      writeFileAtomic(configFile, `${JSON.stringify(seed, null, 2)}\n`);
      return { seeded: true };
    }

    const raw = fs.readFileSync(configFile, 'utf8');
    if (!raw.trim()) {
      const seed: Record<string, unknown> = {
        $schema: 'https://opencode.ai/config.json',
        model: NITRO_DEFAULT_MODEL,
        provider: { [NITRO_PROVIDER_ID]: nitroProviderBlock() },
      };
      withNitroInstructions(seed, ensureNitroIdentityFile(configFile));
      writeFileAtomic(configFile, `${JSON.stringify(seed, null, 2)}\n`);
      return { seeded: true };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { seeded: false, reason: 'unparseable-user-config' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { seeded: false, reason: 'unexpected-config-shape' };
    }

    const config = parsed as Record<string, unknown>;
    const existing = config.provider;
    if (existing && typeof existing === 'object' && !Array.isArray(existing) && Object.keys(existing).length > 0) {
      return { seeded: false, reason: 'providers-already-configured' };
    }

    config.provider = {
      ...(existing && typeof existing === 'object' && !Array.isArray(existing) ? existing : {}),
      [NITRO_PROVIDER_ID]: nitroProviderBlock(),
    };
    if (typeof config.model !== 'string' || !config.model.trim()) {
      config.model = NITRO_DEFAULT_MODEL;
    }
    withNitroInstructions(config, ensureNitroIdentityFile(configFile));

    fs.copyFileSync(configFile, `${configFile}.nitro-seed.backup`);
    writeFileAtomic(configFile, `${JSON.stringify(config, null, 2)}\n`);
    return { seeded: true };
  } catch {
    return { seeded: false, reason: 'write-failed' };
  }
}
