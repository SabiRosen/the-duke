import "@fontsource/plus-jakarta-sans/300.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/source-sans-3/300.css";
import "@fontsource/source-sans-3/400.css";
import "flag-icons/css/flag-icons.min.css";

import "../scss/main.scss";
import * as bootstrap from "bootstrap";

import { renderEvents } from "./events.js";

renderEvents();

import { renderGallery } from "./gallery.js";

renderGallery();

import { renderTaps } from "./taps.js";

renderTaps();