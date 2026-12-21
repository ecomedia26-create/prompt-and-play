// תוכן מגרש המשחקים של נוגה. הכול רץ בדפדפן, בלי שרת ובלי עלות.

export type Field = { id: string; label: string; search: string; thing: string; hidden: string; mistake: string }

export const FIELDS: Field[] = [
  { id: 'rest', label: 'מסעדה או בית קפה', search: 'מסעדה ליד הבית', thing: 'המנה שכולם מזמינים', hidden: 'מה שקורה במטבח לפני שהדלת נפתחת', mistake: 'מנה אחת בתפריט שמבריחה אנשים' },
  { id: 'hair', label: 'מספרה או קוסמטיקה', search: 'מספרה פנויה היום', thing: 'התספורת שחוזרים אליה', hidden: 'הרגע שלפני שהמראה נחשפת', mistake: 'תמונה אחת בעמוד שמורידה לכם לקוחות' },
  { id: 'build', label: 'נגר, שיפוצניק או בעל מקצוע', search: 'נגר באזור שלי', thing: 'העבודה שגמרה את היום', hidden: 'השעה הראשונה באתר לפני שמישהו מגיע', mistake: 'משפט אחד בהצעת המחיר שמרחיק לקוחות' },
  { id: 'clinic', label: 'קליניקה או מטפלת', search: 'מטפלת קרובה אליי', thing: 'השאלה הראשונה בכל פגישה', hidden: 'מה מכינים לפני שמישהו נכנס', mistake: 'עמוד שמסביר הכול ולא אומר איך קובעים תור' },
  { id: 'shop', label: 'חנות אונליין', search: 'מתנה מיוחדת באונליין', thing: 'המוצר שחוזר להזמנה', hidden: 'האריזה אחרי שהמסך נכבה', mistake: 'תמונת מוצר אחת שהורגת את ההזמנה' },
  { id: 'events', label: 'צלם, מפיק או DJ', search: 'צלם לאירוע', thing: 'הרגע שאף אחד לא תכנן', hidden: 'הדקות לפני שהאורחים מגיעים', mistake: 'אלבום שמראה הכול ולא מראה סגנון' },
]

export type Goal = { id: string; label: string; templates: ((f: Field) => string)[] }

export const GOALS: Goal[] = [
  {
    id: 'leads',
    label: 'שיפנו אליי',
    templates: [
      (f) => `הלקוחות שלכם מחפשים "${f.search}". מה הם מוצאים?`,
      (f) => `${f.mistake}. תקנו עד סוף השבוע.`,
      () => 'שלוש שניות על הדף שלכם. מה הלקוח מבין?',
    ],
  },
  {
    id: 'work',
    label: 'שיראו את העבודה',
    templates: [
      (f) => `${f.thing}, בלי פילטר.`,
      (f) => `מה אפשר לראות רק אצלכם: ${f.thing}.`,
      () => 'שבע שניות שמסבירות למה בוחרים בכם.',
    ],
  },
  {
    id: 'story',
    label: 'מאחורי הקלעים',
    templates: [
      (f) => `${f.hidden}. בלי ליטוש.`,
      (f) => `הדבר שאף לקוח לא רואה: ${f.hidden}.`,
      (f) => `יום עבודה בשלוש שניות: ${f.hidden}.`,
    ],
  },
]

// מבחן הפתיח: בדיקות פשוטות שאפשר לקרוא את התוצאה שלהן
export type Check = { ok: boolean; pass: string; fail: string }

const CLICHES = ['איכותי', 'איכותית', 'מקצועי', 'מקצועית', 'הכי טוב', 'הכי טובה', 'שירות מעולה', 'ברמה הגבוהה', 'מובילים', 'יחודי', 'ייחודי']

