// Google-kortet hentes først, når man trykker på knappen.
// Så henter siden ingenting fra Google (og ingen cookies), før man selv beder om det.

// Pladsholderen: et ikon, en knap og en kort forklaring
function createPlaceholder() {
  return `
    <div class="map-embed__placeholder">
      <svg class="map-embed__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
      </svg>
      <button type="button" class="btn btn-primary map-embed__button">Vis kort</button>
      <p class="map-embed__note">Kortet hentes fra Google, som kan sætte cookies.</p>
    </div>`;
}

// Fylder alle bokse med data-map-src med en pladsholder.
// Ved klik skiftes pladsholderen ud med selve kortet.
export function renderMaps() {
  document.querySelectorAll("[data-map-src]").forEach((box) => {
    box.innerHTML = createPlaceholder();

    box.querySelector("button").addEventListener("click", () => {
      box.innerHTML = `
        <iframe class="map-embed__frame" title="${box.dataset.mapTitle}"
          src="${box.dataset.mapSrc}"
          referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;

      // Knappen er væk, så fokus flyttes til kortet (vigtigt for tastaturbrugere)
      box.querySelector("iframe").focus();
    });
  });
}