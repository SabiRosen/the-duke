import events from "../data/events.json";
import { imageUrl } from "./utils.js";

const PAGE_SIZE = 6;   // how many events each "Indlæs flere" click reveals

// Turns "2026-12-12" into "12 dec"
export function formatDate(isoDate) {
  return new Date(`${isoDate}T12:00:00`)
    .toLocaleDateString("da-DK", { day: "numeric", month: "short" })
    .replace(/\./g, "");
}

// Turns "2026-12-12" into "december"
function formatMonth(isoDate) {
  return new Date(`${isoDate}T12:00:00`)
    .toLocaleDateString("da-DK", { month: "long" });
}

// Only events from today onward, nearest first
export function getUpcoming() {
  const today = new Date().toISOString().slice(0, 10);

  return events
    .filter((event) => event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Home page: the scrolling row ----------
function createCard(event) {
  return `
    <li class="event-card">
      <a class="event-card__link" href="event.html?id=${event.id}">
        <img class="event-card__image" src="${imageUrl(event.image)}" alt="" />
        <div class="event-card__body">
          <time class="event-card__date" datetime="${event.date}">${formatDate(event.date)}</time>
          <h3 class="event-card__title">${event.title}</h3>
        </div>
      </a>
    </li>`;
}

export function renderEvents() {
  const currentId = new URLSearchParams(window.location.search).get("id");
  const upcoming = getUpcoming();

  document.querySelectorAll("[data-events]").forEach((list) => {
    // On the event page, don't suggest the event you're already looking at
    const available = list.hasAttribute("data-exclude-current")
      ? upcoming.filter((event) => event.id !== currentId)
      : upcoming;

    const limit = Number(list.dataset.limit) || available.length;
    list.innerHTML = available.slice(0, limit).map(createCard).join("");
  });
}

// ---------- Events page: the calendar grouped by month ----------
function createGridCard(event) {
  return `
    <li class="col-md-6 col-lg-4">
      <div class="event-card event-card--grid">
        <a class="event-card__link" href="event.html?id=${event.id}">
          <img class="event-card__image" src="${imageUrl(event.image)}" alt="" />
          <div class="event-card__body">
            <time class="event-card__date" datetime="${event.date}">${formatDate(event.date)}</time>
            <h3 class="event-card__title">${event.title}</h3>
          </div>
        </a>
      </div>
    </li>`;
}

// Puts the events in groups: [{ key: "2026-12", label: "december", events: [...] }, ...]
function groupByMonth(list) {
  const groups = [];

  list.forEach((event) => {
    const key = event.date.slice(0, 7);
    let group = groups.find((g) => g.key === key);

    if (!group) {
      group = { key, label: formatMonth(event.date), events: [] };
      groups.push(group);
    }
    group.events.push(event);
  });

  return groups;
}

export function renderEventCalendar() {
  const container = document.querySelector("[data-event-calendar]");
  if (!container) return;                       // not the Events page, do nothing

  const button = document.querySelector("[data-load-more]");
  const status = document.querySelector("[data-event-status]");
  const upcoming = getUpcoming();
  let visible = PAGE_SIZE;

  if (upcoming.length === 0) {
    container.innerHTML = "<p>Der er ingen kommende events lige nu.</p>";
    button.hidden = true;
    return;
  }

  function draw() {
    const shown = upcoming.slice(0, visible);

    container.innerHTML = groupByMonth(shown)
      .map(
        (group) => `
        <section class="event-month">
          <h2 class="section-title event-month__title">${group.label}</h2>
          <ul class="row g-4 list-unstyled">
            ${group.events.map(createGridCard).join("")}
          </ul>
        </section>`
      )
      .join("");

    button.hidden = visible >= upcoming.length;
    status.textContent = `Viser ${shown.length} af ${upcoming.length} events`;
  }

  button.addEventListener("click", () => {
    const previous = visible;
    visible += PAGE_SIZE;
    draw();

    // Moves the keyboard focus to the first new card
    container.querySelectorAll(".event-card__link")[previous]?.focus();
  });

  draw();
}