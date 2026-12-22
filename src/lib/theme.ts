// "צבעו את האתר": ארבע ערכות צבע שמחליפות את משתני הצבע של כל המגרש.
export type Theme = {
  id: string
  label: string
  vars: Record<string, string>
  dots: [string, string, string]
}

export const THEMES: Theme[] = [
  {
    id: 'noga',
    label: 'נוגה',
    dots: ['#2EE6D0', '#FFD23F', '#141846'],
    vars: { '--c-teal': '46 230 208', '--c-sun': '255 210 63', '--c-night': '20 24 70', '--c-purple': '147 51 234', '--c-blue': '0 240 255', '--pg-a': '#29337a', '--pg-b': '#6574d8', '--pg-c': '#f3c4d6' },
  },
  {
    id: 'sunset',
    label: 'שקיעה',
    dots: ['#FF8A5B', '#FFE066', '#3A0F3D'],
    vars: { '--c-teal': '255 138 91', '--c-sun': '255 224 102', '--c-night': '58 15 61', '--c-purple': '255 79 163', '--c-blue': '255 183 3', '--pg-a': '#4a1942', '--pg-b': '#c2456b', '--pg-c': '#ffd6a5' },
  },
  {
    id: 'sea',
    label: 'ים',
    dots: ['#4CC9F0', '#B8F35C', '#062A4A'],
    vars: { '--c-teal': '76 201 240', '--c-sun': '184 243 92', '--c-night': '6 42 74', '--c-purple': '58 134 255', '--c-blue': '114 239 221', '--pg-a': '#05304f', '--pg-b': '#1f7ea8', '--pg-c': '#c9f2e9' },
  },
  {
    id: 'candy',
    label: 'ממתק',
    dots: ['#FF8FD8', '#9BF6FF', '#2B1055'],
    vars: { '--c-teal': '255 143 216', '--c-sun': '155 246 255', '--c-night': '43 16 85', '--c-purple': '181 23 158', '--c-blue': '202 255 191', '--pg-a': '#2b1055', '--pg-b': '#8b3fc4', '--pg-c': '#ffc8ee' },
  },
]

const KEY = 'noga-theme'

export function applyTheme(id: string) {
  const t = THEMES.find((x) => x.id === id) ?? THEMES[0]
  const root = document.documentElement
  for (const [k, v] of Object.entries(t.vars)) root.style.setProperty(k, v)
  try {
    localStorage.setItem(KEY, t.id)
  } catch {
    // אחסון חסום: הערכה פשוט לא תישמר לביקור הבא
  }
  return t.id
}

export function savedTheme() {
  try {
    return localStorage.getItem(KEY) ?? 'noga'
  } catch {
    return 'noga'
  }
}
