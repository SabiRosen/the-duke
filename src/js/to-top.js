// Laver en "Til toppen"-knap, som vises, når man har scrollet et stykke ned
export function renderToTop() {
  const knap = document.createElement("a");
  knap.className = "to-top";
  knap.href = "#"; // # fører til toppen af siden
  knap.setAttribute("aria-label", "Til toppen");
  knap.innerHTML = `
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 11L8 5L14 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`;
  document.body.append(knap);

  // Vis knappen efter 400px scroll, skjul den igen oppe ved toppen
  window.addEventListener("scroll", () => {
    knap.classList.toggle("to-top--visible", window.scrollY > 400);
  });
}