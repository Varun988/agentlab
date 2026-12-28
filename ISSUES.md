# AgentLab Issue and Improvement Tracker

This is the project backlog. Status reflects work observed through Checkpoint 7, not unverified claims. Update each item when a test or screenshot demonstrates completion.

| ID | Priority | Status | Issue / improvement | Acceptance criteria |
|---|---|---|---|---|
| AL-001 | P0 | Open | Native Inspector Agent is not connected to live React validation findings | Runtime-registered read-only action returns current inspection findings; agent cites only retrieved results; browser test passes. |
| AL-002 | P0 | Open | Diagnostic grounding can invent schema requirements or overstate compliance | Use official specification-derived checks; distinguish verified, inferred and untested facts; regression tests reject unsupported claims. |
| AL-003 | P0 | Open | Official Open Agentic Web conformance not yet established | Run official conformance tools against publicly deployed AgentLab and record results. |
| AL-004 | P0 | Open | Codespaces-only same-origin credential workaround in copied runtime | Public deployment serves artifacts anonymously with correct CORS; restore unmodified reference runtime and remove development auth patches. |
| AL-005 | P1 | Open | Native runtime execution events are not visualized in AgentLab | Capture actual agent/model/tool events with timestamps and statuses; distinguish traces from declared graph edges. |
| AL-006 | P1 | Open | Peer-link interoperability is untested | Test consent-first loading of a second published network from a different HTTPS origin, with failure reporting. |
| AL-007 | P1 | Open | Manifest and network validation remain preliminary | Expand to official schema and semantic rules, including policies, front agent, invocation contracts, and external references. |
| AL-008 | P1 | Open | Graph and entry list use legacy "Agents" label for tools | Show separate agent/tool counts and correct role labels throughout UI. |
| AL-009 | P1 | Open | LLM diagnostic response has no structured evidence citations | Attach each recommendation to a finding ID or explicitly mark as general guidance; add tests. |
| AL-010 | P2 | Open | Reference pizza demo is prominent in primary dashboard | Move demo into a separate Examples/Developer section before submission. |
| AL-011 | P2 | Open | Deployment, screenshots, documentation, and <2-minute narrated demo incomplete | Public HTTPS site, screenshots, README, source repository and human-narrated demo verified. |
| AL-012 | P2 | Open | Browser inference key-handling and content security review incomplete | Verify provider-only key disclosure, no trace/log leakage, CSP and third-party script review. |
| AL-013 | P2 | Resolved locally | Native-agent launch link looks like plain text | Styled as a keyboard-accessible primary button; inspect browser rendering. |

## Working rule
- Keep deterministic validation separate from LLM interpretation.
- Never mark a finding as verified solely because an LLM said it.
- Record a reproducible test, screenshot, or command output before closing an issue.
- Avoid committing credentials, private session data, or Codespaces authentication artifacts.
