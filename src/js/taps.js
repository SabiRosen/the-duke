import taps from "../data/taps.json";
import { imageUrl } from "./utils.js";

function createCard(tap) {
  return `
    <li class="tap-card">
      <img class="tap-card__glass" src="${imageUrl(tap.image)}" alt="" loading="lazy" />
      <div class="tap-card__body">
        <h3 class="tap-card__name">
          ${tap.name} -
          <span class="fi fi-${tap.flag}" role="img" aria-label="${tap.country}"></span>
        </h3>
        <p class="tap-card__text">${tap.abv} - ${tap.description}</p>
      </div>
    </li>`;
}

export function renderTaps() {
  document.querySelectorAll("[data-taps]").forEach((list) => {
    const limit = Number(list.dataset.limit) || taps.length;
    list.innerHTML = taps.slice(0, limit).map(createCard).join("");
  });
}