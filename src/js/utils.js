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

// I dag som tekst på formen "2026-12-11" (i brugerens egen tidszone)
export function todayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}