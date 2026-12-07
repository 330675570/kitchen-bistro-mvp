// מסך המזווה.
import { pantryItems, shoppingList, ui } from '../state/store.js';
import { closeModal } from '../ui/modal.js';
import { refreshAll } from '../ui/navigation.js';
import { esc, kosherClass, showToast } from '../utils/helpers.js';

export function setPantryStatus(val, btn) {
  ui.pantryStatusFilter = val;
  document.querySelectorAll("#pantry-status-filters .filter-btn").forEach(b => b.classList.remove("is-active"));
  btn.classList.add("is-active");
  renderPantry();
}

export function setPantryZone(zone) {
  ui.pantryZoneFilter = zone;
  renderPantry();
}

export function setPantryKosher(k) {
  ui.pantryKosherFilter = k;
  renderPantry();
}

export function togglePantryStock(id, setInStock) {
  const item = pantryItems.find(p => p.id === id);
  if (!item) return;
  item.inStock = setInStock;
  if (!setInStock) {
    item.qty = "0";
    const exists = shoppingList.find(s => s.name === item.name && !s.checked);
    if (!exists) {
      const aisle = item.kosher === "חלבי" ? "חלב וגבינות" : (item.zone === "מקרר" && item.kosher === "פרווה" ? "ירקות ועשבים" : "קצבייה, יין ויבשים");
      shoppingList.push({ id: Date.now(), name: item.name, aisle, source: "נגמר במזווה", checked: false });
    }
    showToast(`"${item.name}" סומן כנגמר והועבר לרשימת הקניות`);
  } else {
    if (item.qty === "0") item.qty = "1 יחידה";
    showToast(`"${item.name}" עודכן כקיים במלאי`);
  }
  refreshAll();
}

export function openAddPantryModal() {
  const modal = document.getElementById("app-modal");
  document.getElementById("app-modal-content").innerHTML = `
    <span class="eyebrow">הוספת מלאי</span>
    <h3 style="font-size:1.55rem; margin-bottom:16px;">הוספת מוצר למזווה הדיגיטלי</h3>
    <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:20px;">
      <input type="text" id="mp-name" class="form-control" placeholder="שם המוצר..." />
      <select id="mp-zone" class="form-control">
        <option value="מקרר">אחסון: מקרר</option>
        <option value="מקפיא">אחסון: מקפיא</option>
        <option value="ארון יבש">אחסון: ארון יבש</option>
      </select>
      <select id="mp-kosher" class="form-control">
        <option value="פרווה">כשרות: פרווה</option>
        <option value="חלבי">כשרות: חלבי</option>
        <option value="בשרי">כשרות: בשרי</option>
      </select>
      <input type="text" id="mp-qty" class="form-control" placeholder="כמות (למשל: 500 גרם / 2 יח)" />
    </div>
    <div style="display:flex; justify-content:flex-end; gap:10px;">
      <button class="btn btn-outline-soft btn-sm" onclick="closeModal()">ביטול</button>
      <button class="btn btn-dark btn-sm" onclick="saveNewPantryItem()">הוסף למזווה</button>
    </div>
  `;
  modal.classList.add("open");
}

export function saveNewPantryItem() {
  const name = document.getElementById("mp-name").value.trim();
  if (!name) { showToast("נא להזין שם מוצר"); return; }
  pantryItems.unshift({
    id: Date.now(),
    name,
    note: "נוסף ידנית",
    zone: document.getElementById("mp-zone").value,
    kosher: document.getElementById("mp-kosher").value,
    qty: document.getElementById("mp-qty").value.trim() || "1 יחידה",
    inStock: true
  });
  closeModal();
  showToast(`"${name}" נוסף למזווה`);
  refreshAll();
}

export function renderPantry() {
  const zones = ["הכל", "מקרר", "מקפיא", "ארון יבש"];
  document.getElementById("pantry-zone-list").innerHTML = zones.map(z => {
    const cnt = z === "הכל" ? pantryItems.length : pantryItems.filter(p => p.zone === z).length;
    return `<button class="zone-item ${ui.pantryZoneFilter === z ? 'active' : ''}" onclick="setPantryZone('${z}')"><span>${z}</span><span>${cnt}</span></button>`;
  }).join("");

  const koshers = ["הכל", "בשרי", "חלבי", "פרווה"];
  document.getElementById("pantry-kosher-list").innerHTML = koshers.map(k => {
    const cnt = k === "הכל" ? pantryItems.length : pantryItems.filter(p => p.kosher === k).length;
    const badge = k === "הכל" ? `<span>הכל</span>` : `<span class="k-tag ${kosherClass(k)}"><span class="k-dot"></span>${k}</span>`;
    return `<button class="kosher-side-btn ${ui.pantryKosherFilter === k ? 'active' : ''}" onclick="setPantryKosher('${k}')">${badge}<span style="font-size:0.82rem;">${cnt}</span></button>`;
  }).join("");

  const q = (document.getElementById("pantry-search-input").value || "").trim().toLowerCase();
  const filtered = pantryItems.filter(p => {
    const zOk = ui.pantryZoneFilter === "הכל" || p.zone === ui.pantryZoneFilter;
    const kOk = ui.pantryKosherFilter === "הכל" || p.kosher === ui.pantryKosherFilter;
    const sOk = ui.pantryStatusFilter === "all" || (ui.pantryStatusFilter === "in" ? p.inStock : !p.inStock);
    const qOk = !q || p.name.toLowerCase().includes(q) || p.note.toLowerCase().includes(q);
    return zOk && kOk && sOk && qOk;
  });

  const body = document.getElementById("pantry-table-body");
  let html = `
    <div class="pantry-row header-row">
      <span>מוצר ומיקום אחסון</span>
      <span>כשרות</span>
      <span>כמות נוכחית</span>
      <span>עדכון סטטוס מהיר</span>
    </div>
  `;

  if (!filtered.length) {
    html += `<div class="empty-state">לא נמצאו מוצרים במזווה התואמים לחיפוש.</div>`;
  } else {
    html += filtered.map(p => `
      <div class="pantry-row">
        <div>
          <div class="item-name-main">${esc(p.name)}</div>
          <div class="item-sub-note">${esc(p.zone)} • ${esc(p.note)}</div>
        </div>
        <div><span class="k-tag ${kosherClass(p.kosher)}"><span class="k-dot"></span>${esc(p.kosher)}</span></div>
        <div>${esc(p.qty)}</div>
        <div class="stock-switch">
          <button class="stock-opt ${p.inStock ? 'active-in' : ''}" onclick="togglePantryStock(${p.id}, true)">קיים במלאי</button>
          <button class="stock-opt ${!p.inStock ? 'active-out' : ''}" onclick="togglePantryStock(${p.id}, false)">נגמר</button>
        </div>
      </div>
    `).join("");
  }
  body.innerHTML = html;
}

