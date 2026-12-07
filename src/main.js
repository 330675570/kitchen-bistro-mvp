// נקודת הכניסה של האפליקציה.
import { addAdminReport, addMasterIngredient } from './features/admin.js';
import { addHouseholdMember, applyHouseholdToUI, saveHouseholdSettings } from './features/household.js';
import { addUploadIngredient, updateUploadImagePreview } from './features/recipes.js';
import { loadState } from './state/store.js';
import { closeModal } from './ui/modal.js';
import { refreshAll } from './ui/navigation.js';
import * as mod0 from './ui/modal.js';
import * as mod1 from './ui/navigation.js';
import * as mod2 from './features/home.js';
import * as mod3 from './features/pantry.js';
import * as mod4 from './features/recipes.js';
import * as mod5 from './features/planner.js';
import * as mod6 from './features/shopping.js';
import * as mod7 from './features/household.js';
import * as mod8 from './features/admin.js';


// הכפתורים ב-HTML קוראים לפונקציות דרך onclick, לכן חושפים אותן ל-window
Object.assign(window, mod0, mod1, mod2, mod3, mod4, mod5, mod6, mod7, mod8);

function bindEnter(inputId, fn) {
  const el = document.getElementById(inputId);
  if (el) el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); fn(); } });
}

document.getElementById("app-modal").addEventListener("click", function(e) {
  if (e.target === this) closeModal();
});


// מקשי Enter בשדות הטפסים ו-Escape לסגירת חלון
bindEnter("up-ing-input", addUploadIngredient);
bindEnter("hh-member-name", addHouseholdMember);
bindEnter("admin-ing-name", addMasterIngredient);
bindEnter("admin-report-text", addAdminReport);
bindEnter("hh-name-input", saveHouseholdSettings);
document.getElementById("app-modal").addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.target.tagName !== "INPUT" || e.target.type === "checkbox") return;
  const primary = document.querySelector("#app-modal-content .btn-dark, #app-modal-content .btn-terracotta");
  if (primary) { e.preventDefault(); primary.click(); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

loadState();
applyHouseholdToUI();
refreshAll();
updateUploadImagePreview();
