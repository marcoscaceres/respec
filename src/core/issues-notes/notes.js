// @ts-check
// Note, warning, and editor's note boxes for core/issues-notes.

/**
 * @typedef {object} IssueType
 * @property {string} type
 * @property {string} displayType
 * @property {boolean} isFeatureAtRisk
 */

/**
 * @param {HTMLElement} inno
 * @param {object} l10n
 * @param {string} l10n.issue
 * @param {string} l10n.feature_at_risk
 * @param {string} l10n.warning
 * @param {string} l10n.editors_note
 * @param {string} l10n.note
 * @return {IssueType}
 */
export function getIssueType(inno, l10n) {
  const isIssue = inno.classList.contains("issue");
  const isWarning = inno.classList.contains("warning");
  const isEdNote = inno.classList.contains("ednote");
  const isFeatureAtRisk = inno.classList.contains("atrisk");
  const type = isIssue
    ? "issue"
    : isWarning
      ? "warning"
      : isEdNote
        ? "ednote"
        : "note";
  const displayType = isIssue
    ? isFeatureAtRisk
      ? l10n.feature_at_risk
      : l10n.issue
    : isWarning
      ? l10n.warning
      : isEdNote
        ? l10n.editors_note
        : l10n.note;
  return { type, displayType, isFeatureAtRisk };
}

/**
 * Turns each editor's note into a plain note.
 */
export function convertEdNotes() {
  const ednotes = document.querySelectorAll(".ednote");
  ednotes.forEach(ednote => {
    ednote.classList.remove("ednote");
    ednote.classList.add("note");
  });
}
