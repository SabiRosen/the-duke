import events from "../data/events.json";
import { imageUrl } from "./utils.js";

// Laver "2027-01-20" om til "20 januar, 2027"
function formatLongDate(isoDate) {
  // T12:00:00 sørger for, at tidszoner ikke flytter datoen til dagen før
  const date = new Date(`${isoDate}T12:00:00`);
  const month = date.toLocaleDateString("da-DK", { month: "long" });
  return `${date.getDate()} ${month}, ${date.getFullYear()}`;
}

// Sætter en tekst ind i alle elementer med data-field="navn"
function setText(root, field, value) {
  root.querySelectorAll(`[data-field="${field}"]`).forEach((element) => {
    element.textContent = value;
  });
}

// Laver HTML for én post i en tekstblok
function createEntry(entry) {
  // Er posten bare en tekst, bliver den til et afsnit
  if (typeof entry === "string") return `<p>${entry}</p>`;

  // Ellers er den en overskrift med en punktliste: { title, items }
  const items = entry.items.map((item) => `<li>${item}</li>`).join("");
  return `<div><p><strong>${entry.title}</strong></p><ul>${items}</ul></div>`;
}

// Fylder en tekstblok (data-paragraphs="navn") med alle posterne
function setContent(root, name, entries) {
  const container = root.querySelector(`[data-paragraphs="${name}"]`);

  // Har eventet ingen poster, bruger jeg en tom liste, så koden ikke går i stykker
  const list = entries || [];

  container.innerHTML = list.map(createEntry).join("");

  // Skjuler blokken, hvis der ikke er noget at vise
  container.hidden = list.length === 0;
}

export function renderEventDetail() {
  // Finder eventsiden. På andre sider findes den ikke, så stopper vi her
  const page = document.querySelector("[data-event-detail]");
  if (!page) return;

  // Læser id fra adressen, fx event.html?id=pub-quiz
  const id = new URLSearchParams(window.location.search).get("id");

  // Finder det event i JSON-filen, der har samme id
  const event = events.find((item) => item.id === id);

  // Findes eventet ikke, viser vi en besked og stopper
  if (!event) {
    page.querySelector("[data-event-missing]").hidden = false;
    return;
  }

  // Sætter titlen i browserfanen
  document.title = `${event.title} - The Duke`;

  // Sætter teksterne ind på siden
  setText(page, "title", event.title);
  setText(page, "date", formatLongDate(event.date));
  setText(page, "time", event.time || "");
  setText(page, "intro", event.intro || "");
  setContent(page, "description", event.description);
  setContent(page, "extra", event.extra);

  // Sætter billedet og dets alternative tekst
  const image = page.querySelector("[data-field='image']");
  image.src = imageUrl(event.image);
  image.alt = event.alt || "";

  // Viser indholdet, nu hvor det er udfyldt
  page.querySelector("[data-event-content]").hidden = false;
}