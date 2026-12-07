// מעבר בין מסכים ורענון כל התצוגה.
import { renderAdmin } from '../features/admin.js';
import { renderHome } from '../features/home.js';
import { renderHousehold } from '../features/household.js';
import { renderPantry } from '../features/pantry.js';
import { renderPlanner } from '../features/planner.js';
import { renderRecipeBookList, renderUploadIngredients } from '../features/recipes.js';
import { renderShopping } from '../features/shopping.js';
import { saveState } from '../state/store.js';

export function navigate(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("is-active"));
  document.getElementById("screen-" + screenId).classList.add("is-active");
  document.querySelectorAll("[data-nav]").forEach(btn => {
    btn.classList.toggle("is-active", btn.getAttribute("data-nav") === screenId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  refreshAll();
}

export function refreshAll() {
  renderHome();
  renderPantry();
  renderRecipeBookList();
  renderPlanner();
  renderShopping();
  renderHousehold();
  renderAdmin();
  renderUploadIngredients();
  saveState();
}

