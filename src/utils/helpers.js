// פונקציות עזר כלליות.
import { adminState, pantryItems } from '../state/store.js';

export function esc(str) {
  return String(str).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

export function kosherClass(k) {
  if (k === "בשרי") return "k-meat";
  if (k === "חלבי") return "k-dairy";
  return "k-pareve";
}

export function showToast(msg) {
  const t = document.getElementById("app-toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
}

export function aisleForName(name) {
  const p = pantryItems.find(x => x.name === name) || adminState.masterIngredients.find(x => x.name === name);
  if (!p) return "קצבייה, יין ויבשים";
  if (p.kosher === "חלבי") return "חלב וגבינות";
  if (p.zone === "מקרר" && p.kosher === "פרווה") return "ירקות ועשבים";
  return "קצבייה, יין ויבשים";
}

export function isIngredientInPantry(ingName) {
  const found = pantryItems.find(p => p.name.trim() === ingName.trim());
  return found ? found.inStock : false;
}

export function getRecipeMatch(r) {
  if (!r.ingredients.length) return { percent: 100, missing: [] };
  const missing = r.ingredients.filter(ing => !isIngredientInPantry(ing.name));
  const have = r.ingredients.length - missing.length;
  const percent = Math.round((have / r.ingredients.length) * 100);
  return { percent, missing };
}