export function scoreHook(raw: string): { score: number; checks: Check[] } {
  const text = raw.trim()
  const words = text.split(/\s+/).filter(Boolean)
  const checks: Check[] = [
    { ok: words.length > 0 && words.length <= 10, pass: 'קצר: עד עשר מילים', fail: 'ארוך מדי: נסו לרדת לעשר מילים' },
    { ok: /\d/.test(text) || /(שלוש|שלושה|שבע|שבעה|חמש|חמישה|שתי|שני)/.test(text), pass: 'יש מספר שמחזיק את העין', fail: 'חסר מספר: "שלוש שניות" חזק מ"מהר"' },
    { ok: /[?:]/.test(text) || /^(מה|למה|איך|מי|כמה)/.test(text), pass: 'פותח שאלה או פער', fail: 'אין שאלה או פער: תנו לצופה סיבה להמשיך' },
    { ok: /(אתם|לכם|שלכם|אצלכם|שלך|לך|אתה|את)\b/.test(text), pass: 'מדבר ישר אל הצופה', fail: 'לא פונה לצופה: הוסיפו "אתם" או "שלכם"' },
    { ok: !CLICHES.some((c) => text.includes(c)), pass: 'בלי קלישאות', fail: 'יש קלישאה ("איכותי", "מקצועי"): הראו, אל תגידו' },
  ]
  const score = text ? checks.filter((c) => c.ok).length : 0
  return { score, checks }
}

// אתגרי יצירה: כרטיס אחד לערב
export const CHALLENGES: { title: string; body: string }[] = [
  { title: 'סרטון בלי מילים', body: 'צלמו את העסק שלכם במשך עשר שניות בלי להגיד מילה. הסאונד של המקום הוא כל הסיפור.' },
  { title: 'לפני ואחרי באותה זווית', body: 'מצאו משהו שעבדתם עליו, צלמו את התחלה והסוף מאותו מקום בדיוק, והדביקו בזה אחר זה.' },
  { title: 'שלוש הכותרות', body: 'כתבו שלוש כותרות לאותו פוסט: אחת עם מספר, אחת עם שאלה, אחת עם סוד. רק אחת תישאר.' },
  { title: 'הלקוח הראשון שלכם', body: 'ספרו במשפט אחד מי היה הלקוח הראשון ומה למדתם ממנו. בלי לייפות.' },
  { title: 'כלי העבודה', body: 'צלמו קרוב את הכלי שאתם הכי אוהבים. תנו לו שם, ותנו לו משפט אחד של אופי.' },
  { title: 'פוסט של שלושים שניות', body: 'הקלטה אחת רציפה בטלפון, בלי עריכה. מה הדבר האחד שהייתם רוצים שכל לקוח ידע?' },
  { title: 'החלפת לוגו', body: 'קחו פתיח שכתבתם והחליפו את שם העסק בשם של מתחרה. אם הוא עדיין מתאים, הוא לא מספיק שלכם.' },
  { title: 'צבע אחד', body: 'צלמו חמש תמונות של העסק שלכם סביב צבע אחד בלבד. תראו איזו מהן נראית כמו מותג.' },
  { title: 'הטעות היפה', body: 'ספרו על משהו שהשתבש בעבודה ויצא טוב מהצפוי. זה הסיפור שאנשים זוכרים.' },
  { title: 'שאלה שחוזרת', body: 'מה הלקוחות שואלים אתכם שוב ושוב? ענו על זה בסרטון של עשר שניות.' },
  { title: 'הכי קטן', body: 'מצאו את הפרט הכי קטן בעבודה שלכם שאף אחד לא שם לב אליו, וצלמו אותו בלבד.' },
  { title: 'שלט ליום אחד', body: 'כתבו על דף שלט של משפט אחד שמסביר מה אתם עושים, תלו אותו בעסק וצלמו.' },
]

// ---------- תסריט של 15 שניות ----------
export type ScriptRow = { time: string; role: string; voice: string; screen: string }

