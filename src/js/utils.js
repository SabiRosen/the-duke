// Finder billeder i src/images — import.meta.glob gør dynamiske JSON-stier synlige for Vite.
const imageModules = import.meta.glob("../images/**/*.{webp,png,jpg,jpeg,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function imageUrl(path) {
  const key = `../images/${path}`;
  return imageModules[key] ?? new URL(key, import.meta.url).href;
}