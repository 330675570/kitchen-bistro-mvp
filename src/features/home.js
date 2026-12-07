// מסך הבית: התאמת מתכונים למזווה.
import { openRecipeDetail } from './recipes.js';
import { householdState, pantryItems, recipes, shoppingList, ui } from '../state/store.js';
import { esc, getRecipeMatch } from '../utils/helpers.js';

export function setHomeKosher(val, btn) {
  ui.homeKosherFilter = val;
  document.querySelectorAll("#home-kosher-filters .filter-btn").forEach(b => b.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderHome();
}

export function setHomeLevel(val, btn) {
  ui.homeLevelFilter = val;
  document.querySelectorAll("#home-level-filters .filter-btn").forEach(b => b.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderHome();
}

export function renderHome() {
  const readyCount = recipes.filter(r => getRecipeMatch(r).percent === 100).length;
  const inStockCount = pantryItems.filter(p => p.inStock).length;
  document.getElementById("hero-stat-ready").textContent = readyCount + " מתכונים";
  document.getElementById("hero-stat-pantry").textContent = inStockCount + " פריטים";
  document.getElementById("hero-stat-shopping").textContent = shoppingList.filter(s => !s.checked).length + " פריטים";

  const filtered = recipes.filter(r => {
    const kOk = ui.homeKosherFilter === "הכל" || r.kosher === ui.homeKosherFilter;
    const lOk = ui.homeLevelFilter === "הכל" || r.level === ui.homeLevelFilter;
    const vegOk = !householdState.prefs.veg || r.kosher !== "בשרי";
    const glutenOk = !householdState.prefs.gluten || !r.gluten;
    return kOk && lOk && vegOk && glutenOk;
  });

  const grid = document.getElementById("home-dish-grid");
  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">לא נמצאו מתכונים התואמים לסינון הנבחר.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(r => {
    const m = getRecipeMatch(r);
    const dotColor = r.kosher === "בשרי" ? "#E06C65" : r.kosher === "חלבי" ? "#63A4FF" : "#56B881";
    const matchHtml = m.missing.length === 0
      ? `<span class="pantry-match-ok">100% התאמה (${r.ingredients.length}/${r.ingredients.length} במזווה)</span>`
      : `<span class="pantry-match-miss">${m.percent}% התאמה • חסר: ${esc(m.missing[0].name)}</span>`;

    return `
      <article class="dish-card">
        <div class="dish-photo-wrap">
          <img src="${esc(r.img)}" alt="${esc(r.title)}" />
          <span class="k-tag k-overlay"><span class="k-dot" style="background:${dotColor};"></span>${esc(r.kosher)}</span>
          <span class="dish-time-badge">${esc(r.time)} • ${esc(r.level)}</span>
        </div>
        <div class="dish-content">
          <div>
            <h3 class="dish-title">${esc(r.title)}</h3>
            <p class="dish-subtitle">${esc(r.desc)}</p>
          </div>
          <div class="dish-footer">
            ${matchHtml}
            <button class="link-action" onclick="openRecipeDetail(${r.id})">למתכון &larr;</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

