import menu from "../data/barkort.json";

// Scriptet laver den om til HTML i fire små trin:
// størrelser -> vare -> gruppe -> hele accordionen

// Laver overskriften over priskolonnerne, fx "Lille" og "Stor"
function createSizes(sizes) {
  // Har gruppen ingen størrelser, laver vi ingen HTML
  if (!sizes) return "";

  // Hver størrelse bliver til en <span>, og join("") sætter dem sammen til én tekst
  const cells = sizes
    .map((size) => `<span class="menu-group__size">${size.label}</span>`)
    .join("");

  return `<div class="menu-group__sizes">${cells}</div>`;
}

// Laver én vare på menuen (navn, evt. note og priser)
function createItem(item) {
  // Har varen ingen priser, bruger jeg en tom liste, så koden ikke går i stykker
  const prices = item.prices || []; // || betyder "ellers", så hvis item.prices er falsy (null, undefined, tom streng), bruger vi [] i stedet

  // Hver pris bliver til en <span>
  const priceHtml = prices
    .map((price) => `<span class="menu-item__price">${price}</span>`)
    .join("");

  // Noten vises kun, hvis varen har en
  const noteHtml = item.note
    ? `<span class="menu-item__note">${item.note}</span>`
    : "";

  return `
    <li class="menu-item">
      <div>
        <span class="menu-item__name">${item.name}</span>
        ${noteHtml}
      </div>
      <div class="menu-item__prices">${priceHtml}</div>
    </li>`;
}

// Laver en gruppe, fx "Fadøl" eller "Cocktails"
function createGroup(group) {
  // Nogle grupper har kun en tekst og ingen varer (fx "Flaske øl")
  const items = group.items || [];
  const itemsHtml = items.map(createItem).join("");

  // Noten og listen vises kun, hvis de findes
  const noteHtml = group.note
    ? `<p class="menu-group__note">${group.note}</p>`
    : "";
  const listHtml =
    items.length > 0
      ? `<ul class="menu-group__list list-unstyled">${itemsHtml}</ul>`
      : "";

  return `
    <section class="menu-group">
      <div class="menu-group__head">
        <h3 class="menu-group__title">${group.title}</h3>
        ${createSizes(group.sizes)}
      </div>
      ${noteHtml}
      ${listHtml}
    </section>`;
}

// Samler det hele og sætter det ind på siden
export function renderMenu() {
  // Finder stedet på siden, hvor menuen skal stå (data-menu i barkort.html)
  const container = document.querySelector("[data-menu]");

  // På de andre sider findes det ikke, så stopper vi bare her
  if (!container) return;

  // Hver sektion (Øl, Cider ...) bliver til ét punkt i Bootstraps accordion
  container.innerHTML = menu
    .map((section) => {
      // Hvert panel skal have sit eget id, så knappen ved, hvilket panel den åbner
      const panelId = `menu-panel-${section.id}`;
      const groupsHtml = section.groups.map(createGroup).join("");

      // Bootstrap står selv for at åbne og lukke, takket være data-bs-attributterne
      return `
        <div class="accordion-item">
          <h2 class="accordion-header">
            <button class="accordion-button collapsed" type="button"
                    data-bs-toggle="collapse" data-bs-target="#${panelId}"
                    aria-expanded="false" aria-controls="${panelId}">
              ${section.title}
            </button>
          </h2>
          <div id="${panelId}" class="accordion-collapse collapse">
            <div class="accordion-body">${groupsHtml}</div>
          </div>
        </div>`;
    })
    .join("");
}