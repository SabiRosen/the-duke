import booking from "../data/booking.json";
import { getUpcoming, formatDate } from "./events.js";

const SLOT_MINUTES = 30;
const MAX_GUESTS = 12;
const DAY_NAMES = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

// I dag som "2026-12-01" i besøgernes egen tidszone ("da-DK" formaterer datoer som 01.12.2026)
const todayIso = () => new Date().toLocaleDateString("da-DK", { year: "numeric", month: "2-digit", day: "2-digit" }).split(".").reverse().join("-");

const toDate = (isoDate) => new Date(`${isoDate}T12:00:00`);

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// 1500 minutter (25:00) bliver "01:00"
const toTime = (minutes) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// Alle booking tider for en given dato, i minutter siden midnat.
function getTimeSlots(isoDate) {
  const hours = booking.hours[toDate(isoDate).getDay()];
  if (!hours) return [];

  let slots = [];
  for (let m = toMinutes(hours.open); m <= toMinutes(hours.last); m += SLOT_MINUTES) {
    slots.push(m);
  }

  // idag kun de tider, der er senere end nu
  if (isoDate === todayIso()) {
    const now = new Date();
    const limit = now.getHours() * 60 + now.getMinutes() + 60;
    slots = slots.filter((m) => m > limit);
  }

  return slots;
}

// Retunere en fejlbesked, hvis der er noget galt med den valgte dato. Ellers returneres en tom streng.
function checkDate(type, isoDate) {
  if (!isoDate) return "";
  if (isoDate < todayIso()) return "Vælg en dato fra i dag og frem.";

  const date = toDate(isoDate);
  const day = date.getDay();

  if (!booking.hours[day]) {
    return `Vi har normalt lukket om ${DAY_NAMES[day]}en.`;
  }

  if (type?.days && !type.days.includes(day)) {
    return `${type.label} kan kun bookes ${type.dayText}.`;
  }

  if (type?.orderAhead) {
    const deadline = new Date(date);
    deadline.setDate(deadline.getDate() - 1);
    deadline.setHours(12, 0, 0, 0);
    if (new Date() > deadline) {
      return `${type.label} skal bestilles senest kl. 12 dagen før.`;
    }
  }

  if (getTimeSlots(isoDate).length === 0) {
    return "Der er ikke flere ledige tider den dag.";
  }

  return "";
}

