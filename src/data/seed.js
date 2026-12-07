// נתוני התחלה (דוגמה). בטעינה הראשונה האפליקציה מתחילה מהם.

export const seedPantryItems = [
  { id: 1, name: "צלי כתף בקר טרי (מספר 5)", note: "מדף ייעודי לבשר", zone: "מקרר", kosher: "בשרי", qty: "1.4 ק\"ג", inStock: true },
  { id: 2, name: "שמנת מתוקה 38% לבישול", note: "תוקף: עוד 6 ימים", zone: "מקרר", kosher: "חלבי", qty: "2 יחידות", inStock: true },
  { id: 3, name: "פילה סלמון נורווגי", note: "מחולק ל-4 מנות", zone: "מקפיא", kosher: "פרווה", qty: "800 גרם", inStock: true },
  { id: 4, name: "גבינת פרמזן מיושנת", note: "מגירה חלבית עליונה", zone: "מקרר", kosher: "חלבי", qty: "180 גרם", inStock: true },
  { id: 5, name: "שמן זית כתית מעולה", note: "תבלינים ושמנים", zone: "ארון יבש", kosher: "פרווה", qty: "750 מ\"ל", inStock: true },
  { id: 6, name: "יין אדום יבש קברנה", note: "ארון משקאות ובישול", zone: "ארון יבש", kosher: "פרווה", qty: "1 בקבוק", inStock: true },
  { id: 7, name: "קמח לחם איטלקי", note: "אפייה ויבשים", zone: "ארון יבש", kosher: "פרווה", qty: "2 ק\"ג", inStock: true },
  { id: 8, name: "שוקולד מריר 70%", note: "מדף קונדיטוריה", zone: "ארון יבש", kosher: "פרווה", qty: "300 גרם", inStock: true },
  { id: 9, name: "קינואה אדומה אורגנית", note: "קטניות ודגנים", zone: "ארון יבש", kosher: "פרווה", qty: "500 גרם", inStock: true },
  { id: 10, name: "עגבניות שרי ובצלי שאלוט", note: "מגירת ירקות", zone: "מקרר", kosher: "פרווה", qty: "600 גרם", inStock: true },
  { id: 11, name: "אספרגוס ירוק טרי", note: "מגירת ירקות", zone: "מקרר", kosher: "פרווה", qty: "0", inStock: false },
  { id: 12, name: "מוצרלה בופאלו טרייה", note: "מקרר גבינות", zone: "מקרר", kosher: "חלבי", qty: "0", inStock: false }
];

