import food from "../data/mad.json";

// Laver HTML for én post i en ret
function createEntry(entry) {
  // Er posten bare en tekst, bliver den til et afsnit
  if (typeof entry === "string") return `<p>${entry}</p>`;

  // Ellers har posten en overskrift og enten en tekst eller en liste
  const textHtml = entry.text ? `<p>${entry.text}</p>` : "";

  const items = entry.items || [];
  const itemsHtml = items.map((item) => `<li>${item}</li>`).join("");
  const listHtml = items.length > 0 ? `<ul>${itemsHtml}</ul>` : "";

  return `
    <div class="food-entry">
      <h4 class="food-entry__title">${entry.title}</h4>
      ${textHtml}
      ${listHtml}
    </div>`;
}

// Sætter hele madkortet ind på siden
export function renderFood() {
  // Finder stedet på siden, hvor madkortet skal stå (data-food i mad.html)
  const container = document.querySelector("[data-food]");

  // På de andre sider findes det ikke, så stopper vi bare her
  if (!container) return;

  // Hver ret bliver til ét punkt i Bootstraps accordion
  container.innerHTML = food
    .map((dish, index) => {
      const panelId = `food-panel-${dish.id}`;
      const contentHtml = dish.content.map(createEntry).join("");

      // Det første punkt (index 0) starter åbent
      const isOpen = index === 0;

      return `
        <div class="accordion-item">
          <h2 class="accordion-header">
            <button class="accordion-button ${isOpen ? "" : "collapsed"}" type="button"
                    data-bs-toggle="collapse" data-bs-target="#${panelId}"
                    aria-expanded="${isOpen}" aria-controls="${panelId}">
              ${dish.title}
            </button>
          </h2>
          <div id="${panelId}" class="accordion-collapse collapse ${isOpen ? "show" : ""}">
            <div class="accordion-body">${contentHtml}</div>
          </div>
        </div>`;
    })
    .join("");
}