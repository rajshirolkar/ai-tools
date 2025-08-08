import { JSDOM } from 'jsdom';

/**
 * Runs axe-core against the provided URL and returns the raw results.
 * @param {string} url - Web page to scan.
 * @returns {Promise<object>} axe-core results object.
 */
export async function runScan(url) {
  const res = await fetch(url);
  const html = await res.text();
  const dom = new JSDOM(html, { url });
  const { window } = dom;
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
    Node: globalThis.Node,
    Element: globalThis.Element,
    HTMLElement: globalThis.HTMLElement
  };
  globalThis.window = window;
  globalThis.document = window.document;
  globalThis.Node = window.Node;
  globalThis.Element = window.Element;
  globalThis.HTMLElement = window.HTMLElement;
  try {
    const axe = (await import('axe-core')).default;
    return await axe.run(window.document);
  } finally {
    globalThis.window = previous.window;
    globalThis.document = previous.document;
    globalThis.Node = previous.Node;
    globalThis.Element = previous.Element;
    globalThis.HTMLElement = previous.HTMLElement;
  }
}

/**
 * Creates a friendly, human-readable report from axe-core results.
 * @param {object} results - axe-core results.
 * @returns {string} formatted report.
 */
export function formatReport(results) {
  const { violations } = results;
  if (!violations || violations.length === 0) {
    return '✅ No accessibility violations found. Great job!';
  }

  const severities = ['critical', 'serious', 'moderate', 'minor'];
  const summary = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const v of violations) {
    if (v.impact && summary[v.impact] !== undefined) {
      summary[v.impact]++;
    }
  }
  let header = `Found ${violations.length} accessibility issue${violations.length === 1 ? '' : 's'}:\n`;
  header += severities
    .map((s) => `${summary[s]} ${s}`)
    .join(', ');
  header += '\n\n';

  let body = '';
  for (const sev of severities) {
    const items = violations.filter((v) => v.impact === sev);
    if (!items.length) continue;
    body += `${sev.toUpperCase()} (${items.length})\n`;
    for (const v of items) {
      body += `- ${v.help} [${v.id}]\n`;
      body += `  Impact: ${v.impact}\n`;
      body += `  Description: ${v.description}\n`;
      body += `  More info: ${v.helpUrl}\n`;
      for (const node of v.nodes) {
        body += `  Element: ${node.html}\n`;
        if (node.failureSummary) {
          body += `  Fix: ${node.failureSummary}\n`;
        }
      }
      body += '\n';
    }
  }
  return header + body.trimEnd();
}

/**
 * Utility to produce a simple count of issues by impact.
 * @param {Array} violations - list of violation objects.
 * @returns {{critical:number, serious:number, moderate:number, minor:number}}
 */
export function summarizeViolations(violations) {
  const summary = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const v of violations) {
    if (v.impact && summary[v.impact] !== undefined) {
      summary[v.impact]++;
    }
  }
  return summary;
}
