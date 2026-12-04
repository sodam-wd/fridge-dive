/** Public asset URL that works under the relative Vite base (GitHub Pages sub-path). */
export const asset = (name: string): string => `${import.meta.env.BASE_URL}assets/${name}`;
