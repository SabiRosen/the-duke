import "@fontsource/plus-jakarta-sans/300.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/source-sans-3/300.css";
import "@fontsource/source-sans-3/400.css";

import "../scss/main.scss";
import "bootstrap/js/dist/collapse"; // styrer burgermenu og accordion

import { renderEvents, renderEventCalendar } from "./events.js";
import { renderGallery } from "./gallery.js";
import { renderTaps } from "./taps.js";
import { renderEventDetail } from "./event-detail.js";
import { initBooking } from "./booking.js";
import { renderMenu } from "./barkort.js";
import { renderFood } from "./mad.js";
import { renderToTop } from "./to-top.js";
import { renderMaps } from "./map.js";

renderMaps();
renderToTop();
renderMenu();
initBooking();
renderEventDetail();
renderEvents();
renderFood();
renderEventCalendar();
renderGallery();
renderTaps();


// Fjern hero-videoen helt, hvis besøgeren har slået bevægelse fra (sparer også data)
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelector(".hero__video")?.remove();
}