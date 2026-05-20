/**
 * Self-validation retry wrapper.
 *
 * Many of the quality issues we saw in the QA report come from agents producing
 * thin or incomplete output even when the prompt asked for more. This wrapper:
 *
 *   1. runs the agent
 *   2. validates the output against a quality checklist
 *   3. if the output fails, re-runs the agent ONCE with explicit feedback
 *      telling it what was insufficient
 *
 * This is a far cheaper and more reliable fix than fighting prompts forever.
 */
export async function withRetry({
  name,
  run,
  validate,
  context,
  maxRetries = 1,
}) {
  let lastResult = await run(context);
  let issues = validate(lastResult);

  if (issues.length === 0) {
    console.log(`[${name}] ✓ passed validation on first try`);
    return lastResult;
  }

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    console.warn(
      `[${name}] ⚠ validation failed (attempt ${attempt}):`,
      issues
    );

    // Build feedback context for the retry
    const feedback = `
## הערות מבדיקת איכות פנימית
התוצר הקודם שלך לא עמד בדרישות הבאות:
${issues.map((i, idx) => `${idx + 1}. ${i}`).join("\n")}

חזור על המשימה ותקן את הליקויים האלה. החזר תוצר מלא, לא רק תיקונים.
`;
    const retryContext = context + feedback;
    lastResult = await run(retryContext);
    issues = validate(lastResult);

    if (issues.length === 0) {
      console.log(`[${name}] ✓ passed validation after retry #${attempt}`);
      return lastResult;
    }
  }

  console.warn(
    `[${name}] ⚠ still has issues after ${maxRetries} retries — returning anyway:`,
    issues
  );
  return lastResult;
}

/* ========================================================================== */
/*  Validators — return list of human-readable issues. Empty = passes.        */
/* ========================================================================== */

export function validateRequirements(out) {
  const issues = [];
  const reqs = out.functionalRequirements || [];
  const nonFunc = out.nonFunctionalRequirements || [];

  if (reqs.length < 15) {
    issues.push(
      `יש רק ${reqs.length} דרישות פונקציונליות, נדרשות לפחות 15. הוסף עוד CRUD, חיפוש, ייצוא, דוחות.`
    );
  }
  if (nonFunc.length < 5) {
    issues.push(
      `יש רק ${nonFunc.length} דרישות לא-פונקציונליות, נדרשות לפחות 5.`
    );
  }
  const vagueReqs = reqs.filter(
    (r) => !r.description || r.description.length < 30
  );
  if (vagueReqs.length > 0) {
    issues.push(
      `${vagueReqs.length} דרישות עם תיאור קצר מדי (פחות מ-30 תווים): ${vagueReqs
        .map((r) => r.id)
        .join(", ")}. הרחב כל אחת.`
    );
  }
  const noUser = reqs.filter((r) => {
    const userField = r.primaryUser || r.user || "";
    return !userField || (typeof userField === "string" && userField.trim() === "");
  });
  if (noUser.length > 0) {
    issues.push(
      `${noUser.length} דרישות ללא user מוגדר: ${noUser
        .map((r) => r.id)
        .join(", ")}`
    );
  }
  const mustCount = reqs.filter((r) => {
    const p = (r.priority || "").toUpperCase();
    return p === "MUST";
  }).length;
  if (mustCount < reqs.length * 0.4) {
    issues.push(
      `רק ${mustCount} מתוך ${reqs.length} דרישות הן Must. צריך לפחות 60% Must.`
    );
  }
  return issues;
}

export function validateStakeholders(out) {
  const issues = [];
  const stakeholders = out.stakeholders || [];

  if (stakeholders.length < 3) {
    issues.push(
      `יש רק ${stakeholders.length} בעלי עניין, נדרשים לפחות 3.`
    );
  }
  stakeholders.forEach((s) => {
    // Support both old (role/actions) and new (name/actionsInSystem) schema
    const displayName = s.name || s.role || "(ללא שם)";
    const actions = s.actionsInSystem || s.actions || [];
    const category = s.category || "internal_user";
    
    if (!s.name && !s.role) {
      issues.push(`לבעל עניין חסר שדה name/role.`);
    }
    
    // Only require actions for internal_user category
    if (category === "internal_user" && actions.length < 5) {
      issues.push(
        `לתפקיד "${displayName}" יש רק ${actions.length} פעולות. נדרשות לפחות 5 פעולות ספציפיות (internal_user).`
      );
    }
    if (!s.hiddenInfo || (Array.isArray(s.hiddenInfo) && s.hiddenInfo.length === 0)) {
      // For non-internal users, hiddenInfo may legitimately be empty
      if (category === "internal_user") {
        issues.push(`לתפקיד "${displayName}" חסר hiddenInfo (מידע שאסור לו לראות).`);
      }
    }
    if (!s.usageFrequency) {
      issues.push(`לתפקיד "${displayName}" חסרה usageFrequency.`);
    }
  });
  return issues;
}