export const seedRecipes = [
  {
    id: 1,
    title: "תבשיל צלי בקר ביין אדום וירקות שורש",
    desc: "נתח בשר נימוח בציר יין, בצלי שאלוט וטימין טרי — מנה עיקרית קלאסית.",
    kosher: "בשרי",
    level: "בינוני",
    time: "90 דקות",
    servings: "6 סועדים",
    img: "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=900&auto=format&fit=crop&q=85",
    fav: true,
    mine: false,
    ingredients: [
      { name: "צלי כתף בקר טרי (מספר 5)", aisle: "קצבייה, יין ויבשים" },
      { name: "יין אדום יבש קברנה", aisle: "קצבייה, יין ויבשים" },
      { name: "עגבניות שרי ובצלי שאלוט", aisle: "ירקות ועשבים" },
      { name: "שמן זית כתית מעולה", aisle: "קצבייה, יין ויבשים" }
    ],
    steps: [
      "מתבלים את הנתח במלח גס ופלפל שחור וצורבים בסיר כבד עם שמן זית.",
      "מוסיפים בצלי שאלוט, יין אדום וירקות שורש ומביאים לרתיחה עדינה.",
      "מכסים ומבשלים כשעה וחצי עד שהבשר רך ונימוח."
    ],
    reviews: [
      { author: "מיכל אברהמי", rating: 5, text: "הכנתי לשבת בערב — יצא מדויק ברמת מסעדה." }
    ]
  },
  {
    id: 2,
    title: "פפרדלה ברוטב רוזה, שמנת ובזיליקום",
    gluten: true,
    desc: "פסטה עשירה ברוטב עגבניות שרי צלויות, שמנת מתוקה ופרמזן מיושן.",
    kosher: "חלבי",
    level: "קל",
    time: "25 דקות",
    servings: "4 סועדים",
    img: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=900&auto=format&fit=crop&q=85",
    fav: false,
    mine: false,
    ingredients: [
      { name: "שמנת מתוקה 38% לבישול", aisle: "חלב וגבינות" },
      { name: "גבינת פרמזן מיושנת", aisle: "חלב וגבינות" },
      { name: "עגבניות שרי ובצלי שאלוט", aisle: "ירקות ועשבים" },
      { name: "שמן זית כתית מעולה", aisle: "קצבייה, יין ויבשים" }
    ],
    steps: [
      "צולים עגבניות שרי בשמן זית ושום עד להשחמה.",
      "מוסיפים שמנת מתוקה ומצמצמים 4 דקות.",
      "מאחדים עם הפסטה החמה ומגישים עם פרמזן מגורר."
    ],
    reviews: [
      { author: "יונתן לוי", rating: 5, text: "ארוחת ערב מהירה שכולם טורפים." }
    ]
  },
  {
    id: 3,
    title: "פילה סלמון צרוב בשמן זית ועשבי תיבול",
    desc: "צריבה מדויקת על מחבת ברזל עם גרידת לימון, שום קונפי ואספרגוס.",
    kosher: "פרווה",
    level: "קל",
    time: "20 דקות",
    servings: "4 סועדים",
    img: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=900&auto=format&fit=crop&q=85",
    fav: true,
    mine: false,
    ingredients: [
      { name: "פילה סלמון נורווגי", aisle: "קצבייה, יין ויבשים" },
      { name: "שמן זית כתית מעולה", aisle: "קצבייה, יין ויבשים" },
      { name: "אספרגוס ירוק טרי", aisle: "ירקות ועשבים" }
    ],
    steps: [
      "מייבשים היטב את נתחי הסלמון ומתבלים במלח אטלנטי.",
      "צורבים 4 דקות על צד העור ועוד 2 דקות על הצד השני.",
      "מגישים לצד אספרגוס מוקפץ בשמן זית ולימון."
    ],
    reviews: []
  },
  {
    id: 4,
    title: "סלט שוק של קינואה אדומה וירקות צלויים",
    desc: "בטטה אפויה, אבוקדו, גרעיני דלעת וויניגרט הדרים עדין.",
    kosher: "פרווה",
    level: "קל",
    time: "15 דקות",
    servings: "4 סועדים",
    img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&auto=format&fit=crop&q=85",
    fav: false,
    mine: false,
    ingredients: [
      { name: "קינואה אדומה אורגנית", aisle: "קצבייה, יין ויבשים" },
      { name: "שמן זית כתית מעולה", aisle: "קצבייה, יין ויבשים" },
      { name: "עגבניות שרי ובצלי שאלוט", aisle: "ירקות ועשבים" }
    ],
    steps: [
      "מבשלים קינואה אדומה במים רותחים כ-15 דקות ומסננים.",
      "מערבבים עם ירקות טריים ורוטב שמן זית ולימון."
    ],
    reviews: []
  },
  {
    id: 5,
    title: "פיצה נפוליטנית על אבן שמוט ומוצרלה טרייה",
    gluten: true,
    desc: "בצק מחמצת אוורירי עם רוטב סן מרזאנו, מוצרלה בופאלו ושמן בזיליקום.",
    kosher: "חלבי",
    level: "מורכב",
    time: "40 דקות",
    servings: "4 סועדים",
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&auto=format&fit=crop&q=85",
    fav: false,
    mine: false,
    ingredients: [
      { name: "קמח לחם איטלקי", aisle: "קצבייה, יין ויבשים" },
      { name: "מוצרלה בופאלו טרייה", aisle: "חלב וגבינות" },
      { name: "עגבניות שרי ובצלי שאלוט", aisle: "ירקות ועשבים" }
    ],
    steps: [
      "פותחים את הבצק בעדינות בידיים ומורחים רוטב עגבניות.",
      "מפזרים מוצרלה בופאלו ואופים בחום מקסימלי כ-7 דקות."
    ],
    reviews: []
  },
  {
    id: 6,
    title: "טורט שוקולד בלגי מריר וקרם גנאש (פרווה)",
    gluten: true,
    desc: "עוגת קינוח קטיפתית לשבת בבוקר עם 70% מוצקי קקאו.",
    kosher: "פרווה",
    level: "בינוני",
    time: "50 דקות",
    servings: "8 סועדים",
    img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&auto=format&fit=crop&q=85",
    fav: true,
    mine: false,
    ingredients: [
      { name: "שוקולד מריר 70%", aisle: "קצבייה, יין ויבשים" },
      { name: "קמח לחם איטלקי", aisle: "קצבייה, יין ויבשים" },
      { name: "שמן זית כתית מעולה", aisle: "קצבייה, יין ויבשים" }
    ],
    steps: [
      "ממיסים שוקולד מריר ומאחדים עם החומרים היבשים.",
      "אופים 35 דקות ב-175 מעלות ומצפים בגנאש פרווה מבריק."
    ],
    reviews: []
  }
];

export const seedShoppingList = [
  { id: 101, name: "אספרגוס ירוק טרי", aisle: "ירקות ועשבים", source: "חסר במזווה", checked: false },
  { id: 102, name: "מוצרלה בופאלו טרייה", aisle: "חלב וגבינות", source: "חסר במזווה", checked: false }
];

export const seedWeeklyPlan = [
  { day: "ראשון", tag: "שגרה", lunchId: 1, dinnerId: 4 },
  { day: "שני", tag: "שגרה", lunchId: 2, dinnerId: 3 },
  { day: "שלישי", tag: "שגרה", lunchId: 1, dinnerId: 4 },
  { day: "רביעי", tag: "שגרה", lunchId: 5, dinnerId: 3 },
  { day: "חמישי", tag: "הכנות שבת", lunchId: 2, dinnerId: 6 }
];

export const seedShabbatMeals = [
  {
    id: "fri",
    title: "סעודת ליל שבת",
    sub: "ערב שבת • 8 סועדים",
    kosher: "בשרי",
    courses: [
      { label: "מנה ראשונה", recipeId: 3 },
      { label: "מנה עיקרית", recipeId: 1 },
      { label: "קינוח", recipeId: 6 }
    ]
  },
  {
    id: "sat",
    title: "סעודת שבת בבוקר",
    sub: "שחרית • משפחה",
    kosher: "בשרי",
    courses: [
      { label: "פתיחה", recipeId: 4 },
      { label: "מנה עיקרית", recipeId: 1 },
      { label: "קינוח", recipeId: 6 }
    ]
  },
  {
    id: "seuda3",
    title: "סעודה שלישית",
    sub: "מנחה • קליל ואלגנטי",
    kosher: "חלבי",
    courses: [
      { label: "מאפה", recipeId: 5 },
      { label: "פסטה", recipeId: 2 },
      { label: "סלט", recipeId: 4 }
    ]
  }
];

