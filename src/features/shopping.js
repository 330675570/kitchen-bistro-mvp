// רשימת קניות.
import { pantryItems, shoppingList, ui } from '../state/store.js';
import { closeModal } from '../ui/modal.js';
import { refreshAll } from '../ui/navigation.js';
import { esc, showToast } from '../utils/helpers.js';

export function setShoppingAisle(aisle, btn) {
  ui.activeShoppingAisle = aisle;
  document.querySelectorAll("#shopping-aisle-filters .filter-btn").forEach(b => b.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderShopping();
}

export function toggleShoppingCheck(id) {
  const item = shoppingList.find(s => s.id === id);
  if (!item) return;
  item.checked = !item.checked;
  refreshAll();
}

export function syncMissingFromPantry(notify) {
  let added = 0;
  pantryItems.filter(p => !p.inStock).forEach(p => {
    if (!shoppingList.some(s => s.name === p.name && !s.checked)) {
      const aisle = p.kosher === "חלבי" ? "חלב וגבינות" : (p.zone === "מקרר" && p.kosher === "פרווה" ? "ירקות ועשבים" : "קצבייה, יין ויבשים");
      shoppingList.push({ id: Date.now() + Math.random(), name: p.name, aisle, source: "חסר במזווה", checked: false });
      added++;
    }
  });
  if (notify) showToast(added ? `סונכרנו ${added} חוסרים מהמזווה` : "הרשימה כבר מסונכרנת במלואה עם המזווה");
  refreshAll();
}

export function moveCheckedToPantry() {
  const checked = shoppingList.filter(s => s.checked);
  if (!checked.length) { showToast("סמן קודם פריטים שנרכשו בעגלה"); return; }
  checked.forEach(item => {
    const p = pantryItems.find(x => x.name === item.name);
    if (p) {
      p.inStock = true;
      p.qty = "נרכש (במלאי)";
    } else {
      pantryItems.unshift({ id: Date.now() + Math.random(), name: item.name, note: "הועבר מהקניות", zone: "מקרר", kosher: "פרווה", qty: "1 יחידה", inStock: true });
    }
  });
  for (let i = shoppingList.length - 1; i >= 0; i--) {
    if (shoppingList[i].checked) shoppingList.splice(i, 1);
  }
  showToast(`${checked.length} פריטים הועברו בהצלחה אל המזווה הביתי`);
  refreshAll();
}

export function openAddShoppingModal() {
  const modal = document.getElementById("app-modal");
  document.getElementById("app-modal-content").innerHTML = `
    <span class="eyebrow">רשימת קניות</span>
    <h3 style="font-size:1.5rem; margin-bottom:16px;">הוספת פריט לרשימת הקניות</h3>
    <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:20px;">
      <input type="text" id="ms-name" class="form-control" placeholder="שם הפריט וכמות..." />
      <select id="ms-aisle" class="form-control">
        <option value="ירקות ועשבים">שוק ירקות ועשבים</option>
        <option value="חלב וגבינות">מחלקת חלב וגבינות</option>
        <option value="קצבייה, יין ויבשים">קצבייה, יין ויבשים</option>
      </select>
    </div>
    <div style="display:flex; justify-content:flex-end; gap:10px;">
      <button class="btn btn-outline-soft btn-sm" onclick="closeModal()">ביטול</button>
      <button class="btn btn-dark btn-sm" onclick="saveNewShoppingItem()">הוסף לרשימה</button>
    </div>
  `;
  modal.classList.add("open");
}

export function saveNewShoppingItem() {
  const name = document.getElementById("ms-name").value.trim();
  if (!name) { showToast("נא להזין שם פריט"); return; }
  shoppingList.push({ id: Date.now(), name, aisle: document.getElementById("ms-aisle").value, source: "נוסף ידנית", checked: false });
  closeModal();
  showToast(`"${name}" נוסף לרשימת הקניות`);
  refreshAll();
}

export function renderShopping() {
  const outCount = pantryItems.filter(p => !p.inStock).length;
  document.getElementById("shopping-gen-summary").textContent =
    `במזווה יש כרגע ${outCount} פריטים שסומנו "נגמר" • ברשימה מופיעים ${shoppingList.length} פריטים.`;

  const aisles = ["ירקות ועשבים", "חלב וגבינות", "קצבייה, יין ויבשים"];
  const visibleAisles = ui.activeShoppingAisle === "all" ? aisles : [ui.activeShoppingAisle];

  document.getElementById("shopping-board").innerHTML = visibleAisles.map(aisle => {
    const items = shoppingList.filter(s => s.aisle === aisle);
    return `
      <div class="aisle-card">
        <div class="aisle-head">
          <h3>${esc(aisle)}</h3>
          <span class="aisle-meta">${items.length} פריטים</span>
        </div>
        ${!items.length
          ? `<div class="empty-state" style="padding:20px;">אין פריטים ממתינים במחלקה זו.</div>`
          : items.map(it => `
            <div class="aisle-row" onclick="toggleShoppingCheck(${it.id})">
              <div class="aisle-left">
                <span class="check-box ${it.checked ? 'checked' : ''}">
                  ${it.checked ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                </span>
                <span style="${it.checked ? 'text-decoration:line-through; color:var(--ink-muted);' : ''}">${esc(it.name)}</span>
              </div>
              <span class="aisle-meta">${esc(it.source)}</span>
            </div>
          `).join("")
        }
      </div>
    `;
  }).join("");
}

