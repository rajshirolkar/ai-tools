# ai-tools

Some fun AI tools to play with

## Accessibility report tool

This project includes a command line utility that produces a friendly accessibility report for any public website. It uses [axe-core](https://github.com/dequelabs/axe-core) with [JSDOM](https://github.com/jsdom/jsdom) to analyze pages and present the findings in plain language without needing a full browser.

### Usage

```bash
npm install
npm start "data:text/html,<img>"
# or scan a real site (requires network access)
npm start https://example.com
```

The report lists issues grouped by severity (critical, serious, moderate, minor) and provides descriptions, impacted elements, and links to documentation so anyone can understand and fix accessibility problems.
