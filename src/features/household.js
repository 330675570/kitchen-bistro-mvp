// משק בית והעדפות.
import { SWITCH_MAP, householdState } from '../state/store.js';
import { refreshAll } from '../ui/navigation.js';
import { esc, showToast } from '../utils/helpers.js';

export function applyHouseholdToUI() {
  document.getElementById("hh-name-input").value = householdState.name || "";
  document.getElementById("hh-kosher-level").value = householdState.kosherLevel && householdState.kosherLevel !== "כשר" ? householdState.kosherLevel : "";
  document.getElementById("hh-invite-link").value = householdState.inviteLink || "";
  if (householdState.name) {
    document.getElementById("header-hh-label").textContent = `${householdState.name} • ${householdState.kosherLevel}`;
    document.getElementById("header-hh-dot").classList.add("configured");
  }
  Object.keys(SWITCH_MAP).forEach(id => {
    document.getElementById(id).classList.toggle("on", !!householdState.prefs[SWITCH_MAP[id]]);
  });
}

export function toggleSwitch(btn, label) {
  btn.classList.toggle("on");
  const active = btn.classList.contains("on");
  const key = SWITCH_MAP[btn.id];
  if (key) householdState.prefs[key] = active;
  showToast(`${label}: ${active ? 'פעיל' : 'כבוי'}`);
  refreshAll();
}

export function saveHouseholdSettings() {
  const name = document.getElementById("hh-name-input").value.trim();
  const level = document.getElementById("hh-kosher-level").value;
  if (!name) { showToast("נא להזין שם למשק הבית"); return; }

  householdState.name = name;
  householdState.kosherLevel = level || "כשר";
  const slug = "home-" + Math.floor(1000 + Math.random() * 9000);
  householdState.inviteLink = `https://kitchen.app/join/${slug}`;
  document.getElementById("hh-invite-link").value = householdState.inviteLink;

  document.getElementById("header-hh-label").textContent = `${name} • ${householdState.kosherLevel}`;
  document.getElementById("header-hh-dot").classList.add("configured");
  showToast("הגדרות משק הבית נשמרו בהצלחה");
  refreshAll();
}

export function copyInviteLink() {
  const inp = document.getElementById("hh-invite-link");
  if (!inp.value) { showToast("שמור קודם את שם משק הבית כדי להפיק קישור"); return; }
  inp.select();
  const fallback = () => { try { document.execCommand("copy"); } catch (e) {} };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(inp.value).catch(fallback);
  } else {
    fallback();
  }
  showToast("קישור ההזמנה למשפחה הועתק");
}

export function addHouseholdMember() {
  const name = document.getElementById("hh-member-name").value.trim();
  const role = document.getElementById("hh-member-role").value;
  if (!name) { showToast("נא להזין שם מלא של בן/בת המשפחה"); return; }
  householdState.members.push({ id: Date.now(), name, role });
  document.getElementById("hh-member-name").value = "";
  showToast(`${name} צורף/ה למשק הבית`);
  refreshAll();
}

export function removeHouseholdMember(id) {
  const idx = householdState.members.findIndex(m => m.id === id);
  if (idx > -1) householdState.members.splice(idx, 1);
  showToast("בן/בת המשפחה הוסר/ה ממשק הבית");
  refreshAll();
}

export function renderHousehold() {
  const list = document.getElementById("hh-members-list");
  if (!householdState.members.length) {
    list.innerHTML = `<div class="empty-state">טרם צורפו בני משפחה. מלא את השדות למטה כדי להוסיף מנהלת משק בית או בני משפחה.</div>`;
  } else {
    list.innerHTML = householdState.members.map(m => `
      <div class="member-row">
        <div>
          <strong>${esc(m.name)}</strong>
          <div style="font-size:0.82rem; color:var(--ink-muted);">${m.role === 'מנהלת משק בית' ? 'הרשאות עריכה וניהול מלאות' : 'עדכון חוסרים במזווה וקניות'}</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="role-badge">${esc(m.role)}</span>
          <button class="link-action" style="color:var(--meat); font-size:0.8rem;" onclick="removeHouseholdMember(${m.id})">הסר</button>
        </div>
      </div>
    `).join("");
  }
}