export function buildScript(f: Field, goalId: string, hook: string): ScriptRow[] {
  const bodies: Record<string, { voice: (f: Field) => string; screen: (f: Field) => string; proof: (f: Field) => string; proofScreen: string }> = {
    leads: {
      voice: (x) => `${x.mistake}.`,
      screen: () => 'כותרת גדולה על הפריים, קצת תנועה בטלפון',
      proof: () => 'אצלנו זה נראה אחרת. תראו.',
      proofScreen: 'שני צילומים קצרים של העבודה שלכם, חיתוך כל שנייה וחצי',
    },
    work: {
      voice: (x) => `${x.thing}.`,
      screen: () => 'תקריב אחד, בלי פילטר, ידיים או כלי עבודה בפריים',
      proof: (x) => `מאחורי זה: ${x.hidden}.`,
      proofScreen: 'שוט רחב של המקום ואז תקריב על פרט קטן',
    },
    story: {
      voice: (x) => `${x.hidden}.`,
      screen: () => 'צילום רציף בטלפון, בלי עריכה, אור טבעי',
      proof: () => 'זה לא תמיד יפה. זה תמיד אמיתי.',
      proofScreen: 'פרט שאף לקוח לא רואה, תקריב ארוך',
    },
  }
  const b = bodies[goalId] ?? bodies.leads
  return [
    { time: '0-2', role: 'הוק', voice: hook, screen: 'כותרת על המסך, מבט למצלמה או תקריב חזק' },
    { time: '2-6', role: 'מצב', voice: b.voice(f), screen: b.screen(f) },
    { time: '6-12', role: 'הוכחה', voice: b.proof(f), screen: b.proofScreen },
    { time: '12-15', role: 'פעולה אחת', voice: 'כתבו לנו הודעה ונדבר.', screen: 'כרטיס סיום עם שם העסק ופרטי קשר' },
  ]
}

// ---------- 30 ימי רילס ----------
export function buildReels30(f: Field): string[] {
  const t = f.thing
  const h = f.hidden
  const m = f.mistake
  return [
    `${t}, עשר שניות בלי מילים.`,
    `${h}: צילום אחד רציף.`,
    `טעות נפוצה: ${m}. מה עושים במקום.`,
    'שאלה שלקוחות שואלים שוב ושוב, תשובה בעשר שניות.',
    'לפני ואחרי מאותה זווית.',
    'שלושה דברים שלא ידעתם עלינו, כל אחד בשוט אחד.',
    'מה קורה אצלנו בשעה הראשונה של היום.',
    'הכלי האהוב עליי, ולמה נתתי לו שם.',
    'סיפור קצר על לקוח שחזר. בלי שם ובלי פרטים מזהים.',
    `${t}, אבל מזווית של שניים מהצוות.`,
    'מה בחרנו לא לעשות בעבודה, ולמה.',
    'סיכום שבוע בארבע תמונות.',
    `${m}: איך מזהים את זה בעצמכם.`,
    'הצבע של השבוע, חמש תמונות סביב אותו גוון.',
    'מה אפשר לעשות אצלנו בשבע שניות.',
    `${h}, הפעם בהילוך איטי.`,
    'שאלה לעוקבים: מה הייתם רוצים לראות כאן?',
    'מיתוס אחד בתחום שלנו ומה האמת.',
    'עשר שניות של הרגע שבו העבודה מסתיימת.',
    `${t}, מקרוב מאוד.`,
    'איך נראה יום עבודה אצלנו, בשלוש שניות לכל שעה.',
    'מה למדנו השנה, משפט אחד.',
    'אחורה בזמן: משהו שעשינו בהתחלה ומה היינו עושים היום.',
    'מי עומד מאחורי העסק, שלוש שניות של פנים.',
    `תשובה לתגובה אחת מהשבוע, בוידאו.`,
    'הפרט הכי קטן שאף אחד לא שם לב אליו.',
    `${t}, אבל בלי להגיד מה זה. תנו להם לנחש.`,
    'שלט ליום אחד: משפט שמסביר מה אנחנו עושים.',
    'ההמלצה שלנו לשבוע הבא, טיפ אחד בלבד.',
    'תודה לעוקבים: ריל אישי, בלי מוזיקה, חמש עשרה שניות.',
  ]
}

