import type { Theme } from '@/types/theme';
import { presetThemes } from './presets';
import { withPrColors } from './prColors';
import { requireTheme } from '../definition';
import flexokiLightRaw from './flexoki-light.json';
import flexokiDarkRaw from './flexoki-dark.json';
import openchamberLightRaw from './openchamber-light.json';
import openchamberDarkRaw from './openchamber-dark.json';
import nitroLightRaw from './nitro-light.json';
import nitroDarkRaw from './nitro-dark.json';

const flexokiLightTheme = withPrColors(requireTheme(flexokiLightRaw));
const flexokiDarkTheme = withPrColors(requireTheme(flexokiDarkRaw));
const openchamberLightTheme = withPrColors(requireTheme(openchamberLightRaw));
const openchamberDarkTheme = withPrColors(requireTheme(openchamberDarkRaw));
const nitroLightTheme = withPrColors(requireTheme(nitroLightRaw));
const nitroDarkTheme = withPrColors(requireTheme(nitroDarkRaw));

export const DEFAULT_LIGHT_THEME_ID = 'nitro-light' as const;
export const DEFAULT_DARK_THEME_ID = 'nitro-dark' as const;

export const themes: Theme[] = [
  nitroLightTheme,
  nitroDarkTheme,
  openchamberLightTheme,
  openchamberDarkTheme,
  flexokiLightTheme,
  flexokiDarkTheme,
  ...presetThemes.filter(
    (theme) => theme.metadata.id !== 'openchamber-light' && theme.metadata.id !== 'openchamber-dark',
  ),
];

export function resolveThemeId(id: string): string {
  return id === 'app-light' ? 'flexoki-light' :
    id === 'app-dark' ? 'flexoki-dark' :
    // Stored pre-rebrand selections resolve to their Nitro successors.
    id === 'openchamber-light' ? 'nitro-light' :
    id === 'openchamber-dark' ? 'nitro-dark' :
    id;
}

export function getThemeById(id: string): Theme | undefined {
  return themes.find(theme => theme.metadata.id === resolveThemeId(id));
}

export function getDefaultTheme(prefersDark: boolean): Theme {
  const variant: Theme['metadata']['variant'] = prefersDark ? 'dark' : 'light';

  const defaultId = prefersDark ? DEFAULT_DARK_THEME_ID : DEFAULT_LIGHT_THEME_ID;
  const defaultTheme = getThemeById(defaultId);
  if (defaultTheme && defaultTheme.metadata.variant === variant) {
    return defaultTheme;
  }

  return themes.find((theme) => theme.metadata.variant === variant) ?? themes[0] ?? flexokiLightTheme;
}
