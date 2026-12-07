// בחירת תמונה למתכון: לפי מילות מפתח בשם ובתיאור, או תמונה שהמשתמש העלה.

const IMG = (id) => `https://images.unsplash.com/photo-${id}?w=900&auto=format&fit=crop&q=85`;

// הסדר חשוב: הקטגוריה הראשונה שמתאימה היא זו שנבחרת
const CATEGORIES = [
  { name: "קינוח", img: IMG("1578985545062-69928b1d9587"),
    words: ["עוגה", "עוגת", "עוגות", "קרמבו", "שוקולד", "טורט", "קינוח", "עוגיות", "בראוניז", "מוס", "גנאש", "קרם", "מאפין", "פאי", "טארט"] },
  { name: "פיצה ומאפים", img: IMG("1513104890138-7c749659a591"),
    words: ["פיצה", "פוקאצ'ה", "פוקצ'ה", "בצק", "לחם", "חלה", "חלות", "מאפה", "פשטידה", "בורקס"] },
  { name: "פסטה", img: IMG("1551183053-bf91a1d81141"),
    words: ["פסטה", "ספגטי", "פפרדלה", "לזניה", "רביולי", "ניוקי", "אטריות", "מקרוני", "פנה", "פטוצ'יני", "רוזה"] },
  { name: "דגים", img: IMG("1519708227418-c8fd9a32b7a2"),
    words: ["דג", "דגים", "סלמון", "טונה", "אמנון", "לברק", "בורי", "דניס", "מושט", "חריימה"] },
  { name: "בשר ועוף", img: IMG("1588168333986-5078d3ae3976"),
    words: ["בשר", "בקר", "צלי", "עוף", "עופות", "חזה", "שניצל", "קציצות", "כבש", "אסאדו", "המבורגר", "פרגית", "שוקיים", "טשולנט", "חמין", "תבשיל"] },
  { name: "סלט", img: IMG("1512621776951-a57141f2eefd"),
    words: ["סלט", "ירקות", "קינואה", "חסה", "בולגור", "טבולה"] }
];

function findCategory(text) {
  const t = (text || "").toLowerCase();
  return CATEGORIES.find(c => c.words.some(w => t.includes(w)));
}

// תמונת ברירת מחדל מעוצבת (בלי צילום) כשלא נמצאה התאמה
export function placeholderImage(title) {
  const safe = String(title || "מתכון חדש").replace(/[<>&"']/g, "").slice(0, 34);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="675" viewBox="0 0 900 675">
    <rect width="900" height="675" fill="#F3ECE0"/>
    <rect x="30" y="30" width="840" height="615" fill="none" stroke="#B08D57" stroke-width="2"/>
    <path d="M450 230 L462 268 L500 280 L462 292 L450 330 L438 292 L400 280 L438 268 Z" fill="none" stroke="#B08D57" stroke-width="3"/>
    <text x="450" y="410" text-anchor="middle" font-family="Georgia, serif" font-size="44" fill="#1A1C19" direction="rtl">${safe}</text>
    <text x="450" y="460" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" letter-spacing="4" fill="#B08D57">ATELIER CULINAIRE</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// מחזיר תמונה מתאימה: קודם לפי השם, ואם אין – לפי התיאור, ואם אין – תמונת ברירת מחדל
export function pickRecipeImage(title, desc) {
  const cat = findCategory(title) || findCategory(desc);
  return cat ? cat.img : placeholderImage(title);
}

// הקטנת תמונה שהמשתמש העלה, כדי שתיכנס לשמירה בדפדפן
export function resizeImageFile(file, maxSize = 900) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) { reject(new Error("not-image")); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode-failed"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// התמונה הקבועה הישנה – לתיקון מתכונים שכבר נשמרו איתה
export const OLD_DEFAULT_IMG = IMG("1547592180-85f173990554");

// ================= חיפוש תמונות באינטרנט =================
// מקורות חופשיים שלא דורשים מפתח: ויקיפדיה העברית, ואם אין שם מספיק – ויקישיתוף.

const searchCache = new Map();

function apiUrl(base, params) {
  const q = new URLSearchParams({ format: "json", origin: "*", ...params });
  return `${base}?${q.toString()}`;
}

async function searchHebrewWikipedia(query) {
  const url = apiUrl("https://he.wikipedia.org/w/api.php", {
    action: "query", generator: "search", gsrsearch: query, gsrlimit: "10",
    prop: "pageimages", piprop: "thumbnail", pithumbsize: "800"
  });
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  const pages = Object.values((data.query && data.query.pages) || {});
  return pages
    .filter(p => p.thumbnail && p.thumbnail.source)
    .sort((a, b) => (a.index || 0) - (b.index || 0))
    .map(p => ({ url: p.thumbnail.source, title: p.title, source: "ויקיפדיה" }));
}

async function searchWikimediaCommons(query) {
  const url = apiUrl("https://commons.wikimedia.org/w/api.php", {
    action: "query", generator: "search", gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6", gsrlimit: "12",
    prop: "imageinfo", iiprop: "url|mime", iiurlwidth: "800"
  });
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  const pages = Object.values((data.query && data.query.pages) || {});
  return pages
    .filter(p => p.imageinfo && p.imageinfo[0] && /image\/(jpeg|png|webp)/.test(p.imageinfo[0].mime))
    .sort((a, b) => (a.index || 0) - (b.index || 0))
    .map(p => ({
      url: p.imageinfo[0].thumburl || p.imageinfo[0].url,
      title: p.title.replace(/^File:|^קובץ:/, ""),
      source: "ויקישיתוף"
    }));
}

// מחזיר עד 6 תמונות מהאינטרנט לפי שם המנה
export async function searchImages(query, limit = 6) {
  const q = String(query || "").trim();
  if (q.length < 2) return [];
  if (searchCache.has(q)) return searchCache.get(q);
  let results = [];
  let failures = 0;
  try { results = await searchHebrewWikipedia(q); } catch (e) { failures++; }
  if (results.length < limit) {
    try { results = results.concat(await searchWikimediaCommons(q)); } catch (e) { failures++; }
  }
  // אם שני המקורות נכשלו (למשל אין אינטרנט או שהאתר חסום) – מדווחים על שגיאה ולא שומרים בזיכרון
  if (failures === 2) throw new Error("search-unavailable");
  const seen = new Set();
  results = results.filter(r => !seen.has(r.url) && seen.add(r.url)).slice(0, limit);
  searchCache.set(q, results);
  return results;
}
