#!/usr/bin/env node
import { runScan, formatReport } from './scan.js';

const url = process.argv[2];
if (!url) {
  console.error('Usage: node src/cli.js <url>');
  process.exit(1);
}

try {
  const results = await runScan(url);
  const report = formatReport(results);
  console.log(report);
} catch (err) {
  console.error('Error running accessibility scan:', err.message);
  process.exit(1);
}
