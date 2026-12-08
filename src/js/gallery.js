import photos from "../data/gallery.json";
import { imageUrl } from "./utils.js";

// Slider: en <li> pr. billede (containeren i HTML skal være en <ul>)
function createSlide(photo) {
  return `
    <li class="gallery-slider__item">
      <img class="gallery-slider__photo" src="${imageUrl(`gallery/${photo.file}`)}"
           alt="${photo.alt}" loading="lazy" />
    </li>`;
}

// Mosaik: kolonnebredderne gentages i rækker på 12 (7+5, 4+4+4, 5+7)
const columnPattern = [7, 5, 4, 4, 4, 5, 7];

// Et billede i mosaikken (containeren i HTML skal have class="row")
function createTile(photo, index) {
  // % giver resten ved division, så mønstret starter forfra, når listen er brugt op
  const span = columnPattern[index % columnPattern.length];
  return `
    <div class="col-md-${span}">
      <img class="gallery-grid__photo" src="${imageUrl(`gallery/${photo.file}`)}"
           alt="${photo.alt}" loading="lazy" />
    </div>`;
}

// Fylder alle containere med data-gallery="slider" eller data-gallery="grid"
export function renderGallery() {
  document.querySelectorAll("[data-gallery]").forEach((container) => {
    // Står der data-limit i HTML, vises kun så mange billeder. Ellers vises alle.
    const limit = Number(container.dataset.limit) || photos.length;
    const shown = photos.slice(0, limit);

    if (container.dataset.gallery === "slider") {
      container.innerHTML = shown.map(createSlide).join("");
    } else {
      container.innerHTML = shown.map(createTile).join("");
    }
  });
}