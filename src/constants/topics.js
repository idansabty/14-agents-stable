/**
 * Required topics that the Orchestrator must cover before the spec
 * can be considered ready for generation.
 *
 * Editing this list is the main lever for interview depth:
 *   - Add a topic  → orchestrator will ask about it
 *   - Remove one   → it stops being mandatory
 *   - Reorder      → orchestrator tackles them roughly in order
 */
export const REQUIRED_TOPICS = [
  {
    id: "users",
    label: "משתמשים ותפקידים",
    hint: "מי המשתמשים, איזה תפקידים, במה הם נבדלים",
  },
  {
    id: "core_flow",
    label: "תהליך מרכזי",
    hint: "התהליך העיקרי מההתחלה עד הסוף, צעד אחר צעד",
  },
  {
    id: "edge_cases",
    label: "מצבי קצה וחריגים",
    hint: "ביטולים, החזרים, שגיאות, מה קורה כשמשהו משתבש",
  },
  {
    id: "integrations",
    label: "אינטגרציות חיצוניות",
    hint: "WhatsApp, מייל, SMS, תשלום, יומן, מערכות חיצוניות",
  },
  {
    id: "permissions",
    label: "הרשאות וגישה",
    hint: "מי רואה, עורך, מוחק מה",
  },
  {
    id: "data_lifecycle",
    label: "מחזור חיי מידע",
    hint: "מה נשמר, למה, למשך כמה זמן",
  },
  {
    id: "reporting",
    label: "דוחות ומדדים",
    hint: "איזה מידע מסוכם המשתמש צריך לראות",
  },
  {
    id: "notifications",
    label: "התראות ותזכורות",
    hint: "מתי המערכת שולחת למישהו משהו",
  },
  {
    id: "scale",
    label: "היקף ועומסים",
    hint: "כמה משתמשים, כמה רשומות, עומסי שיא",
  },
  {
    id: "constraints",
    label: "אילוצים",
    hint: "תקציב, לוחות זמנים, דרישות חוקיות, מערכות קיימות",
  },
];

/** Quick lookup by id */
export const TOPIC_MAP = Object.fromEntries(
  REQUIRED_TOPICS.map((t) => [t.id, t])
);
