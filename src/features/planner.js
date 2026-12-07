// תכנון שבוע ושבת.
import { householdState, recipes, shabbatMeals, shoppingList, weeklyPlan } from '../state/store.js';
import { closeModal } from '../ui/modal.js';
import { navigate, refreshAll } from '../ui/navigation.js';
import { esc, getRecipeMatch, kosherClass, showToast } from '../utils/helpers.js';

export function isKosherConflict(mealKosher, recipeKosher) {
  return (mealKosher === "בשרי" && recipeKosher === "חלבי") || (mealKosher === "חלבי" && recipeKosher === "בשרי");
}

export function openSlotPicker(type, idxA, idxB) {
  const modal = document.getElementById("app-modal");
  let list = recipes;
  let note = "";
  if (type === "shabbat" && householdState.prefs.shabbatFilter) {
    const mk = shabbatMeals[idxA].kosher;
    list = recipes.filter(r => !isKosherConflict(mk, r.kosher));
    note = `מוצגים רק מתכונים המתאימים לסעודה ${mk}`;
  }
  if (householdState.prefs.veg) list = list.filter(r => r.kosher !== "בשרי");
  if (householdState.prefs.gluten) list = list.filter(r => !r.gluten);
  document.getElementById("app-modal-content").innerHTML = `
    <span class="eyebrow">בחירת מנה לשיבוץ</span>
    <h3 style="font-size:1.5rem; margin-bottom:${note ? '6px' : '14px'};">בחר מתכון מתוך ספר המתכונים</h3>
    ${note ? `<p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:12px;">${esc(note)}</p>` : ''}
    <div style="display:flex; flex-direction:column; gap:8px; max-height:320px; overflow:auto; margin-bottom:16px;">
      ${list.length ? list.map(r => `
        <button class="btn btn-outline-soft" style="justify-content:space-between;" onclick="assignPlannedMeal('${type}', ${idxA}, '${idxB}', ${r.id})">
          <span>${esc(r.title)}</span>
          <span class="k-tag ${kosherClass(r.kosher)}">${esc(r.kosher)}</span>
        </button>
      `).join("") : `<div class="empty-state">אין מתכונים מתאימים לפי הגדרות משק הבית.</div>`}
    </div>
    <button class="btn btn-dark btn-sm" onclick="closeModal()">סגור</button>
  `;
  modal.classList.add("open");
}

export function assignPlannedMeal(type, idxA, idxB, recipeId) {
  const r = recipes.find(x => x.id === recipeId);
  if (type === "week") {
    weeklyPlan[idxA][idxB] = recipeId;
  } else {
    const meal = shabbatMeals[idxA];
    if (householdState.prefs.separation && r && isKosherConflict(meal.kosher, r.kosher)) {
      showToast(`לא ניתן לשבץ מנה ${r.kosher} בסעודה ${meal.kosher} (הפרדת בשר וחלב פעילה)`);
      return;
    }
    meal.courses[Number(idxB)].recipeId = recipeId;
  }
  closeModal();
  showToast("התכנון עודכן בהצלחה");
  refreshAll();
}

export function renderPlanner() {
  document.getElementById("weekly-planner-grid").innerHTML = weeklyPlan.map((d, i) => {
    const l = recipes.find(r => r.id === d.lunchId) || recipes[0];
    const dn = recipes.find(r => r.id === d.dinnerId) || recipes[0];
    return `
      <div class="day-col">
        <div class="day-head"><h4>${esc(d.day)}</h4><span>${esc(d.tag)}</span></div>
        <div class="day-slot" onclick="openSlotPicker('week', ${i}, 'lunchId')">
          <span class="day-slot-label">צהריים (לחץ להחלפה)</span>
          <span class="day-slot-meal">${esc(l.title)}</span>
          <span class="k-tag ${kosherClass(l.kosher)}"><span class="k-dot"></span>${esc(l.kosher)}</span>
        </div>
        <div class="day-slot" onclick="openSlotPicker('week', ${i}, 'dinnerId')">
          <span class="day-slot-label">ערב (לחץ להחלפה)</span>
          <span class="day-slot-meal">${esc(dn.title)}</span>
          <span class="k-tag ${kosherClass(dn.kosher)}"><span class="k-dot"></span>${esc(dn.kosher)}</span>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("shabbat-planner-grid").innerHTML = shabbatMeals.map((m, mi) => `
    <div class="tasting-card">
      <div class="tasting-inner">
        <div class="tasting-head">
          <span class="k-tag ${kosherClass(m.kosher)}"><span class="k-dot"></span>סעודה ${esc(m.kosher)}</span>
          <h3>${esc(m.title)}</h3>
          <span style="font-size:0.82rem; color:var(--ink-muted);">${esc(m.sub)}</span>
        </div>
        ${m.courses.map((c, ci) => {
          const r = recipes.find(x => x.id === c.recipeId) || recipes[0];
          return `
            <div class="tasting-course" onclick="openSlotPicker('shabbat', ${mi}, '${ci}')">
              <div>
                <span class="course-label">${esc(c.label)}</span>
                <div class="course-dish">${esc(r.title)}</div>
              </div>
              <span style="font-size:0.76rem; color:var(--ink-muted);">החלף</span>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `).join("");
}

export function generateShoppingFromPlanner() {
  const plannedIds = new Set();
  weeklyPlan.forEach(d => { plannedIds.add(d.lunchId); plannedIds.add(d.dinnerId); });
  shabbatMeals.forEach(m => m.courses.forEach(c => plannedIds.add(c.recipeId)));

  let added = 0;
  plannedIds.forEach(id => {
    const r = recipes.find(x => x.id === id);
    if (!r) return;
    const m = getRecipeMatch(r);
    m.missing.forEach(ing => {
      if (!shoppingList.some(s => s.name === ing.name && !s.checked)) {
        shoppingList.push({ id: Date.now() + Math.random(), name: ing.name, aisle: ing.aisle, source: "מתכנון שבוע/שבת", checked: false });
        added++;
      }
    });
  });

  showToast(added ? `נוספו ${added} מצרכים חסרים לרשימת הקניות` : "כל מצרכי התכנון כבר קיימים במזווה או ברשימה");
  navigate("shopping");
}

