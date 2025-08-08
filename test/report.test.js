import test from 'node:test';
import assert from 'node:assert/strict';
import { runScan, summarizeViolations, formatReport } from '../src/scan.js';

test('summarizeViolations counts impacts correctly', () => {
  const violations = [
    { impact: 'critical' },
    { impact: 'serious' },
    { impact: 'serious' },
    { impact: 'minor' }
  ];
  const summary = summarizeViolations(violations);
  assert.deepEqual(summary, {
    critical: 1,
    serious: 2,
    moderate: 0,
    minor: 1
  });
});

test('formatReport reports no violations', () => {
  const report = formatReport({ violations: [] });
  assert.match(report, /No accessibility violations/);
});

test('runScan analyzes provided markup', async () => {
  const results = await runScan('data:text/html,<img>');
  assert.ok(results.violations.some(v => v.id === 'image-alt'));
});
