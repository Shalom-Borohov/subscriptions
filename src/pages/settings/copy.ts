import { COMMON_COPY } from '../../copy/common'
import { LOCALE } from '../../copy/formats'
import { joinParts } from '../../copy/joinParts'

const BUILD_TIME = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short', timeStyle: 'short' })

export const SETTINGS_COPY = {
  title: COMMON_COPY.settings,
  backup: 'גיבוי',
  storageNote:
    'הנתונים שמורים רק בטלפון הזה. הגיבוי הוא קובץ zip אחד עם כל המנויים ושער הדולר, אז כדאי לייצא גיבוי מדי פעם.',
  counts: (subscriptions: number) => COMMON_COPY.subscriptionCount(subscriptions),
  dollarRateTitle: COMMON_COPY.dollarRate,
  dollarRateNote: 'שער אחד לכל המנויים בדולר. שינוי חל מהחודש הזה והלאה, והחודשים הקודמים נשארים בשער שהיה.',
  noDollarRate: 'עדיין אין שער. הוא נשאל עם המנוי הראשון בדולר.',
  currentRate: 'דולר אחד =',
  newRate: 'שער חדש',
  saveRate: 'שמירת השער',
  rateSaved: 'השער נשמר',
  restoreBackup: 'שחזור מגיבוי',
  backupFile: 'קובץ גיבוי',
  restoreWarning: 'השחזור יחליף את כל מה שבטלפון בתוכן הגיבוי. אי אפשר לבטל את זה.',
  confirmRestore: 'החלפת הכול',
  backupRestored: 'הגיבוי שוחזר',
  invalidBackup: 'הקובץ אינו גיבוי תקין',
  version: (version: string, builtAt: string) =>
    joinParts([`גרסה ${version}`, `עודכנה ${BUILD_TIME.format(new Date(builtAt))}`]),
  feedback: 'משוב',
  reportBugOrIdea: 'דיווח על באג / הצעה',
  report: 'דיווח',
  kind: 'סוג',
  bug: 'באג',
  idea: 'הצעה',
  description: 'תיאור',
  bugPlaceholder: 'מה קרה, ומה ציפית שיקרה?',
  ideaPlaceholder: 'מה היה עוזר לך?',
  feedbackFooter: 'הדיווח נפתח ב־GitHub, עם פרטי המכשיר והגרסה. המנויים והסכומים לא נשלחים.',
  openInGitHub: 'פתיחה ב־GitHub',
  feedbackOpened: 'אם GitHub לא נפתח, אפשר ללחוץ שוב או להעתיק את הטקסט.',
  feedbackTooLong: 'הדיווח ארוך מדי לקישור. ב־GitHub תופיע רק ההתחלה, ואת השאר אפשר להעתיק מכאן ולהדביק שם.',
  issueCutMarker: '… (הדיווח נחתך כאן)',
  issueBody: (text: string, deviceLines: string[]) => [`${text}\n\n### מכשיר`, ...deviceLines].join('\n'),
  issueVersion: (version: string, builtAt: string) => `גרסה: ${version} (${builtAt})`,
  persisted: (answer: string) => `אחסון קבוע: ${answer}`,
  storageUsed: (amount: string) => `נפח בשימוש: ${amount}`,
  installed: (answer: string) => `אפליקציה מותקנת: ${answer}`,
  megabytes: (amount: string) => `${amount} MB`,
  yes: 'כן',
  no: 'לא',
  unknown: 'לא ידוע',
} as const