export function validateProcesses(out) {
  const issues = [];
  const processes = out.processes || [];

  if (processes.length < 3) {
    issues.push(`יש רק ${processes.length} תהליכים, נדרשים לפחות 3.`);
  }
  processes.forEach((p) => {
    if (!p.trigger || p.trigger.length < 15) {
      issues.push(
        `לתהליך "${p.name}" trigger חסר או כללי מדי. דרוש trigger ספציפי (איזה מסך/לחצן/אירוע מפעיל).`
      );
    }
    if ((p.mainFlow || []).length < 5) {
      issues.push(
        `לתהליך "${p.name}" יש רק ${(p.mainFlow || []).length} שלבים ב-mainFlow. דרושים לפחות 5.`
      );
    }
    if ((p.exceptions || []).length === 0) {
      issues.push(`לתהליך "${p.name}" חסרים exceptions. הוסף לפחות 2 חריגים.`);
    }
    if (!p.output) {
      issues.push(`לתהליך "${p.name}" חסר output.`);
    }
  });
  return issues;
}

export function validateData(out) {
  const issues = [];
  const entities = out.entities || [];

  if (entities.length < 5) {
    issues.push(`יש רק ${entities.length} ישויות, נדרשות לפחות 5.`);
  }
  entities.forEach((e) => {
    const fields = e.fields || [];
    if (fields.length < 6) {
      issues.push(
        `לישות "${e.name}" יש רק ${fields.length} שדות. נדרשים לפחות 6.`
      );
    }
    const hasPK = fields.some(
      (f) =>
        f.name === "id" ||
        (f.notes && f.notes.toLowerCase().includes("primary key"))
    );
    if (!hasPK) {
      issues.push(`לישות "${e.name}" אין שדה id (Primary Key).`);
    }
    const noType = fields.filter((f) => !f.type);
    if (noType.length > 0) {
      issues.push(
        `לישות "${e.name}" יש ${noType.length} שדות ללא type מוגדר.`
      );
    }
  });
  return issues;
}

export function validateSecurity(out) {
  const issues = [];
  const roles = out.roles || [];
  const matrix = out.permissionsMatrix || [];

  if (roles.length < 3) {
    issues.push(`יש רק ${roles.length} תפקידים, נדרשים לפחות 3.`);
  }
  if (matrix.length < 10) {
    issues.push(
      `יש רק ${matrix.length} פעולות במטריצת הרשאות. דרושות לפחות 10.`
    );
  }
  matrix.forEach((row) => {
    const missing = roles.filter((r) => !row.access || !(r in row.access));
    if (missing.length > 0) {
      issues.push(
        `הפעולה "${row.action}" חסרה הגדרת access עבור: ${missing.join(", ")}`
      );
    }
  });
  if ((out.sensitiveData || []).length < 4) {
    issues.push(`רק ${(out.sensitiveData || []).length} שדות רגישים. דרושים 4+.`);
  }
  if ((out.auditLog || []).length < 4) {
    issues.push(`רק ${(out.auditLog || []).length} פעולות ב-audit log. דרושות 4+.`);
  }
  return issues;
}

export function validateAcceptance(out, mustRequirementIds = []) {
  const issues = [];
  const criteria = out.acceptanceCriteria || [];
  const coveredIds = new Set(criteria.map((c) => c.requirementId));

  const uncovered = mustRequirementIds.filter((id) => !coveredIds.has(id));
  if (uncovered.length > 0) {
    issues.push(
      `${uncovered.length} דרישות Must ללא קריטריוני קבלה: ${uncovered.join(
        ", "
      )}. חובה לכסות את כולן.`
    );
  }
  criteria.forEach((c) => {
    const scenarios = c.scenarios || [];
    if (scenarios.length < 2) {
      issues.push(
        `${c.requirementId} יש לו ${scenarios.length} תרחישים. דרושים לפחות 2 (success + error).`
      );
    }
    const hasSuccess = scenarios.some((s) => s.type === "success");
    const hasError = scenarios.some((s) => s.type === "error");
    if (!hasSuccess) {
      issues.push(`${c.requirementId} חסר תרחיש success.`);
    }
    if (!hasError) {
      issues.push(`${c.requirementId} חסר תרחיש error.`);
    }
  });
  return issues;
}

export function validateRisks(out) {
  const issues = [];
  const risks = out.risks || [];

  if (risks.length < 8) {
    issues.push(`יש רק ${risks.length} סיכונים, נדרשים לפחות 8.`);
  }
  risks.forEach((r, i) => {
    if (!r.solution || r.solution.length < 15) {
      issues.push(`סיכון #${i + 1} ("${r.description}") חסר פתרון מפורט.`);
    }
    if (!r.location) {
      issues.push(`סיכון #${i + 1} חסר location.`);
    }
  });
  return issues;
}

export function validateIntegrations(out) {
  const issues = [];
  const integrations = out.integrations || [];

  if (integrations.length < 3) {
    issues.push(
      `יש רק ${integrations.length} אינטגרציות, נדרשות לפחות 3.`
    );
  }
  integrations.forEach((i) => {
    // fallback can be a string (legacy) or an object {automatic, manual} (new format)
    if (!i.fallback) {
      issues.push(`אינטגרציה "${i.system}" חסרה fallback.`);
    } else if (typeof i.fallback === "string") {
      if (i.fallback.trim() === "") {
        issues.push(`אינטגרציה "${i.system}" עם fallback ריק.`);
      }
    } else if (typeof i.fallback === "object") {
      const auto = i.fallback.automatic;
      const manual = i.fallback.manual;
      if (!auto || (typeof auto === "string" && auto.trim() === "")) {
        issues.push(`אינטגרציה "${i.system}" חסרה fallback.automatic.`);
      }
      if (!manual || (typeof manual === "string" && manual.trim() === "")) {
        issues.push(`אינטגרציה "${i.system}" חסרה fallback.manual.`);
      }
    }
  });
  return issues;
}
