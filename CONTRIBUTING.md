# Contributing to AgentLab

Thanks for helping improve AgentLab, an open-source browser-first toolkit for inspecting agentic websites.

## Local setup

1. Fork the repository and clone your fork.
2. Install a current Node.js version compatible with `package.json` and run `npm ci`.
3. Start the local site with `npm run dev`.
4. Run checks before submitting a change:

```bash
npx vitest run
npm run build
npm run lint
git diff --check
```

## Contributions we welcome

- Reproducible bug reports with browser, URL (without credentials), steps, expected and actual behavior.
- Tests for manifest/network parsing, evidence attribution, safe rendering, and runtime policies.
- Accessibility, documentation, performance, and interoperability improvements.

## Pull requests

- Keep changes focused; explain the reason and include verification results.
- Add or update tests for behavior changes.
- Avoid committing secrets, API keys, private traces, or personal inspection data.
- Do not describe preliminary structural checks as full conformance certification.
- Prefer safe DOM text nodes and existing sanitizers over inserting untrusted HTML.

## Reporting security issues

Do not publish credentials or exploit details in a public issue. Contact the repository maintainer privately through an available GitHub contact channel first.

## License

By contributing, you agree that your contribution is distributed under the repository's `LICENSE`.