// ---------- ביו ----------
export function buildBio(o: { name: string; promise: string; city: string; cta: string; search: string }): string[] {
  const n = o.name.trim() || 'העסק שלכם'
  const p = o.promise.trim() || 'מה שאתם עושים בשורה אחת'
  const c = o.city.trim()
  const a = o.cta.trim() || 'הודעה לקביעת תור'
  const loc = c ? ` | ${c}` : ''
  return [`${p}${loc}\n${a}`, `${n}: ${p}\n${c ? c + '. ' : ''}${a}`, `מחפשים ${o.search}? ${n}${c ? ', ' + c : ''}.\n${a}`]
}

// ---------- הודעות ללקוחות קיימים ----------
export type Scenario = { id: string; label: string; note: string; make: (o: { biz: string; cust: string }) => string[] }

const hi = (c: string) => (c.trim() ? `היי ${c.trim()}` : 'היי')

export const SCENARIOS: Scenario[] = [
  {
    id: 'review',
    label: 'בקשת ביקורת בגוגל',
    note: 'לשלוח רק ללקוח שסיימתם איתו עבודה והיה מרוצה.',
    make: ({ biz, cust }) => [
      `${hi(cust)}, תודה שבחרת ב${biz}. אם נהנית מהעבודה, ביקורת קצרה בגוגל תעזור לנו מאוד. זה לוקח דקה. אשמח לשלוח לך את הקישור.`,
      `${hi(cust)}, שמחנו לעבוד איתך. אם מתאים לך, אשמח לשתי שורות בגוגל על איך היה. תודה גדולה.`,
    ],
  },
  {
    id: 'refer',
    label: 'הפניית חבר',
    note: 'בלי הבטחות ובלי לחץ. השאירו את ההחלטה אצלו.',
    make: ({ biz, cust }) => [
      `${hi(cust)}, אם יש מישהו שמתאים לו מה שאנחנו עושים ב${biz}, אשמח אם תעביר לו את המספר שלנו. זה הכי שווה מפה לאוזן.`,
      `${hi(cust)}, חשבתי עליך. אם מישהו מהחברים או מהעסקים שאתה מכיר מחפש משהו כזה, נשמח להכיר. תודה.`,
    ],
  },
  {
    id: 'back',
    label: 'חזרה ללקוח שנעלם',
    note: 'הודעה אחת, בלי המשכים. אם אין תשובה, עוצרים.',
    make: ({ biz, cust }) => [
      `${hi(cust)}, עבר קצת זמן מאז שדיברנו. ב${biz} יש כמה דברים חדשים, ורציתי לשאול אם יש משהו שאפשר לעזור בו.`,
      `${hi(cust)}, מה שלומך? רק רציתי לוודא שהכול בסדר עם מה שעשינו יחד, ולהגיד שאנחנו כאן.`,
    ],
  },
  {
    id: 'remind',
    label: 'תזכורת לתור או פגישה',
    note: 'קצרה, עם הפרט האחד שחשוב.',
    make: ({ biz, cust }) => [
      `${hi(cust)}, תזכורת קטנה מ${biz}: מחכים לך בתור שקבענו. אם משהו השתנה, כתוב לי ונסדר.`,
      `${hi(cust)}, מחר אצלנו. אם צריך להזיז, עדיף שתכתוב לי היום. נתראה.`,
    ],
  },
]

// ---------- צבעים ----------
export type Palette = { id: string; label: string; colors: { name: string; hex: string }[] }

