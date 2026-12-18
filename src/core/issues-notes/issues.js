// @ts-check
// Issue numbering and issue tracker links for core/issues-notes.
import { html } from "../import-maps.js";
import { showWarning } from "../utils.js";

/**
 * @typedef {import("./github-issues.js").GitHubIssue} GitHubIssue
 * @typedef {import("./summary.js").Report} Report
 */

const name = "core/issues-notes";

/**
 * @returns {(element: HTMLElement) => number | undefined}
 */
export function createIssueNumberGetter() {
  if (document.querySelector(".issue[data-number]")) {
    /**
     * @param {HTMLElement} element
     */
    return element => {
      if (element.dataset.number) {
        return Number(element.dataset.number);
      }
    };
  }

  let issueNumber = 0;
  /**
   * @param {HTMLElement} element
   */
  return element => {
    if (element.classList.contains("issue") && element.localName !== "span") {
      return ++issueNumber;
    }
  };
}

/**
 * Links a manually numbered issue to its tracker and fills in its title from GitHub.
 * @param {object} args
 * @param {HTMLElement} args.inno
 * @param {HTMLElement} args.title
 * @param {Report} args.report
 * @param {Map<string, GitHubIssue>} args.ghIssues
 * @param {*} args.conf
 * @param {boolean} args.isFeatureAtRisk
 * @returns {GitHubIssue | undefined}
 */
export function linkNumberedIssue({
  inno,
  title,
  report,
  ghIssues,
  conf,
  isFeatureAtRisk,
}) {
  if (!inno.dataset.hasOwnProperty("number")) {
    return undefined;
  }
  const dataNum = inno.dataset.number;
  const link = linkToIssueTracker(dataNum ?? "", conf, {
    isFeatureAtRisk,
  });
  if (link) {
    title.before(link);
    link.append(title);
  }
  title.classList.add("issue-number");
  const ghIssue = ghIssues.get(dataNum ?? "");
  if (!ghIssue) {
    const msg = `Failed to fetch issue number ${dataNum}.`;
    showWarning(msg, name);
  }
  if (ghIssue && !report.title) {
    report.title = ghIssue.title;
  }
  return ghIssue;
}

/**
 * @param {string} dataNum
 * @param {*} conf
 * @param {{ isFeatureAtRisk?: boolean }} [options]
 */
function linkToIssueTracker(dataNum, conf, { isFeatureAtRisk = false } = {}) {
  // Set issueBase to cause issue to be linked to the external issue tracker
  if (!isFeatureAtRisk && conf.issueBase) {
    return html`<a href="${conf.issueBase + dataNum}" />`;
  } else if (isFeatureAtRisk && conf.atRiskBase) {
    return html`<a href="${conf.atRiskBase + dataNum}" />`;
  }
}
