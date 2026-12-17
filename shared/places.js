// Public places in the pilot area. Source: ported from the old RIFF app (checked against official sources 2026-11-24).
// Street-level coordinates, not exact doors. Entries with demo: true are ideas, not real venues.
export const placeCategories = [['all', 'הכול'], ['shop', 'חנויות'], ['practice', 'חזרות'], ['learn', 'לימוד'], ['stage', 'הופעות'], ['community', 'קהילה']]
export const places = [
  { id: 'kleyzemer', lat: 31.24435, lon: 34.80881, name: 'כלי זמר באר שבע', city: 'באר שבע', address: 'הבורסקאי 1, קריית העסקים', categories: ['shop'], description: 'סניף רשת כלי נגינה. גיטרה, ציוד נלווה, מחיר ומלאי בודקים מול הסניף.', url: 'https://www.kley-zemer.co.il/branches', checked: '2026-11-24' },
  { id: 'marom', lat: 31.24142, lon: 34.7906, name: 'מרום כלי נגינה', city: 'באר שבע', address: 'יאיר שטרן 55', categories: ['shop'], description: 'חנות כלי נגינה. לבירור גיטרות, מלאי ומחיר פונים ישירות לחנות.', url: 'https://www.marom-music.com/contact/', checked: '2026-11-24' },
  { id: 'tammuz', lat: 31.23862, lon: 34.78698, name: 'תמוז — בית למוזיקה', city: 'באר שבע', address: 'הרצל 12', categories: ['practice', 'learn', 'stage'], description: 'חדרי חזרות, הופעות, קורסים וסדנאות. המחיר וזמינות החדרים דורשים בירור מול המקום.', url: 'https://www.tammuz-music.com/', checked: '2026-11-24' },
  { id: 'feedback', lat: 31.24187, lon: 34.79002, name: 'פידבק סטודיו', city: 'באר שבע', address: 'הרצל 27', categories: ['practice'], description: 'חדר חזרות להרכבים. אין ברשימה מחיר מאומת או זמינות בזמן אמת.', url: 'https://www.feedbackstudio.co.il/חדר-חזרות', checked: '2026-11-24' },
  { id: 'meitar-learn', lat: 31.32709, lon: 34.93844, name: 'מעגל גיטרות למתחילים', city: 'מיתר', categories: ['learn', 'community'], demo: true, description: 'רעיון לדמו: לומדים שלושה אקורדים ומנגנים יחד. אין אירוע מתוכנן, כתובת או הרשמה פעילה.' },
  { id: 'ofakim-stage', lat: 31.31258, lon: 34.62085, name: 'במה פתוחה של RIFF', city: 'אופקים', categories: ['stage', 'community'], demo: true, description: 'רעיון לדמו: קטע קצר לכל הרכב. המקום והתאריך טרם נקבעו; זה אינו אירוע אמיתי.' },
  { id: 'omer-jam', lat: 31.26594, lon: 34.84762, name: 'נפגשים לג׳אם', city: 'עומר', categories: ['community'], demo: true, description: 'מפגש קהילה לדוגמה בלבד. אין אישורי הגעה ולא נשלחות הזמנות.' },
]
