import booking from "../data/booking.json";
import { getUpcoming, formatDate } from "./events.js";
import { todayIso } from "./utils.js";

const SLOT_MINUTES = 30;
const MAX_GUESTS = 12;
const DAY_NAMES = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

// ---------- små hjælpefunktioner til dato og tid ----------

// Laver teksten "2026-12-11" om til et Date-objekt. Klokkeslættet gør, at datoen tolkes i brugerens egen tid.
function toDate(isoDate) {
  return new Date(`${isoDate}T12:00:00`);
}

// "13:30" bliver til 810 (minutter siden midnat), så vi kan regne på tiden
function toMinutes(time) {
  const parts = time.split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

// 810 bliver til "13:30". 1500 minutter (25:00) bliver til "01:00".
function toTime(minutes) {
  const hours = Math.floor(minutes / 60) % 24;
  const rest = minutes % 60;
  return String(hours).padStart(2, "0") + ":" + String(rest).padStart(2, "0");
}

// Alle booking-tider for en dato, som minutter siden midnat
function getTimeSlots(isoDate) {
  const hours = booking.hours[toDate(isoDate).getDay()];
  if (!hours) return []; // lukket den dag

  // I dag kan man kun booke tider, der er mere end en time væk
  let earliest = 0;
  if (isoDate === todayIso()) {
    const now = new Date();
    earliest = now.getHours() * 60 + now.getMinutes() + 60;
  }

  const slots = [];
  for (let m = toMinutes(hours.open); m <= toMinutes(hours.last); m += SLOT_MINUTES) {
    if (m > earliest) {
      slots.push(m);
    }
  }
  return slots;
}
//------------


// Returnerer en fejlbesked, hvis datoen ikke kan bruges. Ellers returneres en tom tekst.
function checkDate(type, isoDate) {
  if (!isoDate) return "";
  if (isoDate < todayIso()) return "Vælg en dato fra i dag og frem.";

  const date = toDate(isoDate);
  const day = date.getDay();

  if (!booking.hours[day]) {
    return `Vi har normalt lukket om ${DAY_NAMES[day]}en.`;
  }

  // Nogle typer (fx mad) skal bestilles senest kl. 12 dagen før
  if (type && type.orderAhead) {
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

// ---------- selve formularen ----------

export function initBooking() {
  const form = document.querySelector("[data-booking-form]");
  if (!form) return; // ikke booking-siden, så gør ingenting

  const field = (name) => form.querySelector(`#booking-${name}`);
  const typeSelect = field("type");
  const guestsSelect = field("guests");
  const dateInput = field("date");
  const timeSelect = field("time");
  const typeNote = form.querySelector("[data-type-note]");
  const dateFeedback = form.querySelector("[data-date-feedback]");
  const confirmation = document.querySelector("[data-booking-confirmation]");
  const events = getUpcoming();

  // ---------- udfyld "Type" ----------
  // Typer uden gruppe står øverst. Typer med group "Mad" samles under overskriften "Mad".
  const foodGroup = document.createElement("optgroup");
  foodGroup.label = "Mad";

  booking.types.forEach((type) => {
    if (type.group === "Mad") {
      foodGroup.append(new Option(type.label, type.id));
    } else {
      typeSelect.add(new Option(type.label, type.id));
    }
  });

  if (foodGroup.children.length > 0) {
    typeSelect.append(foodGroup);
  }

  // Kommende events kommer under deres egen overskrift
  if (events.length > 0) {
    const eventGroup = document.createElement("optgroup");
    eventGroup.label = "Kommende events";
    events.forEach((event) => {
      eventGroup.append(new Option(`${event.title} (${formatDate(event.date)})`, `event:${event.id}`));
    });
    typeSelect.append(eventGroup);
  }

  dateInput.min = todayIso(); // man kan ikke vælge datoer før i dag

  // ---------- hjælpefunktioner ----------

  // Returnerer den valgte type (eller undefined, hvis intet er valgt endnu)
  function getType() {
    const value = typeSelect.value;

    if (value.startsWith("event:")) {
      const event = events.find((item) => `event:${item.id}` === value);
      return { label: event.title, note: `Bord til eventet den ${formatDate(event.date)}.`, event: event };
    }
    return booking.types.find((type) => type.id === value);
  }

  // Fylder "Antal gæster" ud. Nogle typer (fx tapas) har et minimum.
  function updateGuests() {
    const type = getType();
    let minGuests = 1;
    if (type && type.minGuests) {
      minGuests = type.minGuests;
    }

    const previous = guestsSelect.value;

    // Fjern alle antal, men behold den første valgmulighed ("Vælg antal")
    while (guestsSelect.options.length > 1) {
      guestsSelect.remove(1);
    }

    for (let n = minGuests; n <= MAX_GUESTS; n++) {
      guestsSelect.add(new Option(n === 1 ? "1 person" : `${n} personer`, n));
    }

    // Bevar det valgte antal, hvis det stadig findes. Ellers står den på "Vælg antal".
    guestsSelect.value = previous;
    if (guestsSelect.selectedIndex === -1) {
      guestsSelect.selectedIndex = 0;
    }
  }

  // Fylder "Tidspunkt" ud ud fra den valgte dato
  function updateTimes(dateIsValid) {
    const previous = timeSelect.value;

    // Start forfra med kun en tekst-valgmulighed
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

    // Bevar den tidligere valgte tid, hvis den stadig findes
    timeSelect.value = previous;
    if (timeSelect.selectedIndex === -1) {
      timeSelect.selectedIndex = 0;
    }
  }

  // Tjekker datoen, viser evt. fejlbesked og opdaterer tidspunkterne
  function updateDate() {
    const message = checkDate(getType(), dateInput.value);
    dateInput.setCustomValidity(message); // en tekst gør feltet ugyldigt, en tom tekst gør det gyldigt
    dateInput.classList.toggle("is-invalid", message !== ""); // viser fejlbeskeden med det samme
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

    // Tøm oversigten og lav en <dt> (tekst) og en <dd> (værdi) for hver række
    const summary = confirmation.querySelector("[data-booking-summary]");
    summary.replaceChildren();

    rows.forEach((row) => {
      const dt = document.createElement("dt");
      dt.textContent = row[0];
      const dd = document.createElement("dd");
      dd.textContent = row[1];
      summary.append(dt, dd);
    });

    form.hidden = true;
    confirmation.hidden = false;
    confirmation.querySelector("h3").focus(); // så skærmlæsere læser overskriften, når bekræftelsen vises
  }

  // ---------- events ----------
  typeSelect.addEventListener("change", () => {
    const type = getType();
    typeNote.textContent = type.note;
    if (type.event) {
      dateInput.value = type.event.date; // events har en fast dato
    }
    updateGuests();
    updateDate();
  });

  dateInput.addEventListener("input", updateDate);

  form.addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault(); // stop at siden genindlæses
    form.classList.add("was-validated"); // Bootstrap viser fejlbeskeder, når klassen er på

    if (!form.checkValidity()) {
      form.querySelector(":invalid").focus(); // flyt fokus til første felt med fejl
      return;
    }

    // En rigtig booking ville blive sendt til en server her. Vi viser kun en bekræftelse.
    showConfirmation();
  });

  document.querySelector("[data-booking-reset]").addEventListener("click", () => {
    form.reset();
    updateGuests(); // listen får alle antal igen
    form.classList.remove("was-validated");
    typeNote.textContent = "";
    updateDate();
    confirmation.hidden = true;
    form.hidden = false;
    typeSelect.focus();
  });

  // booking.html?event=pub-quiz-aarets-sidste vælger det event i formularen på forhånd
  const preselected = new URLSearchParams(window.location.search).get("event");
  if (preselected && events.some((event) => event.id === preselected)) {
    typeSelect.value = `event:${preselected}`;
    typeSelect.dispatchEvent(new Event("change"));
  }

  updateGuests();
  updateDate();
}