export function initBooking() {
  const form = document.querySelector("[data-booking-form]");
  if (!form) return;                       // ikke den booking side, gør ingenting

  const field = (name) => form.querySelector(`#booking-${name}`);
  const typeSelect = field("type");
  const guestsSelect = field("guests");
  const dateInput = field("date");
  const timeSelect = field("time");
  const typeNote = form.querySelector("[data-type-note]");
  const dateFeedback = form.querySelector("[data-date-feedback]");
  const confirmation = document.querySelector("[data-booking-confirmation]");
  const events = getUpcoming();

  // ---------- udfyld dropdowns ----------
  // Standard booking står øverst uden overskrift, maden samles under "Mad"
  booking.types
    .filter((type) => !type.group)
    .forEach((type) => typeSelect.add(new Option(type.label, type.id)));

  const foodTypes = booking.types.filter((type) => type.group === "Mad");
  if (foodTypes.length > 0) {
    const foodGroup = document.createElement("optgroup");
    foodGroup.label = "Mad";
    foodTypes.forEach((type) => foodGroup.append(new Option(type.label, type.id)));
    typeSelect.append(foodGroup);
  }

  if (events.length > 0) {
    const group = document.createElement("optgroup");
    group.label = "Kommende events";
    events.forEach((event) => {
      group.append(new Option(`${event.title} (${formatDate(event.date)})`, `event:${event.id}`));
    });
    typeSelect.append(group);
  }

  dateInput.min = todayIso();

  // ---------- hjælpefunktioner ----------
  function getType() {
    const value = typeSelect.value;

    if (value.startsWith("event:")) {
      const event = events.find((item) => `event:${item.id}` === value);
      return { label: event.title, note: `Bord til eventet den ${formatDate(event.date)}.`, event };
    }
    return booking.types.find((type) => type.id === value);
  }

  // Fylder "Antal gæster" ud fra typen. Nogle typer (fx tapas) har et minimum.
  function updateGuests() {
    const minGuests = getType()?.minGuests ?? 1;
    const previous = guestsSelect.value;

    // fjern alle antal, men behold den første valgmulighed ("Vælg antal")
    while (guestsSelect.options.length > 1) {
      guestsSelect.remove(1);
    }

    for (let n = minGuests; n <= MAX_GUESTS; n++) {
      guestsSelect.add(new Option(n === 1 ? "1 person" : `${n} personer`, n));
    }

    // bevar det valgte antal, hvis det stadig findes. Ellers står den på "Vælg antal".
    guestsSelect.value = previous;
    if (guestsSelect.selectedIndex === -1) guestsSelect.selectedIndex = 0;
  }

  function updateTimes(dateIsValid) {
    const previous = timeSelect.value;
    const placeholder = new Option("Vælg tidspunkt", "", true, true);
    placeholder.disabled = true;
    timeSelect.replaceChildren(placeholder);

    if (!dateInput.value || !dateIsValid) {
      placeholder.textContent = "Vælg først en dato";
      timeSelect.disabled = true;
      return;
    }

    getTimeSlots(dateInput.value).forEach((minutes) => {
      timeSelect.add(new Option(toTime(minutes), toTime(minutes)));
    });
    timeSelect.disabled = false;

    // bevar den tidligere valgte tid, hvis den stadig er tilgængelig
    if ([...timeSelect.options].some((option) => option.value === previous)) {
      timeSelect.value = previous;
    }
  }

  function updateDate() {
    const message = checkDate(getType(), dateInput.value);
    dateInput.setCustomValidity(message);                // gør at man skal vælge en dato først
    dateFeedback.textContent = message || "Vælg en dato.";
    updateTimes(message === "");
  }

  // ---------- vis bekræftelse ----------
  function showConfirmation() {
    const longDate = toDate(dateInput.value).toLocaleDateString("da-DK", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    });

    const rows = [
      ["Type", getType().label],
      ["Antal gæster", guestsSelect.options[guestsSelect.selectedIndex].text],
      ["Dato", longDate],
      ["Tidspunkt", timeSelect.value],
      ["Navn", field("name").value],
      ["Telefon", field("phone").value],
      ["Email", field("email").value],
    ];

    confirmation.querySelector("[data-booking-summary]").replaceChildren(
      ...rows.flatMap(([label, value]) => {
        const dt = document.createElement("dt");
        dt.textContent = label;
        const dd = document.createElement("dd");
        dd.textContent = value;
        return [dt, dd];
      })
    );

    form.hidden = true;
    confirmation.hidden = false;
    confirmation.querySelector("h3").focus(); // gør det muligt for skærmlæsere at læse overskriften, når bekræftelsen vises
  }

  // ---------- Events ----------
  typeSelect.addEventListener("change", () => {
    const type = getType();
    typeNote.textContent = type?.note ?? "";
    if (type?.event) dateInput.value = type.event.date; // sæt datoen for events, så brugeren ikke kan ændre den
    updateGuests();
    updateDate();
  });

  dateInput.addEventListener("input", updateDate);

  form.addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault();
    form.classList.add("was-validated"); // brug Bootstrap's error messages

    if (!form.checkValidity()) {
      form.querySelector(":invalid").focus();
      return;
    }

    // en booking ville normalt blive sendt til serveren her, men vi nøjes med at vise en bekræftelse
    showConfirmation();
  });

  document.querySelector("[data-booking-reset]").addEventListener("click", () => {
    form.reset();
    updateGuests();                                      // listen får alle antal igen
    form.classList.remove("was-validated");
    typeNote.textContent = "";
    updateDate();
    confirmation.hidden = true;
    form.hidden = false;
    typeSelect.focus();
  });

  // book-bord.html?event=pub-quiz-aarets-sidste forudfylder booking formen med det event, der er angivet i URL'en
  const preselected = new URLSearchParams(window.location.search).get("event");
  if (preselected && events.some((event) => event.id === preselected)) {
    typeSelect.value = `event:${preselected}`;
    typeSelect.dispatchEvent(new Event("change"));
  }

  updateGuests();
  updateDate();
}