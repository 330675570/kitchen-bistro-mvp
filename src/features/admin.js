// לוח ניהול מערכת.
import { selectUploadKosher, setWizardStep, updateUploadImagePreview } from './recipes.js';
import { adminState, householdState, recipes, ui } from '../state/store.js';
import { navigate, refreshAll } from '../ui/navigation.js';
import { esc, kosherClass, showToast } from '../utils/helpers.js';

export function approvePendingRecipe(id) {
  const idx = adminState.pendingRecipes.findIndex(r => r.id === id);
  if (idx === -1) return;
  const rec = adminState.pendingRecipes.splice(idx, 1)[0];
  recipes.unshift(rec);
  showToast(`"${rec.title}" אושר ופורסם בספר המתכונים!`);
  refreshAll();
}

export function rejectPendingRecipe(id) {
  const idx = adminState.pendingRecipes.findIndex(r => r.id === id);
  if (idx === -1) return;
  const rec = adminState.pendingRecipes.splice(idx, 1)[0];
  document.getElementById("up-title").value = rec.title;
  document.getElementById("up-desc").value = rec.desc;
  document.getElementById("up-steps").value = rec.steps.join("\n");
  document.getElementById("up-author").value = rec.author || "";
  const lvl = document.getElementById("up-level");
  const opt = [...lvl.options].find(o => o.value.startsWith(rec.level + "|"));
  if (opt) lvl.value = opt.value;
  ui.uploadIngredientsTemp = rec.ingredients.map(i => ({ ...i }));
  ui.webImages = [];
  ui.webSearchState = "";
  ui.uploadImage = rec.img && !rec.img.startsWith("data:image/svg") ? rec.img : "";
  ui.uploadImageSource = !ui.uploadImage ? "" : (rec.img.startsWith("data:") ? "own" : "web");
  const kBtn = [...document.querySelectorAll("#up-kosher-choices .kosher-choice")].find(b => b.textContent.trim() === rec.kosher);
  if (kBtn) selectUploadKosher(rec.kosher, kBtn);
  updateUploadImagePreview();
  setWizardStep(1);
  navigate("recipes");
  setTimeout(() => document.getElementById("upload-studio").scrollIntoView({ behavior: "smooth" }), 350);
  showToast(`"${rec.title}" הוחזר לתיקון — הפרטים נטענו לטופס ההעלאה`);
}

export function addMasterIngredient() {
  const name = document.getElementById("admin-ing-name").value.trim();
  if (!name) { showToast("נא להזין שם מצרך למאגר"); return; }
  adminState.masterIngredients.unshift({
    id: Date.now(),
    name,
    zone: document.getElementById("admin-ing-zone").value,
    kosher: document.getElementById("admin-ing-kosher").value
  });
  document.getElementById("admin-ing-name").value = "";
  showToast(`"${name}" נוסף למאגר המצרכים המרכזי`);
  refreshAll();
}

export function removeMasterIngredient(id) {
  const idx = adminState.masterIngredients.findIndex(m => m.id === id);
  if (idx > -1) adminState.masterIngredients.splice(idx, 1);
  showToast("המצרך הוסר מהמאגר");
  refreshAll();
}

export function addAdminReport() {
  const txt = document.getElementById("admin-report-text").value.trim();
  if (!txt) { showToast("נא להזין תיאור דיווח"); return; }
  adminState.reports.unshift({ id: Date.now(), text: txt, resolved: false });
  document.getElementById("admin-report-text").value = "";
  showToast("הדיווח נרשם לטיפול המערכת");
  refreshAll();
}

export function toggleResolveReport(id) {
  const rep = adminState.reports.find(r => r.id === id);
  if (!rep) return;
  rep.resolved = !rep.resolved;
  showToast(rep.resolved ? "הדיווח סומן כטופל" : "הדיווח נפתח מחדש");
  refreshAll();
}

export function renderAdmin() {
  document.getElementById("adm-kpi-pending").textContent = adminState.pendingRecipes.length;
  document.getElementById("adm-kpi-ing").textContent = adminState.masterIngredients.length;
  document.getElementById("adm-kpi-users").textContent = householdState.members.length;
  document.getElementById("adm-kpi-reports").textContent = adminState.reports.filter(r => !r.resolved).length;

  const table = document.getElementById("admin-approvals-table");
  let tHtml = `
    <div class="admin-row head">
      <span>שם המתכון</span>
      <span>כותב/ת</span>
      <span>סיווג כשרות</span>
      <span>סטטוס</span>
      <span>פעולות בקרה</span>
    </div>
  `;
  if (!adminState.pendingRecipes.length) {
    tHtml += `<div class="empty-state">אין כרגע מתכונים הממתינים לאישור. שלח מתכון חדש מ"ספר והעלאה" והוא יופיע כאן לבדיקה ואישור.</div>`;
  } else {
    tHtml += adminState.pendingRecipes.map(r => `
      <div class="admin-row">
        <div>
          <strong>${esc(r.title)}</strong>
          <div class="item-sub-note">${esc(r.time)} • ${r.ingredients.length} מצרכים</div>
        </div>
        <span>${esc(r.author || 'כותב/ת')}</span>
        <div><span class="k-tag ${kosherClass(r.kosher)}"><span class="k-dot"></span>${esc(r.kosher)}</span></div>
        <span>ממתין לבדיקה</span>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-forest btn-sm" onclick="approvePendingRecipe(${r.id})">אשר ופרסם</button>
          <button class="btn btn-outline-soft btn-sm" onclick="rejectPendingRecipe(${r.id})">החזר לתיקון</button>
        </div>
      </div>
    `).join("");
  }
  table.innerHTML = tHtml;

  const masterEl = document.getElementById("admin-master-ing-list");
  if (!adminState.masterIngredients.length) {
    masterEl.innerHTML = `<div class="empty-state">מאגר המצרכים ריק. הוסף מצרכים למעלה כדי לתחזק את המאגר המרכזי.</div>`;
  } else {
    masterEl.innerHTML = adminState.masterIngredients.map(m => `
      <div class="member-row">
        <div>
          <strong>${esc(m.name)}</strong>
          <div style="font-size:0.8rem; color:var(--ink-muted);">${esc(m.zone)} • ${esc(m.kosher)}</div>
        </div>
        <button class="btn btn-outline-soft btn-sm" onclick="removeMasterIngredient(${m.id})">מחק</button>
      </div>
    `).join("");
  }

  const repEl = document.getElementById("admin-reports-list");
  if (!adminState.reports.length) {
    repEl.innerHTML = `<div class="empty-state">אין דיווחים פתוחים במערכת כרגע.</div>`;
  } else {
    repEl.innerHTML = adminState.reports.map(r => `
      <div class="member-row">
        <div style="${r.resolved ? 'opacity:0.55; text-decoration:line-through;' : ''}">
          <strong>${esc(r.text)}</strong>
          <div style="font-size:0.8rem; color:var(--ink-muted);">${r.resolved ? 'טופל' : 'ממתין לטיפול'}</div>
        </div>
        <button class="btn btn-dark btn-sm" onclick="toggleResolveReport(${r.id})">${r.resolved ? 'פתח מחדש' : 'סמן כטופל'}</button>
      </div>
    `).join("");
  }
}

