import events from "../data/events.json";
import { imageUrl } from "./utils.js";

// Turns "2027-01-20" into "20 januar, 2027"
function formatLongDate(isoDate) {
  const date = new Date(`${isoDate}T12:00:00`);
  const month = date.toLocaleDateString("da-DK", { month: "long" });
  return `${date.getDate()} ${month}, ${date.getFullYear()}`;
}

// Fills every element marked data-field="name" with a text
function setText(root, field, value) {
  root.querySelectorAll(`[data-field="${field}"]`).forEach((element) => {
    element.textContent = value;
  });
}

// Builds the content of a text area. An entry is either a string (a paragraph)
// or an object { title, items } (a heading with a bullet list)
function setContent(root, name, entries = []) {
  const container = root.querySelector(`[data-paragraphs="${name}"]`);

  container.replaceChildren(
    ...entries.map((entry) => {
      if (typeof entry === "string") {
        const p = document.createElement("p");
        p.textContent = entry;
        return p;
      }

      const block = document.createElement("div");

      const heading = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = entry.title;
      heading.append(strong);

      const list = document.createElement("ul");
      entry.items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        list.append(li);
      });

      block.append(heading, list);
      return block;
    })
  );
  container.hidden = entries.length === 0;
}

export function renderEventDetail() {
  const page = document.querySelector("[data-event-detail]");
  if (!page) return;

  const id = new URLSearchParams(window.location.search).get("id");
  const event = events.find((item) => item.id === id);

  if (!event) {
    page.querySelector("[data-event-missing]").hidden = false;
    return;
  }

  document.title = `${event.title} - The Duke`;

  setText(page, "title", event.title);
  setText(page, "date", formatLongDate(event.date));
  setText(page, "time", event.time ?? "");
  setText(page, "intro", event.intro ?? "");
  setContent(page, "description", event.description);
  setContent(page, "extra", event.extra);

  const image = page.querySelector("[data-field='image']");
  image.src = imageUrl(event.image);
  image.alt = event.alt ?? "";

  page.querySelector("[data-event-content]").hidden = false;
}