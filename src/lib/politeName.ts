// סינון בסיסי של מילים פוגעניות בשם שנשלח בקישור לבעלי עסקים אמיתיים.
// בודקים מילים שלמות, כדי שלא ייחסמו שמות תמימים כמו "תזונה", "מגזין" או "כוס קפה".

const HEBREW = [
  'זונה', 'זונות', 'שרמוטה', 'שרמוטות', 'שרמוט', 'מניאק', 'מניאקים', 'מניאקית', 'חרא', 'חארות',
  'כוסאמו', 'קוקסינל', 'קקסינל', 'מתרומם',
  'מזדיין', 'מזדיינת', 'מזדיינים', 'תזדיין', 'תזדייני', 'תזדיינו', 'להזדיין', 'לזיין', 'מזיין', 'זיון', 'זיונים',
  'מפגר', 'מפגרת', 'מפגרים', 'מטומטם', 'מטומטמת', 'מטומטמים', 'אידיוט', 'אידיוטית', 'אידיוטים', 'דביל', 'דבילים',
  'גנב', 'גנבת', 'גנבים', 'נוכל', 'נוכלת', 'נוכלים', 'רמאי', 'רמאית', 'רמאים', 'שקרן', 'שקרנית', 'שקרנים',
  'כושי', 'כושית', 'כושים', 'ערבוש', 'ערבושים', 'נאצי', 'נאצית', 'נאצים', 'היטלר', 'פדופיל', 'פדופילים', 'אונס',
]
// "מזין", "הזין" ו"תחת" הן מילים רגילות, ולכן הצורות הפוגעניות רשומות בדיוק כמו שהן
const HEBREW_EXACT = ['זין', 'לזין', 'בזין', 'בתחת']
const HEBREW_ANYWHERE = ['שרמוט', 'כוסאמק', 'כוסאמא', 'כוסאומו', 'כוסאוחתק', 'כוסעמק', 'מותלערבים', 'מותליהודים', 'מוותלערבים', 'מוותליהודים']
const ENGLISH = [
  'shit', 'shitty', 'bullshit', 'bitch', 'bitches', 'cunt', 'cunts', 'dick', 'dicks', 'dickhead', 'pussy', 'whore', 'whores',
  'slut', 'sluts', 'fag', 'fags', 'faggot', 'faggots', 'nigga', 'niggas', 'nazi', 'nazis', 'hitler', 'rape', 'rapist',
  'retard', 'retards', 'retarded', 'kike', 'asshole', 'assholes', 'bastard', 'porn', 'pedo', 'pedophile', 'scammer', 'scammers',
]
const ENGLISH_ANYWHERE = ['fuck', 'nigger', 'asshole', 'motherf']

const FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }
const LEET: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '!': 'i' }

const plain = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[ךםןףץ]/g, (c) => FINALS[c])

const words = new Set([...HEBREW, ...HEBREW_EXACT, ...ENGLISH].map(plain))
const prefixed = new Set(HEBREW.map(plain))
const anywhere = [...HEBREW_ANYWHERE, ...ENGLISH_ANYWHERE].map(plain)

function badWord(w: string) {
  if (words.has(w)) return true
  // ה', ו', ב', ל', מ', ש', כ' בתחילת מילה: "הגנבים", "והשרמוטה"
  return [1, 2].some((n) => /^[והבלמשכ]+$/.test(w.slice(0, n)) && prefixed.has(w.slice(n)))
}

export function isPolite(name: string) {
  const text = plain(name)
  // "sh1t" נבדק גם כאותיות, אבל רק בתוך מילה שיש בה אותיות באנגלית
  const parts = text
    .split(/[\s\-&+]+/)
    .map((w) => (/[a-z]/.test(w) ? w.replace(/[013457!]/g, (c) => LEET[c]) : w).replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean)
  // אותיות מופרדות ברווחים מתחברות למילה אחת
  const tokens: string[] = []
  let letters = ''
  for (const p of parts) {
    if ([...p].length === 1) {
      letters += p
      continue
    }
    if (letters) tokens.push(letters)
    letters = ''
    tokens.push(p)
  }
  if (letters) tokens.push(letters)

  // כל מילה נבדקת גם אחרי צמצום אותיות שחוזרות ("fuuuck"), וזוגות מילים נבדקים מחוברים ("כוס אמק")
  const squeeze = (w: string) => w.replace(/(\p{L})\1+/gu, '$1')
  const single = [...tokens, ...tokens.map(squeeze)]
  const joined = tokens.slice(1).map((t, i) => tokens[i] + t)
  const hit = [...single, ...joined, ...joined.map(squeeze)].some((w) => anywhere.some((b) => w.includes(b)))
  return !hit && !single.some(badWord)
}
