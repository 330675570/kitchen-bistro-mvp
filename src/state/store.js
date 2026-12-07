// מצב האפליקציה (state) ושמירה ב-localStorage.
import { OLD_DEFAULT_IMG, pickRecipeImage } from '../utils/images.js';
import { seedPantryItems, seedRecipes, seedShabbatMeals, seedShoppingList, seedWeeklyPlan } from '../data/seed.js';

// ---- הנתונים הראשיים ----
export const pantryItems = structuredClone(seedPantryItems);
export const recipes = structuredClone(seedRecipes);
export const shoppingList = structuredClone(seedShoppingList);
export const weeklyPlan = structuredClone(seedWeeklyPlan);
export const shabbatMeals = structuredClone(seedShabbatMeals);

// ---- מצב ממשק (פילטרים, בחירות נוכחיות) ----
export const ui = {
  homeKosherFilter: "הכל",
  homeLevelFilter: "הכל",
  pantryZoneFilter: "הכל",
  pantryKosherFilter: "הכל",
  pantryStatusFilter: "all",
  bookTabFilter: "all",
  activeRecipeId: 1,
  activeShoppingAisle: "all",
  selectedReviewRating: 5,
  uploadKosher: "בשרי",
  uploadIngredientsTemp: [],
  uploadImage: "",
  uploadImageSource: "",
  webImages: [],
  webSearchState: ""
};

export const householdState = {
  name: "",
  kosherLevel: "",
  inviteLink: "",
  members: [],
  prefs: { separation: true, shabbatFilter: true, gluten: false, veg: false }
};

export const SWITCH_MAP = { "sw-separation": "separation", "sw-shabbat-filter": "shabbatFilter", "sw-gluten": "gluten", "sw-veg": "veg" };

export const adminState = {
  pendingRecipes: [],
  masterIngredients: [],
  reports: []
};

export const STORE_KEY = "kitchen-bistro-v1";

export function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      pantryItems, recipes, shoppingList, weeklyPlan, shabbatMeals, householdState, adminState
    }));
  } catch (e) {}
}

export function replaceArr(target, src) { if (Array.isArray(src)) { target.splice(0, target.length, ...src); } }

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    replaceArr(pantryItems, d.pantryItems);
    replaceArr(recipes, d.recipes);
    replaceArr(shoppingList, d.shoppingList);
    replaceArr(weeklyPlan, d.weeklyPlan);
    replaceArr(shabbatMeals, d.shabbatMeals);
    if (d.householdState) {
      Object.assign(householdState, d.householdState);
      householdState.prefs = Object.assign({ separation: true, shabbatFilter: true, gluten: false, veg: false }, d.householdState.prefs || {});
    }
    if (d.adminState) Object.assign(adminState, d.adminState);
    // תיקון מתכונים ישנים שנשמרו עם התמונה הקבועה הלא קשורה
    [...recipes, ...adminState.pendingRecipes].forEach(r => {
      if (r.img === OLD_DEFAULT_IMG) r.img = pickRecipeImage(r.title, r.desc);
    });
  } catch (e) {}
}

