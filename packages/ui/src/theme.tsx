import { brands, defaultBrand, dimension, type BrandName, type BrandTokens, type Dimension } from '@wanderly/tokens';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

export type Theme = BrandTokens & { brand: BrandName; dimension: Dimension };

const ThemeContext = createContext<Theme | null>(null);

// Brand fonts without Cyrillic letters, and the closest loaded font that has them.
const CYRILLIC_FONTS: Record<string, string> = { InstrumentSans: 'Inter' };

/** Swaps fontFamily values like "InstrumentSans_500Medium" for "Inter_500Medium", keeping the weight. */
function withCyrillicFonts<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withCyrillicFonts) as T;
  if (!value || typeof value !== 'object') return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === 'fontFamily' && typeof v === 'string') {
      const [family, weight] = v.split('_');
      out[k] = CYRILLIC_FONTS[family] && weight ? `${CYRILLIC_FONTS[family]}_${weight}` : v;
    } else out[k] = withCyrillicFonts(v);
  }
  return out as T;
}

export function ThemeProvider({
  brand = defaultBrand,
  cyrillic = false,
  children,
}: {
  brand?: BrandName;
  /** Use fonts that have Cyrillic letters (e.g. for Russian). */
  cyrillic?: boolean;
  children: ReactNode;
}) {
  const theme = useMemo<Theme>(() => {
    const tokens = brands[brand];
    return { ...tokens, typography: cyrillic ? withCyrillicFonts(tokens.typography) : tokens.typography, brand, dimension };
  }, [brand, cyrillic]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme() must be used inside <ThemeProvider>.');
  return theme;
}
