// ספר המתכונים, דירוג וטופס העלאה.
import { adminState, pantryItems, recipes, shoppingList, ui } from '../state/store.js';
import { closeModal } from '../ui/modal.js';
import { navigate, refreshAll } from '../ui/navigation.js';
import { pickRecipeImage, resizeImageFile, searchImages } from '../utils/images.js';
import { aisleForName, esc, getRecipeMatch, isIngredientInPantry, kosherClass, showToast } from '../utils/helpers.js';

export function openRecipeDetail(id) {
  ui.activeRecipeId = id;
  navigate("recipes");
}

export function setBookTab(tab, btn) {
  ui.bookTabFilter = tab;
  document.querySelectorAll("#book-tab-filters .filter-btn").forEach(b => b.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderRecipeBookList();
}

export function renderRecipeBookList() {
  document.getElementById("fav-count").textContent = recipes.filter(r => r.fav).length;
  document.getElementById("mine-count").textContent = recipes.filter(r => r.mine).length;

  const q = (document.getElementById("book-search-input").value || "").trim().toLowerCase();
  const list = recipes.filter(r => {
    const tOk = ui.bookTabFilter === "all" || (ui.bookTabFilter === "fav" ? r.fav : r.mine);
    const qOk = !q || r.title.toLowerCase().includes(q) || r.ingredients.some(i => i.name.toLowerCase().includes(q));
    return tOk && qOk;
  });

  const strip = document.getElementById("book-selector-strip");
  if (!list.length) {
    strip.innerHTML = `<span style="color:var(--ink-muted); font-size:0.9rem;">אין מתכונים תואמים בקטגוריה זו.</span>`;
  } else {
    if (!list.some(r => r.id === ui.activeRecipeId)) ui.activeRecipeId = list[0].id;
    strip.innerHTML = list.map(r => `
      <button class="filter-btn ${r.id === ui.activeRecipeId ? 'is-active' : ''}" onclick="selectActiveRecipe(${r.id})">
        ${esc(r.title)}
      </button>
    `).join("");
  }
  renderActiveRecipe();
}

export function selectActiveRecipe(id) {
  ui.activeRecipeId = id;
  renderRecipeBookList();
}

export function toggleFavoriteRecipe(id) {
  const r = recipes.find(x => x.id === id);
  if (!r) return;
  r.fav = !r.fav;
  showToast(r.fav ? "המתכון נשמר במועדפים" : "המתכון הוסר מהמועדפים");
  refreshAll();
}

export function addMissingIngredientByIndex(recipeId, ingIndex) {
  const r = recipes.find(x => x.id === recipeId);
  if (!r || !r.ingredients[ingIndex]) return;
  const ing = r.ingredients[ingIndex];
  const exists = shoppingList.find(s => s.name === ing.name && !s.checked);
  if (!exists) {
    shoppingList.push({ id: Date.now(), name: ing.name, aisle: ing.aisle || "ירקות ועשבים", source: "מתוך מתכון", checked: false });
  }
  showToast(`"${ing.name}" נוסף לרשימת הקניות`);
  refreshAll();
}

export function markRecipeCooked(id) {
  const r = recipes.find(x => x.id === id);
  if (!r) return;
  const used = r.ingredients
    .map(ing => pantryItems.find(item => item.name === ing.name && item.inStock))
    .filter(Boolean);
  if (!used.length) {
    showToast(`"${r.title}" סומן כבושל — אין מצרכים מהמזווה לעדכון`);
    return;
  }
  document.getElementById("app-modal-content").innerHTML = `
    <span class="eyebrow">בישלתי! • עדכון מלאי</span>
    <h3 style="font-size:1.5rem; margin-bottom:8px;">${esc(r.title)}</h3>
    <p style="font-size:0.9rem; color:var(--ink-muted); margin-bottom:14px;">סמן אילו מצרכים נגמרו בעקבות הבישול. הם יסומנו "נגמר" במזווה ויעברו לרשימת הקניות.</p>
    <div style="display:flex; flex-direction:column; margin-bottom:20px;">
      ${used.map(p => `
        <label class="aisle-row" style="cursor:pointer;">
          <span class="aisle-left">
            <input type="checkbox" class="cooked-used-cb" value="${p.id}" style="margin-left:10px; width:16px; height:16px;" />
            <span>${esc(p.name)}</span>
          </span>
          <span class="aisle-meta">${esc(p.qty)}</span>
        </label>
      `).join("")}
    </div>
    <div style="display:flex; justify-content:flex-end; gap:10px;">
      <button class="btn btn-outline-soft btn-sm" onclick="closeModal()">ביטול</button>
      <button class="btn btn-terracotta btn-sm" onclick="confirmCooked(${r.id})">אישור ועדכון מלאי</button>
    </div>
  `;
  document.getElementById("app-modal").classList.add("open");
}

export function confirmCooked(recipeId) {
  const r = recipes.find(x => x.id === recipeId);
  const ids = [...document.querySelectorAll(".cooked-used-cb:checked")].map(cb => Number(cb.value));
  ids.forEach(pid => {
    const item = pantryItems.find(p => p.id === pid);
    if (!item) return;
    item.inStock = false;
    item.qty = "0";
    if (!shoppingList.some(s => s.name === item.name && !s.checked)) {
      shoppingList.push({ id: Date.now() + Math.random(), name: item.name, aisle: aisleForName(item.name), source: "נגמר בבישול", checked: false });
    }
  });
  closeModal();
  showToast(`כל הכבוד! "${r ? r.title : ''}" סומן כבושל${ids.length ? ` • ${ids.length} מצרכים עברו לרשימת הקניות` : ''}`);
  refreshAll();
}

export function renderActiveRecipe() {
  const r = recipes.find(x => x.id === ui.activeRecipeId) || recipes[0];
  const m = getRecipeMatch(r);
  const avg = r.reviews.length
    ? (r.reviews.reduce((a, b) => a + b.rating, 0) / r.reviews.length).toFixed(1)
    : "חדש";

  document.getElementById("active-recipe-showcase").innerHTML = `
    <div class="recipe-showcase-img">
      <img src="${esc(r.img)}" alt="${esc(r.title)}" />
    </div>
    <div class="recipe-showcase-body">
      <div>
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px;">
          <span class="k-tag ${kosherClass(r.kosher)}"><span class="k-dot"></span>${esc(r.kosher)}</span>
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="font-size:0.84rem; color:${m.percent===100?'var(--pareve)':'var(--terracotta)'}; font-weight:600;">התאמה למזווה: ${m.percent}%</span>
            <button class="btn btn-outline-soft btn-sm" onclick="toggleFavoriteRecipe(${r.id})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="${r.fav ? 'var(--terracotta)' : 'none'}" stroke="var(--terracotta)" stroke-width="1.8"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
              ${r.fav ? 'שמור במועדפים' : 'שמור למועדפים'}
            </button>
          </div>
        </div>
        <h2 style="font-size:2rem; line-height:1.18;">${esc(r.title)}</h2>
        <div class="recipe-meta-line">
          <span>זמן הכנה: <strong>${esc(r.time)}</strong></span>
          <span>מנות: <strong>${esc(r.servings)}</strong></span>
          <span>מורכבות: <strong>${esc(r.level)}</strong></span>
          <span>דירוג: <strong>${avg} (${r.reviews.length} חוות דעת)</strong></span>
        </div>

        <div class="two-col-recipe">
          <div>
            <h4 style="margin-bottom:12px; font-size:1.05rem;">מצרכים נדרשים</h4>
            ${r.ingredients.map((ing, idx) => {
              const ok = isIngredientInPantry(ing.name);
              return `
                <div class="ing-line">
                  <span>${esc(ing.name)}</span>
                  ${ok
                    ? `<span style="color:var(--pareve); font-weight:600;">במזווה</span>`
                    : `<button class="link-action" style="color:var(--terracotta); font-size:0.82rem;" onclick="addMissingIngredientByIndex(${r.id}, ${idx})">+ חסר (הוסף לקניות)</button>`
                  }
                </div>
              `;
            }).join("")}
          </div>

          <div>
            <h4 style="margin-bottom:12px; font-size:1.05rem;">שלבי הכנה (לחץ לסימון ביצוע)</h4>
            ${r.steps.map((st, idx) => `
              <div class="step-block" onclick="this.classList.toggle('done')">
                <span class="step-idx">0${idx + 1}</span>
                <p>${esc(st)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      <div style="padding-top:18px; border-top:1px solid var(--border-hair); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px;">
        <span style="font-size:0.86rem; color:var(--ink-muted);">לחיצה תעדכן את השימוש במלאי המזווה</span>
        <button class="btn btn-terracotta" onclick="markRecipeCooked(${r.id})">בישלתי! — עדכן מלאי אוטומטית</button>
      </div>
    </div>
  `;

  renderReviews(r);
}

export function renderReviews(r) {
  const list = document.getElementById("reviews-list");
  if (!r.reviews.length) {
    list.innerHTML = `<div class="empty-state">עדיין אין חוות דעת למתכון זה. היה הראשון לדרג!</div>`;
  } else {
    list.innerHTML = r.reviews.map(rv => `
      <div class="review-item">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <strong>${esc(rv.author)}</strong>
          <span style="color:var(--brass); font-size:0.85rem; font-weight:700;">${rv.rating} / 5</span>
        </div>
        <p style="font-size:0.9rem; color:var(--ink-muted);">${esc(rv.text)}</p>
      </div>
    `).join("");
  }

  document.getElementById("star-input-row").innerHTML = [1, 2, 3, 4, 5].map(n => `
    <button class="star-btn ${n <= ui.selectedReviewRating ? 'filled' : ''}" onclick="setReviewRating(${n})">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="${n <= ui.selectedReviewRating ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
    </button>
  `).join("");
}

export function setReviewRating(n) {
  ui.selectedReviewRating = n;
  const r = recipes.find(x => x.id === ui.activeRecipeId) || recipes[0];
  renderReviews(r);
}

export function submitReview() {
  const text = document.getElementById("review-text-input").value.trim();
  const author = document.getElementById("review-author-input").value.trim() || "בשלן/ית בקהילה";
  if (!text) { showToast("נא לכתוב חוות דעת לפני השליחה"); return; }
  const r = recipes.find(x => x.id === ui.activeRecipeId) || recipes[0];
  r.reviews.unshift({ author, rating: ui.selectedReviewRating, text });
  document.getElementById("review-text-input").value = "";
  document.getElementById("review-author-input").value = "";
  showToast("הדירוג והמשוב נוספו למתכון");
  refreshAll();
}

export function setWizardStep(step) {
  document.querySelectorAll(".wizard-step").forEach(b => b.classList.toggle("active", Number(b.dataset.step) === step));
  document.querySelectorAll(".wizard-panel").forEach(p => p.classList.remove("active"));
  document.getElementById("wizard-panel-" + step).classList.add("active");
}

export function selectUploadKosher(k, btn) {
  ui.uploadKosher = k;
  document.querySelectorAll("#up-kosher-choices .kosher-choice").forEach(b => {
    b.className = "kosher-choice";
  });
  btn.classList.add(k === "בשרי" ? "selected-meat" : k === "חלבי" ? "selected-dairy" : "selected-pareve");
}

export function addUploadIngredient() {
  const inp = document.getElementById("up-ing-input");
  const val = inp.value.trim();
  if (!val) return;
  if (ui.uploadIngredientsTemp.some(i => i.name === val)) { showToast("המצרך כבר ברשימה"); return; }
  ui.uploadIngredientsTemp.push({ name: val, aisle: aisleForName(val) });
  inp.value = "";
  renderUploadIngredients();
}

export function removeUploadIng(idx) {
  ui.uploadIngredientsTemp.splice(idx, 1);
  renderUploadIngredients();
}

export function renderUploadIngredients() {
  const el = document.getElementById("up-ing-list");
  if (!ui.uploadIngredientsTemp.length) {
    el.innerHTML = `<div style="font-size:0.86rem; color:var(--ink-muted);">טרם נוספו מצרכים.</div>`;
  } else {
    el.innerHTML = ui.uploadIngredientsTemp.map((ing, i) => `
      <div class="ing-line">
        <span>${esc(ing.name)}</span>
        <button class="link-action" style="color:var(--meat);" onclick="removeUploadIng(${i})">הסר</button>
      </div>
    `).join("");
  }
  const dl = document.getElementById("master-ing-datalist");
  const allIngNames = new Set([...pantryItems.map(p => p.name), ...adminState.masterIngredients.map(m => m.name)]);
  dl.innerHTML = [...allIngNames].map(n => `<option value="${esc(n)}">`).join("");
}

export function submitNewRecipe(target) {
  const title = document.getElementById("up-title").value.trim();
  if (!title) { setWizardStep(1); showToast("נא להזין שם למתכון בשלב 1"); return; }
  const [level, time] = document.getElementById("up-level").value.split("|");
  const desc = document.getElementById("up-desc").value.trim() || "מתכון ביתי שהוזן דרך סטודיו הכותבים.";
  const stepsRaw = document.getElementById("up-steps").value.trim();
  const steps = stepsRaw ? stepsRaw.split("\n").map(s => s.trim()).filter(Boolean) : ["הכנה והגשה לפי הטעם."];
  const author = document.getElementById("up-author").value.trim() || "כותב/ת מתכונים";

  const newRec = {
    id: Date.now(),
    title,
    desc,
    kosher: ui.uploadKosher,
    level,
    time,
    servings: "4 סועדים",
    img: ui.uploadImage || (ui.webImages[0] && ui.webImages[0].url) || pickRecipeImage(title, desc),
    fav: false,
    mine: true,
    author,
    ingredients: ui.uploadIngredientsTemp.length ? [...ui.uploadIngredientsTemp] : [{ name: "שמן זית כתית מעולה", aisle: "קצבייה, יין ויבשים" }],
    steps,
    reviews: []
  };

  if (target === "personal") {
    recipes.unshift(newRec);
    ui.activeRecipeId = newRec.id;
    showToast(`"${title}" נשמר בספר המתכונים האישי שלך`);
  } else {
    adminState.pendingRecipes.unshift(newRec);
    showToast(`"${title}" נשלח לתור האישורים של מנהל/ת המערכת`);
  }

  document.getElementById("up-title").value = "";
  document.getElementById("up-desc").value = "";
  document.getElementById("up-steps").value = "";
  ui.uploadIngredientsTemp = [];
  resetUploadImageSearch();
  renderUploadIngredients();
  setWizardStep(1);
  refreshAll();
}

// ---- תמונת המתכון בטופס ההעלאה ----
// סדר העדיפויות: תמונה שנבחרה/הועלתה → תוצאת החיפוש הראשונה באינטרנט → תמונה לפי קטגוריה

function currentAutoImage() {
  const title = document.getElementById("up-title").value.trim();
  const desc = document.getElementById("up-desc").value.trim();
  return (ui.webImages[0] && ui.webImages[0].url) || pickRecipeImage(title, desc);
}

export function updateUploadImagePreview() {
  document.getElementById("up-img-preview").src = ui.uploadImage || currentAutoImage();
  let note = "התמונה נבחרת אוטומטית לפי שם המתכון";
  if (ui.uploadImageSource === "own") note = "תמונה שהעלית";
  else if (ui.uploadImageSource === "web") note = "תמונה שבחרת מהאינטרנט";
  else if (ui.webImages.length) note = "נבחרה התוצאה הראשונה מהאינטרנט — אפשר לבחור אחרת למטה";
  document.getElementById("up-img-note").textContent = note;
  document.getElementById("up-img-clear").style.display = ui.uploadImage ? "" : "none";
  renderWebImageResults();
}

function renderWebImageResults() {
  const box = document.getElementById("up-img-results");
  if (ui.webSearchState === "loading") {
    box.innerHTML = `<span class="img-results-note">מחפש תמונות באינטרנט...</span>`;
    return;
  }
  if (ui.webSearchState === "empty") {
    box.innerHTML = `<span class="img-results-note">לא נמצאו תמונות באינטרנט לשם הזה. אפשר לנסות שם קצר יותר (למשל "קרמבו") או להעלות תמונה משלך.</span>`;
    return;
  }
  if (ui.webSearchState === "error") {
    box.innerHTML = `<span class="img-results-note">החיפוש באינטרנט לא זמין כרגע (ייתכן שהאתר חסום ברשת). נבחרה תמונה לפי סוג המנה.</span>`;
    return;
  }
  if (!ui.webImages.length) { box.innerHTML = ""; return; }
  const chosen = ui.uploadImage || ui.webImages[0].url;
  box.innerHTML = ui.webImages.map((img, i) => `
    <button class="img-result ${img.url === chosen ? 'selected' : ''}" title="${esc(img.title)} • ${esc(img.source)}" onclick="chooseWebImage(${i})">
      <img src="${esc(img.url)}" alt="${esc(img.title)}" loading="lazy" onerror="this.parentElement.style.display='none'" />
    </button>
  `).join("") + `<span class="img-results-note">תמונות מוויקיפדיה ומוויקישיתוף • לחצי על תמונה כדי לבחור אותה</span>`;
}

let searchTimer = null;
let searchToken = 0;

// נקרא בכל הקלדה בשם המתכון – מחכה רגע ואז מחפש
export function scheduleWebImageSearch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => searchWebImages(false), 700);
  updateUploadImagePreview();
}

export async function searchWebImages(fromButton) {
  const title = document.getElementById("up-title").value.trim();
  if (title.length < 2) {
    if (fromButton) showToast("נא להקליד קודם את שם המתכון");
    ui.webImages = [];
    ui.webSearchState = "";
    updateUploadImagePreview();
    return;
  }
  const token = ++searchToken;
  ui.webSearchState = "loading";
  renderWebImageResults();
  let results = [];
  let failed = false;
  try { results = await searchImages(title); } catch (e) { failed = true; }
  if (token !== searchToken) return; // הגיעה תוצאה ישנה – מתעלמים
  ui.webImages = results;
  ui.webSearchState = failed ? "error" : (results.length ? "" : "empty");
  if (ui.uploadImageSource === "web" && !results.some(r => r.url === ui.uploadImage)) {
    ui.uploadImage = "";
    ui.uploadImageSource = "";
  }
  updateUploadImagePreview();
}

export function chooseWebImage(i) {
  const img = ui.webImages[i];
  if (!img) return;
  ui.uploadImage = img.url;
  ui.uploadImageSource = "web";
  updateUploadImagePreview();
}

export function handleUploadImage(input) {
  const file = input.files && input.files[0];
  input.value = "";
  if (!file) return;
  resizeImageFile(file)
    .then(dataUrl => {
      ui.uploadImage = dataUrl;
      ui.uploadImageSource = "own";
      updateUploadImagePreview();
      showToast("התמונה נוספה למתכון");
    })
    .catch(() => showToast("לא הצלחתי לקרוא את הקובץ — נא לבחור קובץ תמונה"));
}

export function clearUploadImage() {
  ui.uploadImage = "";
  ui.uploadImageSource = "";
  updateUploadImagePreview();
}

export function resetUploadImageSearch() {
  ui.uploadImage = "";
  ui.uploadImageSource = "";
  ui.webImages = [];
  ui.webSearchState = "";
  updateUploadImagePreview();
}