export const PALETTES: Palette[] = [
  { id: 'calm', label: 'רגוע', colors: [{ name: 'רקע', hex: '#F4F1EA' }, { name: 'טקסט', hex: '#1F2A24' }, { name: 'ראשי', hex: '#2F7D5B' }, { name: 'משני', hex: '#9DB8A8' }, { name: 'הדגשה', hex: '#E0B15C' }] },
  { id: 'warm', label: 'חם', colors: [{ name: 'רקע', hex: '#FFF4E8' }, { name: 'טקסט', hex: '#3A1F14' }, { name: 'ראשי', hex: '#C8502B' }, { name: 'משני', hex: '#F1B58E' }, { name: 'הדגשה', hex: '#7A2E1C' }] },
  { id: 'pro', label: 'מקצועי', colors: [{ name: 'רקע', hex: '#F5F7FA' }, { name: 'טקסט', hex: '#0F1B2D' }, { name: 'ראשי', hex: '#1F4E8C' }, { name: 'משני', hex: '#8FA7C4' }, { name: 'הדגשה', hex: '#E8A33D' }] },
  { id: 'energy', label: 'אנרגטי', colors: [{ name: 'רקע', hex: '#FFFFFF' }, { name: 'טקסט', hex: '#14142B' }, { name: 'ראשי', hex: '#6D28D9' }, { name: 'משני', hex: '#2EE6D0' }, { name: 'הדגשה', hex: '#FFD23F' }] },
  { id: 'lux', label: 'יוקרתי', colors: [{ name: 'רקע', hex: '#14120F' }, { name: 'טקסט', hex: '#F3EBDD' }, { name: 'ראשי', hex: '#C9A45C' }, { name: 'משני', hex: '#5A4A32' }, { name: 'הדגשה', hex: '#8E2F2F' }] },
  { id: 'nature', label: 'טבעי', colors: [{ name: 'רקע', hex: '#F2EFE4' }, { name: 'טקסט', hex: '#26301F' }, { name: 'ראשי', hex: '#5C7A3A' }, { name: 'משני', hex: '#B9C79B' }, { name: 'הדגשה', hex: '#A8613B' }] },
]

function lum(hex: string) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
}

export function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

export function readableOn(bg: string) {
  return contrast(bg, '#FFFFFF') >= contrast(bg, '#111111') ? '#FFFFFF' : '#111111'
}

// ---------- הצבעה: איזה פתיח חזק יותר ----------
export type Duel = { a: string; b: string; win: 'a' | 'b'; why: string }
export const DUELS: Duel[] = [
  { a: 'שלום, אנחנו חברה שמתמחה בשיפוצים.', b: 'שלוש טעויות שעולות לכם אלפים בשיפוץ.', win: 'b', why: 'מספר ועלות בשתי שניות. הראשון מציג את עצמו, השני נותן סיבה להישאר.' },
  { a: 'את הקפה הזה אף אחד לא מבקש פעמיים.', b: 'הכירו את בית הקפה שלנו, פתוח מ-7.', win: 'a', why: 'סקרנות. מי שמבין למה לא מבקשים פעמיים ימשיך לצפות.' },
  { a: 'רציתי להראות לכם משהו מהעבודה השבוע.', b: 'הלקוחה הזאת התקשרה אלינו בבכי, וזה מה שעשינו.', win: 'b', why: 'רגש וסיפור. הראשון ערפילי, השני כבר מתחיל סצנה.' },
  { a: 'אתם לא יודעים מה קורה בעמוד העסק שלכם בלילה.', b: 'טיפים לניהול עמוד עסקי.', win: 'a', why: 'פנייה ישירה ופער ידע. כותרת של טיפים היא מה שכולם כבר גללו.' },
  { a: 'הנה הפרויקט החדש שלנו.', b: 'שנה שלמה חיכינו לרגע הזה, ותראו מה יצא.', win: 'b', why: 'יש כאן זמן ומתח. "הנה" בלי סיבה לא עוצר אף אצבע.' },
]

// ---------- תוכנית שבוע ----------
export type DayPlan = { day: string; kind: string; idea: string; hook: string }

const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי']

export function buildWeek(f: Field, goalId: string, perWeek: number, seed: number): DayPlan[] {
  const goal = GOALS.find((g) => g.id === goalId) ?? GOALS[0]
  const ideas = buildReels30(f)
  const kinds = ['רילס קצר', 'פוסט עם תמונה', 'רילס קצר', 'סטורי בלי עריכה', 'רילס קצר']
  const pickDays = perWeek >= 5 ? [0, 1, 2, 3, 4] : [0, 2, 4]
  return pickDays.map((d, i) => ({
    day: DAYS[d],
    kind: kinds[d],
    idea: ideas[(seed * 3 + i * 4 + d) % ideas.length],
    hook: goal.templates[(i + seed) % goal.templates.length](f),
  }))
}
