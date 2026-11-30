import photos from "../data/gallery.json";
import { imageUrl } from "./utils.js";

// Slider: en <li> pr billede
function createSlide(photo) {
  return `
    <li class="gallery-slider__item">
      <img class="gallery-slider__photo" src="${imageUrl(`gallery/${photo.file}`)}"
           alt="${photo.alt}" loading="lazy" />
    </li>`;
}

// Mosaic: the column widths repeat in rows of 12 (7+5, 4+4+4, 5+7)
const columnPattern = [7, 5, 4, 4, 4, 5, 7];

function createTile(photo, index) {
  const span = columnPattern[index % columnPattern.length];
  return `
    <div class="col-md-${span}">
      <img class="gallery-grid__photo" src="${imageUrl(`gallery/${photo.file}`)}"
           alt="${photo.alt}" loading="lazy" />
    </div>`;
}

export function renderGallery() {
  document.querySelectorAll("[data-gallery]").forEach((container) => {
    const limit = Number(container.dataset.limit) || photos.length;
    const shown = photos.slice(0, limit);

    container.innerHTML =
      container.dataset.gallery === "slider"
        ? shown.map(createSlide).join("")
        : shown.map(createTile).join("");
  });
}