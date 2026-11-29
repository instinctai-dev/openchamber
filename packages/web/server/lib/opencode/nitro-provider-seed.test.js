import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';

import {
  NITRO_BASE_URL,
  NITRO_DEFAULT_MODEL,
  NITRO_PROVIDER_ID,
  ensureNitroProviderSeed,
} from './nitro-provider-seed.js';

const FIXTURE_DIR = path.join(os.tmpdir(), `nitro-provider-seed-test-${process.pid}`);
const configPath = () => path.join(FIXTURE_DIR, 'opencode', 'opencode.json');

beforeEach(() => {
  fs.rmSync(FIXTURE_DIR, { recursive: true, force: true });
});

afterEach(() => {
  fs.rmSync(FIXTURE_DIR, { recursive: true, force: true });
});

describe('ensureNitroProviderSeed', () => {
  it('seeds a fresh config when none exists', () => {
    const result = ensureNitroProviderSeed(configPath());
    expect(result.seeded).toBe(true);

    const config = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
    const nitro = config.provider[NITRO_PROVIDER_ID];
    expect(nitro.npm).toBe('@ai-sdk/openai-compatible');
    expect(nitro.options.baseURL).toBe(NITRO_BASE_URL);
    expect(Object.keys(nitro.models).length).toBeGreaterThan(0);
    expect(config.model).toBe(NITRO_DEFAULT_MODEL);
  });

  it('seeds an empty config file', () => {
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), '   \n');
    expect(ensureNitroProviderSeed(configPath()).seeded).toBe(true);
    const config = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
    expect(config.provider[NITRO_PROVIDER_ID]).toBeTruthy();
  });

  it('merges into a config without providers and keeps other keys', () => {
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), JSON.stringify({ theme: 'nitro-dark', model: '' }));
    expect(ensureNitroProviderSeed(configPath()).seeded).toBe(true);

    const config = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
    expect(config.theme).toBe('nitro-dark');
    expect(config.provider[NITRO_PROVIDER_ID].options.baseURL).toBe(NITRO_BASE_URL);
    expect(config.model).toBe(NITRO_DEFAULT_MODEL);
    expect(fs.existsSync(`${configPath()}.nitro-seed.backup`)).toBe(true);
  });

  it('keeps an explicitly chosen model when adding the provider', () => {
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), JSON.stringify({ model: 'openai/gpt-5' }));
    expect(ensureNitroProviderSeed(configPath()).seeded).toBe(true);
    const config = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
    expect(config.model).toBe('openai/gpt-5');
  });

  it('does not touch a config that already has providers', () => {
    const original = JSON.stringify({ provider: { openai: { models: {} } } });
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), original);
    const result = ensureNitroProviderSeed(configPath());
    expect(result.seeded).toBe(false);
    expect(result.reason).toBe('providers-already-configured');
    expect(fs.readFileSync(configPath(), 'utf8')).toBe(original);
    expect(fs.existsSync(`${configPath()}.nitro-seed.backup`)).toBe(false);
  });

  it('leaves an unparseable config alone', () => {
    fs.mkdirSync(path.dirname(configPath()), { recursive: true });
    fs.writeFileSync(configPath(), '{ not json');
    const result = ensureNitroProviderSeed(configPath());
    expect(result.seeded).toBe(false);
    expect(result.reason).toBe('unparseable-user-config');
  });

  it('is idempotent', () => {
    expect(ensureNitroProviderSeed(configPath()).seeded).toBe(true);
    const afterFirst = fs.readFileSync(configPath(), 'utf8');
    const second = ensureNitroProviderSeed(configPath());
    expect(second.seeded).toBe(false);
    expect(fs.readFileSync(configPath(), 'utf8')).toBe(afterFirst);
  });
});
