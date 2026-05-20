# Parse JSON Fix — Disable prefillJSON

## הבעיה

ה-prompt שלי דורש מ-Claude "הוכחה שהבנת" — כלומר לכתוב לוג לפני ה-JSON:
```
זיהיתי 15 דרישות MUST. אכין 15 entries...
{ "acceptanceCriteria": [...] }
```

אבל הקוד שלנו מוסיף `"{"` אוטומטית לתחילת התשובה (prefillJSON). 
התוצאה: `{זיהיתי 15...` שזה לא JSON חוקי → parseJSON נכשל.

## התיקון

הוספת `prefillJSON: false` לקריאות callClaude של 3 הסוכנים החדשים.
parseJSON שלנו מסוגל למצוא `{` בתוך תשובה ארוכה — אז זה יעבוד.

## איך להתקין

```bash
unzip -o ~/Downloads/parse-fix.zip -d /tmp
cp /tmp/parse-fix/stakeholder.js src/lib/agents/
cp /tmp/parse-fix/requirementsEngineer.js src/lib/agents/
cp /tmp/parse-fix/acceptance.js src/lib/agents/

rm -rf node_modules/.vite

# Ctrl+C ואז:
npm run dev
```

ב-דפדפן: Cmd+Shift+R
