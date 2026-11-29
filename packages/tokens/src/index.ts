import { brands, defaultBrand, type BrandTokens } from './generated/brands';
import { dimension } from './generated/dimension';

export type { BrandTokens };
export type Dimension = typeof dimension;
export type TextStyle = BrandTokens['typography']['body']['md'];

export { brands, defaultBrand };
export type BrandName = keyof typeof brands;
export const brandNames = Object.keys(brands) as BrandName[];

export { dimension };
