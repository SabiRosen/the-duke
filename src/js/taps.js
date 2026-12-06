import taps from "../data/taps.json";
import { imageUrl } from "./utils.js";

// Laver ét kort. Kopien bruges kun til at få animationen til at løbe i ring
function createCard(tap, isCopy) {
  const copyClass = isCopy ? "tap-card--copy" : "";
  const inert = isCopy ? "inert" : ""; // kopien kan ikke tabbes til og læses ikke op

  return `
    <li class="tap-card ${copyClass}" ${inert}>
      <a class="tap-card__link" href="barkort.html#oel">
        <img class="tap-card__glass" src="${imageUrl(tap.image)}" alt="" loading="lazy" />
        <div class="tap-card__body">
          <h3 class="tap-card__name">
            ${tap.name} -
            <span class="fi fi-${tap.flag}" role="img" aria-label="${tap.country}"></span>
          </h3>
          <p class="tap-card__text">${tap.abv} - ${tap.description}</p>
        </div>
      </a>
    </li>`;
}

export function renderTaps() {
  const list = document.querySelector("[data-taps]");
  if (!list) return; // siden har ikke en hane-liste

  const kort = taps.map((tap) => createCard(tap, false)).join("");
  const kopi = taps.map((tap) => createCard(tap, true)).join("");

  list.innerHTML = kort + kopi;
}