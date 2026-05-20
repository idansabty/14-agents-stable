/**
 * Convert the v2 spec into a clean Markdown document.
 * Mirrors the 18-section professional spec template.
 */
export function specToMarkdown(spec) {
  if (!spec) return "";
  const L = [];

  L.push("# מסמך אפיון מערכת");
  L.push("");
  L.push("> נוצר על ידי Hybrid Multi-Agent System Analyst · OpenAI + Claude");
  L.push("");
  L.push("---");
  L.push("");

  // 1. Executive Summary
  L.push("## 1. תקציר מנהלים");
  L.push(spec.executiveSummary || "");
  L.push("");

  // 2. Business Context
  L.push("## 2. רקע עסקי");
  L.push(spec.businessContext || "");
  L.push("");

  // 3. Business Objectives
  L.push("## 3. מטרות עסקיות ו-KPI");
  L.push("| מטרה | בעיה | פתרון | KPI |");
  L.push("|---|---|---|---|");
  (spec.objectives || []).forEach((o) =>
    L.push(`| ${o.goal} | ${o.problem} | ${o.solution} | ${o.kpi} |`)
  );
  L.push("");

  // 4. Scope (MVP vs Future)
  if (spec.mvpScope) {
    L.push("## 4. היקף המערכת");
    L.push("### 4.1 כלול ב-MVP");
    (spec.mvpScope.included || []).forEach((i) => L.push(`- ${i}`));
    L.push("");
    L.push("### 4.2 לא כלול ב-MVP");
    (spec.mvpScope.excluded || []).forEach((i) => L.push(`- ${i}`));
    L.push("");
    L.push("### 4.3 גרסאות עתידיות");
    (spec.mvpScope.futureVersions || []).forEach((i) => L.push(`- ${i}`));
    L.push("");
  }

  // 5. Stakeholders
  L.push("## 5. בעלי עניין ומשתמשים");
  (spec.stakeholders || []).forEach((s) => {
    L.push(`### ${s.role}`);
    L.push(`**מטרות:** ${(s.goals || []).join(", ")}`);
    L.push(`**פעולות:** ${(s.actions || []).join(", ")}`);
    L.push(`**רואה:** ${(s.visibleInfo || []).join(", ")}`);
    L.push(`**לא רואה:** ${(s.hiddenInfo || []).join(", ")}`);
    L.push(`**כאבים:** ${(s.painPoints || []).join(", ")}`);
    L.push(`**תדירות שימוש:** ${s.usageFrequency || "-"}`);
    L.push("");
  });

  // 6. Processes
  L.push("## 6. תהליכים עסקיים");
  (spec.processes || []).forEach((p, i) => {
    L.push(`### 6.${i + 1} ${p.name}`);
    L.push(`**Trigger:** ${p.trigger}`);
    L.push(`**Actors:** ${(p.actors || []).join(", ")}`);
    L.push(`**Main Flow:**`);
    (p.mainFlow || []).forEach((s, j) => L.push(`${j + 1}. ${s}`));
    if (p.alternativeFlow?.length) {
      L.push(`**Alternative Flow:**`);
      p.alternativeFlow.forEach((s) => L.push(`- ${s}`));
    }
    if (p.exceptions?.length) {
      L.push(`**Exceptions:**`);
      p.exceptions.forEach((s) => L.push(`- ${s}`));
    }
    L.push(`**Output:** ${p.output || "-"}`);
    if (p.systemActions?.length) {
      L.push(`**פעולות מערכת:** ${p.systemActions.join(", ")}`);
    }
    if (p.manualActions?.length) {
      L.push(`**פעולות ידניות:** ${p.manualActions.join(", ")}`);
    }
    L.push("");
  });

  // 7. Functional Requirements
  L.push("## 7. דרישות פונקציונליות");
  L.push("| ID | דרישה | משתמש | עדיפות | תלות |");
  L.push("|---|---|---|---|---|");
  (spec.functionalRequirements || []).forEach((r) =>
    L.push(
      `| ${r.id} | ${r.description} | ${r.user} | ${r.priority} | ${
        (r.dependencies || []).join(", ") || "-"
      } |`
    )
  );
  L.push("");

  // 8. Non-Functional Requirements
  L.push("## 8. דרישות לא-פונקציונליות");
  L.push("| תחום | דרישה |");
  L.push("|---|---|");
  (spec.nonFunctionalRequirements || []).forEach((r) =>
    L.push(`| ${r.area} | ${r.requirement} |`)
  );
  L.push("");

  // 9. Screens
  L.push("## 9. מסכי מערכת");
  (spec.screens || []).forEach((s, i) => {
    L.push(`### 9.${i + 1} ${s.name}`);
    L.push(`**מטרה:** ${s.purpose}`);
    L.push(`**משתמשים מורשים:** ${(s.authorizedUsers || []).join(", ")}`);
    if (s.dataDisplayed?.length)
      L.push(`**מידע מוצג:** ${s.dataDisplayed.join(", ")}`);
    if (s.actions?.length) L.push(`**פעולות:** ${s.actions.join(", ")}`);
    if (s.fields?.length) L.push(`**שדות:** ${s.fields.join(", ")}`);
    if (s.validations?.length)
      L.push(`**ולידציות:** ${s.validations.join(", ")}`);
    if (s.errorStates?.length)
      L.push(`**מצבי שגיאה:** ${s.errorStates.join(", ")}`);
    if (s.emptyState) L.push(`**Empty State:** ${s.emptyState}`);
    if (s.successState) L.push(`**Success State:** ${s.successState}`);
    if (s.navigation?.length)
      L.push(`**Navigation:** ${s.navigation.join(", ")}`);
    L.push("");
  });

  // 10. Data Model
  L.push("## 10. מודל נתונים ראשוני");
  (spec.entities || []).forEach((e) => {
    L.push(`### Entity: ${e.name}`);
    L.push(`| Field | Type | Required | Sensitive | Notes |`);
    L.push(`|---|---|---|---|---|`);
    (e.fields || []).forEach((f) =>
      L.push(
        `| ${f.name} | ${f.type} | ${f.required ? "Yes" : "No"} | ${
          f.sensitive ? "🔒" : ""
        } | ${f.notes || ""} |`
      )
    );
    if (e.statuses?.length) L.push(`**סטטוסים:** ${e.statuses.join(" / ")}`);
    if (e.relations?.length) {
      L.push(`**קשרים:**`);
      e.relations.forEach((r) =>
        L.push(`- ${r.type} → ${r.to}${r.notes ? ` (${r.notes})` : ""}`)
      );
    }
    L.push("");
  });

  // 11. Permissions & Security
  L.push("## 11. הרשאות ואבטחת מידע");
  const roles = spec.roles || [];
  if (roles.length) {
    L.push(`| פעולה | ${roles.join(" | ")} |`);
    L.push(`|${"---|".repeat(roles.length + 1)}`);
    (spec.permissionsMatrix || []).forEach((row) => {
      const cells = roles.map((r) => row.access?.[r] || "—");
      L.push(`| ${row.action} | ${cells.join(" | ")} |`);
    });
    L.push("");
  }
  if (spec.sensitiveData?.length) {
    L.push(`**נתונים רגישים:** ${spec.sensitiveData.join(", ")}`);
    L.push("");
  }
  if (spec.auditLog?.length) {
    L.push(`**Audit Log חובה:**`);
    spec.auditLog.forEach((a) => L.push(`- ${a}`));
    L.push("");
  }
  if (spec.securityRisks?.length) {
    L.push(`**סיכוני אבטחה:**`);
    spec.securityRisks.forEach((r) =>
      L.push(`- [${r.severity}] ${r.risk} — ${r.mitigation}`)
    );
    L.push("");
  }

  // 12. Integrations
  if (spec.integrations?.length) {
    L.push("## 12. אינטגרציות");
    L.push("| מערכת | מטרה | כיוון | Trigger | MVP | Fallback |");
    L.push("|---|---|---|---|---|---|");
    spec.integrations.forEach((i) =>
      L.push(
        `| ${i.system} | ${i.purpose} | ${i.direction} | ${i.trigger} | ${i.mvpPriority} | ${i.fallback} |`
      )
    );
    L.push("");
  }

  // 13. Business Rules
  L.push("## 13. חוקים עסקיים");
  (spec.businessRules || []).forEach((r) => L.push(`- ${r}`));
  L.push("");

  // 14. Acceptance Criteria
  L.push("## 14. קריטריוני קבלה");
  (spec.acceptanceCriteria || []).forEach((ac) => {
    L.push(`### ${ac.requirementId}`);
    (ac.scenarios || []).forEach((s, i) => {
      L.push(
        `#### ${i + 1}. ${s.scenario} ${
          s.type === "error" ? "(תרחיש שגיאה)" : "(הצלחה)"
        }`
      );
      L.push(`- **Given:** ${s.given}`);
      L.push(`- **When:** ${s.when}`);
      L.push(`- **Then:** ${s.then}`);
    });
    L.push("");
  });

  // 15. Risks & Edge Cases
  if (spec.risks?.length) {
    L.push("## 15. מקרי קצה וסיכונים");
    L.push("| סיכון | מיקום | השפעה | הסתברות | חומרה | פתרון | MVP |");
    L.push("|---|---|---|---|---|---|---|");
    spec.risks.forEach((r) =>
      L.push(
        `| ${r.description} | ${r.location} | ${r.businessImpact} | ${r.probability} | ${r.severity} | ${r.solution} | ${r.mvpRequired ? "כן" : "לא"} |`
      )
    );
    L.push("");
  }

  // 16. Assumptions (consolidated)
  L.push("## 16. הנחות עבודה");
  (spec.consolidatedAssumptions || []).forEach((a) => L.push(`- ${a}`));
  L.push("");

  // 17. Open Questions
  L.push("## 17. שאלות פתוחות");
  (spec.openQuestions || []).forEach((q) => L.push(`- ${q}`));
  L.push("");

  // 18. QA Review
  if (spec.qaReview) {
    L.push("## 18. ביקורת איכות (QA)");
    L.push(
      `**ציון איכות:** ${spec.qaReview.qualityScore}/10 · **סטטוס:** ${spec.qaReview.deliveryStatus}`
    );
    L.push("");
    if (spec.qaReview.criticalIssues?.length) {
      L.push("### ליקויים קריטיים");
      spec.qaReview.criticalIssues.forEach((f) => {
        L.push(`- **${f.area}** — ${f.issue}`);
        L.push(`  המלצה: ${f.recommendation}`);
      });
      L.push("");
    }
    if (spec.qaReview.mediumIssues?.length) {
      L.push("### ליקויים בינוניים");
      spec.qaReview.mediumIssues.forEach((f) => {
        L.push(`- **${f.area}** — ${f.issue}`);
        L.push(`  המלצה: ${f.recommendation}`);
      });
      L.push("");
    }
  }

  return L.join("\n");
}
