import "@fontsource/plus-jakarta-sans/300.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/source-sans-3/300.css";
import "@fontsource/source-sans-3/400.css";
import "flag-icons/css/flag-icons.min.css";

import "../scss/main.scss";
import * as bootstrap from "bootstrap";

import { renderEvents, renderEventCalendar } from "./events.js";
import { renderGallery } from "./gallery.js";
import { renderTaps } from "./taps.js";
import { renderEventDetail } from "./event-detail.js";
import { initBooking } from "./booking.js";
import { renderMenu } from "./barkort.js";
import { renderFood } from "./mad.js";

renderMenu();
initBooking();
renderEventDetail();
renderEvents();
renderFood();
renderEventCalendar();
renderGallery();
renderTaps();