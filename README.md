# AgentLab

**Open-source, browser-first developer tools for the Open Agentic Web**

> **Status:** Hackathon project / experimental developer toolkit. AgentLab provides evidence-grounded inspection and debugging, **not** formal security certification, penetration testing, or full specification conformance certification.

**Repository:** [Varun988/agentlab](https://github.com/Varun988/agentlab)
**Live demo:** [AgentLab on Vercel](https://agentlab-ivory.vercel.app)
**Example published manifest:** [AgentLab agent manifest](https://agentlab-ivory.vercel.app/agentlab-agent/agent-manifest.json)

## Contents

1. [What is AgentLab?](#what-is-agentlab)
2. [Why this project exists](#why-this-project-exists)
3. [Who benefits?](#who-benefits)
4. [What you can do](#what-you-can-do)
5. [Quick start](#quick-start)
6. [First walkthrough](#first-walkthrough)
7. [Run the native Inspector Agent](#run-the-native-inspector-agent)
8. [Architecture](#architecture)
9. [Codebase tour](#codebase-tour)
10. [Core concepts explained](#core-concepts-explained)
11. [Evidence, privacy, and trust model](#evidence-privacy-and-trust-model)
12. [Testing and building](#testing-and-building)
13. [Deployment](#deployment)
14. [Problems encountered and lessons learned](#problems-encountered-and-lessons-learned)
15. [Troubleshooting](#troubleshooting)
16. [Limitations and roadmap](#limitations-and-roadmap)
17. [Contributing](#contributing)
18. [Hackathon context and acknowledgments](#hackathon-context-and-acknowledgments)
19. [Glossary](#glossary)

## What is AgentLab?

Imagine opening a website that advertises AI agents. How can you tell which agents it offers, what they can call, whether their network definition is readable, what actually happened when an agent ran, and what the available evidence does **not** prove?

**AgentLab is a browser-based workspace for answering those questions.** It helps developers inspect published agent manifests, explore network structure, observe browser runtime events, compare two agentic sites, review selected security and conformance indicators, and export limited evidence reports.

An **agentic website** is a website that exposes one or more agents or agent-related capabilities through published descriptions and a browser-accessible runtime. AgentLab is both:

- A **developer tool** for inspecting other agentic websites; and
- An **example agentic website** with its own public manifest, network definition, browser runtime, and native Inspector Agent interface.

The central design principle is simple: **observed is not the same as compliant**. A successful network fetch shows that the browser loaded a definition. It does not automatically prove that the network is safe, interoperable, or fully conformant.

### A concrete example

A developer enters a manifest URL. AgentLab fetches and inspects its structure, discovers declared networks, and can load a network definition. A visualizer then displays named agents, tools, and their declared call relationships. The developer may separately run the native Inspector Agent, capture sanitized execution events, and review preliminary conformance findings. The Guided Testing workspace tracks which operations actually produced attributable evidence.

## Why this project exists

The Open Agentic Web vision involves agents discovering and cooperating across websites and platforms using open web technology. That introduces practical development questions:

- **Discovery:** Where is the manifest, and what capabilities does it declare?
- **Interpretability:** Can a human understand the agent network without reading every JSON object?
- **Debugging:** Did an agent or tool actually run, or was it merely declared?
- **Interoperability:** Can the browser retrieve and compare artifacts from different origins?
- **Safety and trust:** Which permissions and remote references are declared? Which behaviors remain untested?
- **Reproducibility:** Can findings be exported without accidentally including prompts, API keys, or raw responses?

AgentLab brings these checks together in one workspace. It is especially useful when specifications, implementations, and browser security rules are evolving and developers need **honest, inspectable evidence** rather than an overly confident green checkmark.

## Who benefits?

| Audience | Benefit |
| --- | --- |
| New web developers | Learn manifests, browser fetches, JSON, CORS, and agent networks through a working example. |
| Agent builders | Inspect declared capabilities and visualize call relationships. |
| Runtime engineers | Observe sanitized spans and troubleshoot tool invocation and remote activity. |
| Open-source maintainers | Share reproducible evidence and identify missing documentation or artifact coverage. |
| Hackathon reviewers | See a running agentic website and understand exactly what was demonstrated versus not evaluated. |

## What you can do

AgentLab currently exposes **eight workspaces**:

| Workspace | What it does | Important boundary |
| --- | --- | --- |
| **Guided Testing** | Walks through the inspection workflow and shows evidence collected for the selected target. | Opening a workspace does not count as verification. |
| **Manifest Inspector** | Fetches a public manifest and checks selected structural properties; discovers declared networks. | Structural findings do not certify a website. |
| **Network Visualizer** | Displays network entries and declared relationships in an interactive graph. | A graph represents published definitions, not necessarily executed calls. |
| **Runtime Debugger** | Shows a timeline and sanitized events from the native Inspector Agent. | Only explicitly target-bound, successful observations count toward Guided Testing. |
| **Interoperability Tester** | Compares two HTTPS agentic sites and their published artifacts and peer references. | Does not prove actual agent-to-agent execution or semantic compatibility. |
| **Security Inspector** | Reviews declared policies, permissions, allowlists, and selected remote references. | Static configuration review, **not** a penetration test. |
| **Conformance Tester** | Checks selected Open Agentic Web MVP 0.3 artifact requirements; optionally imports runtime evidence. | Preliminary check coverage, **not** full certification. |
| **Report Generator** | Combines supported exported evidence into a privacy-conscious JSON report. | Missing or unsupported evidence remains a limitation, not an implicit pass. |

### Why the distinction matters

For example, a Security Inspector analysis may complete successfully and still report concerning configuration observations. In that case, **the inspection operation was observed**, but that does not mean the inspected website passed a security assessment.

## Quick start

### Prerequisites

- **Git**, to clone the repository.
- **Node.js and npm**, to run the Vite/React development environment. Development has been verified with Node.js 24.x and npm 11.x; use a current compatible Node.js version if yours differs.
- A modern browser with JavaScript support, preferably Chrome, Edge, or Firefox.
- An internet connection to fetch public remote manifests; cross-origin sites must allow browser access through CORS.
- **Optional:** A supported LLM provider account/API key to use the native Inspector Agent. Most structural inspection features do not require an LLM key.

### 1. Clone the project

```bash
git clone https://github.com/Varun988/agentlab.git
cd agentlab
```

### 2. Install dependencies

```bash
npm install
```

For a clean, lockfile-based install in CI, use `npm ci` if the checked-out repository includes a compatible `package-lock.json`.

### 3. Start the development server

```bash
npm run dev
```

Vite typically prints a local address such as `http://localhost:5173/`. Open the **address printed in your terminal**. The port can differ if 5173 is occupied.

For GitHub Codespaces or another remote development container, use:

```bash
npm run dev -- --host 0.0.0.0
```

Then open the **forwarded port URL** provided by the environment. If you use the native agent and dashboard together, both tabs must use the **same origin** (same scheme, host, and port) for their `BroadcastChannel` communication.

### 4. Build for production

```bash
npm run build
```

This runs the TypeScript project build and Vite production bundling. Static build output is written to `dist/`.

### 5. Run the tests

```bash
npx vitest run
```

> **Note:** The checkpoint-18 audit found no `test` script in `package.json`. Use `npx vitest run` rather than `npm test` unless a test script is added later.

As of the checkpoint-18 verification on **December 28, 2026**, the project passed **88 tests across 18 test files**, and the TypeScript/Vite build completed successfully. These are historical results, not a guarantee for later commits or every browser/provider configuration.

## First walkthrough

This is the fastest way to understand the product **without an API key**.

1. Start AgentLab using the quick-start instructions.
2. Open **Guided Testing**.
3. Enter the public example manifest URL:

   ```text
   https://agentlab-ivory.vercel.app/agentlab-agent/agent-manifest.json
   ```

4. Click **Inspect manifest**. A successful fetch should produce manifest inspection evidence.
5. Open **Manifest Inspector** and load the published network definition.
6. Open **Network Visualizer** to explore the network entries and relationships.
7. Return to **Guided Testing**. Manifest and network categories should reflect operations completed for that target.
8. Explore **Security Inspector** and **Conformance Tester** using the same manifest URL. Their results describe selected observations and coverage, not blanket approvals.
9. Export the **session JSON** from Guided Testing to see the sanitized evidence metadata.

### Understanding the evidence counters

The shared session distinguishes:

- **Observed:** A supported operation completed and produced attributable evidence.
- **Not evaluated:** The system explicitly knows a category or check was not assessed.
- **Missing:** No supported evidence record exists for that category in the current session.

Changing the inspected target prevents evidence from an unrelated website from appearing as evidence for the new target.

## Run the native Inspector Agent

AgentLab includes a browser-native Inspector Agent under:

```text
/agentlab-agent/index.html
```

### Why this is separate

The dashboard is the developer-facing inspection workspace. The native Inspector Agent is an actual agent interface that can use a **read-only website action** named `get_inspection_report` to retrieve current, preliminary inspection findings.

### Step-by-step

1. Open AgentLab and inspect a manifest in **Guided Testing**.
2. Keep the dashboard open in one browser tab.
3. Open **Runtime Debugger** in the dashboard.
4. Open **Open native Inspector Agent** in another tab on the **same origin**.
5. In the agent's **AI model settings**, select a supported provider and configure a key if required. For example, a tested setup used Groq with `openai/gpt-oss-20b`. Provider support and model availability can change.
6. Click **Save and start** and wait for the model to be ready.
7. In the agent input, try:

   > Call the `get_inspection_report` tool to retrieve the latest AgentLab inspection findings. Summarize only the evidence returned by the tool and clearly identify anything not evaluated.

8. Check the agent's answer and return to **Runtime Debugger**.
9. Look for `tool.get_inspection_report` with a successful status. The timeline may also show `trace.tool.end` and `trace.agent.end`.
10. Return to **Guided Testing**. Runtime evidence is recorded only when the successful inspection-tool event explicitly identifies the currently inspected manifest.

**Never paste API keys into issues, screenshots, or logs.** Keep secrets in the provider setup UI, and do not commit them to Git.

### If the tool says no report is available

- Inspect the manifest **in the dashboard first**.
- Keep both tabs on the **same origin**. `localhost:5173` and a Codespaces forwarded URL are different origins, even if they reach the same server.
- Keep the dashboard tab open while the native agent requests the latest report.
- Try the tool again after a fresh inspection. The report bridge is intentionally ephemeral and does not promise persistent historical findings.

### What a successful demo establishes

A verified demonstration showed the native Inspector Agent invoking `get_inspection_report`, a successful tool event appearing in Runtime Debugger, and a sanitized runtime evidence record associated with the same manifest URL as the dashboard inspection. It **does not** establish that all remote agent calls, consent rules, security requirements, or interoperability behaviors passed independent testing.

## Architecture

AgentLab is primarily a **client-side web application**. The main developer workspace is built with React and TypeScript and bundled with Vite. The native agent and its runtime are served as static browser assets. A conventional application backend is **not required for the basic manifest inspection workflow**.

```mermaid
flowchart TD
    User[Developer in browser] --> UI[React + TypeScript AgentLab workspace]
    UI --> Inspect[Manifest and network inspection]
    Inspect --> Public[Public HTTPS JSON artifacts]
    UI --> Tools[Security / Conformance / Interoperability]
    UI --> Guide[Guided Testing]
    UI --> RuntimeUI[Runtime Debugger]
    Agent[Native Inspector Agent browser tab] --> Runtime[Browser agent runtime + TraceBus]
    Agent --> Action[get_inspection_report website action]
    Action <-->|same-origin BroadcastChannel| Bridge[Inspection report bridge]
    UI --> Bridge
    Runtime -->|sanitized runtime events| RuntimeUI
    Inspect --> Evidence[In-memory evidence session]
    Tools -->|validated evidence events| Evidence
    RuntimeUI -->|target-matched evidence| Evidence
    Evidence --> Guide
    Guide --> Export[Sanitized session JSON]
    Tools --> Report[Consolidated Report Generator]
```

### Layers and responsibilities

**1. Presentation layer**
React components implement each workspace, forms, loading/error states, visualizations, and exports.

**2. Deterministic analysis layer**
TypeScript utilities parse and inspect manifests, network definitions, conformance evidence, security declarations, and peer references. This layer is intentionally independent of an LLM for most checks.

**3. Evidence layer**
The evidence session stores only allowlisted metadata such as category, source, sanitized subject URL, count, and timestamp. Workspaces publish validated events; Guided Testing reads the shared session.

**4. Native browser agent**
Static files under `public/agentlab-agent/` provide the native Inspector Agent and browser runtime. Its `TraceBus` records runtime spans; a sanitized subset can be broadcast to the dashboard.

**5. External sites and providers**
Public manifests and network definitions are fetched by the browser. LLM calls, when configured, depend on the selected provider. Browser CORS and provider authentication still apply.

### Why no central evidence database?

The first implementation emphasizes local, ephemeral inspection and user-controlled exports. This reduces the need to send inspection artifacts and runtime traces to a separate server. It also means a page refresh can reset in-memory evidence; users should export reports they want to retain.

## Codebase tour

The exact layout can evolve; the following paths describe the implementation through Checkpoint 17.

```text
agentlab/
├── public/
│   └── agentlab-agent/
│       ├── agent-manifest.json      # Published agent network manifest
│       ├── agentlab.network.json    # Example network definition
│       ├── index.html               # Native Inspector Agent page
│       ├── site.js                  # Runtime startup and sanitized trace relay
│       ├── site-actions.js          # Read-only inspection-report tool
│       └── runtime/                # Browser agent runtime and TraceBus
├── src/
│   ├── App.tsx                     # Workspace navigation and shared state
│   ├── components/
│   │   ├── GuidedWorkspace.tsx
│   │   ├── RuntimeDebuggerWorkspace.tsx
│   │   ├── SecurityInspectorWorkspace.tsx
│   │   ├── ConformanceWorkspace.tsx
│   │   ├── InteroperabilityWorkspace.tsx
│   │   ├── ReportWorkspace.tsx
│   │   └── ...                     # Manifest and graph components
│   └── lib/
│       ├── inspect.ts              # Manifest parsing and fetching
│       ├── network.ts              # Network definition inspection
│       ├── graph.ts                # Graph preparation
│       ├── security.ts             # Static security findings
│       ├── conformance.ts          # Preliminary conformance checks
│       ├── interoperability.ts     # Peer reference comparisons
│       ├── runtimeEvidence.ts      # Imported runtime trace analysis
│       ├── traceTimeline.ts        # Sanitized timeline/export helpers
│       ├── inspectionBridge.ts     # Same-origin inspection snapshot bridge
│       ├── evidenceSession.ts      # Allowlisted shared evidence metadata
│       ├── workspaceEvidence.ts    # Validated workspace event publication
│       ├── runtimeTargetEvidence.ts # Runtime-to-manifest attribution
│       ├── report.ts               # Consolidated report aggregation
│       └── *.test.ts               # Vitest regression tests
├── package.json
├── LICENSE
└── README.md
```

### Reading the implementation in a useful order

**Start with `src/App.tsx`.** It controls workspace selection and the manifest/network state. It connects the selected target to the evidence session and routes the appropriate React component.

**Then read `src/lib/inspect.ts`.** This is where public JSON becomes structured inspection results. The key distinction is between *fetching a document* and *interpreting its declared structure*.

**Next read `src/lib/network.ts` and `src/lib/graph.ts`.** These turn a network definition into entries and relationships suitable for the visualizer. Declared calls are not proof of execution.

**Then read `src/lib/evidenceSession.ts`.** This module defines evidence categories, the observed/not-evaluated states, URL sanitization, immutable updates, target isolation, and JSON export. Its `recordEvidence` function creates a new session rather than mutating the previous object, which fits React's state update model.

**Read `src/lib/workspaceEvidence.ts` after that.** Workspaces emit small, validated events after successful operations. The application accepts only target-matched events. This is a lightweight event-driven design, not a security attestation protocol.

**Finally read `src/lib/inspectionBridge.ts`, `public/agentlab-agent/site-actions.js`, and `src/lib/runtimeTargetEvidence.ts`.** Together they explain how a dashboard inspection snapshot is requested by the native agent, how the successful tool operation publishes a sanitized target identifier, and why unrelated runtime events are not automatically attributed to the selected website.

### Selected code patterns, explained

#### 1. Fetching an artifact

A typical browser-side operation follows this shape:

```ts
const response = await fetch(manifestUrl, { credentials: "omit" });
if (!response.ok) throw new Error(`HTTP ${response.status}`);
const document: unknown = await response.json();
```

- `await` waits for the asynchronous network response.
- `credentials: "omit"` avoids attaching browser credentials to the request.
- Checking `response.ok` handles HTTP failures explicitly.
- `unknown` reminds us that downloaded JSON is **untrusted input** until validated.
- Cross-origin requests can still fail due to CORS even when the URL opens directly in a browser tab.

#### 2. Immutable evidence updates

Conceptually:

```ts
setEvidenceSession(previous =>
  recordEvidence(previous, {
    kind: "security",
    status: "observed",
    source: "security",
    subject: inspectedManifestUrl,
    count: findingCount
  })
);
```

The actual security workspace publishes through the evidence event bridge, but the idea is the same: keep only small, typed metadata and produce a **new state value**.

#### 3. Runtime attribution

A runtime event may be useful for a timeline even when its target is unknown. To count it as target-attributed evidence, AgentLab requires a successful supported event with an explicit `manifestUrl` that matches the selected manifest. This prevents a generic agent completion from silently becoming proof about an unrelated website.

#### 4. Consolidated reporting

The Report Generator imports supported JSON evidence, summarizes pass/fail/not-evaluated/unavailable states, and records limitations. It does **not** transform a missing interoperability export into an interoperability pass. Security findings are observations, not automatic proof of exploitation or failure.

## Core concepts explained

### Manifest

A **manifest** is a machine-readable JSON document describing published agent networks or capabilities. Think of it as a discoverable entry point, not as executable proof. AgentLab's example manifest declares one network definition.

### Agent network

An **agent network** describes named agents, tools, and their possible relationships. Some entries represent reasoning agents; others represent callable tools. Network analysis and graph rendering make these relationships easier to inspect.

### Runtime

A **runtime** is the software that actually executes agent-related operations. AgentLab's native runtime runs in the browser. The dashboard can inspect its sanitized events through a same-origin channel.

### Trace and span

A **trace** describes observed execution activity. A **span** is a timed unit of work such as an agent step or tool call. Parent/child span IDs help reconstruct a timeline without guessing relationships from free-form text.

### CORS and same-origin policy

Browsers restrict cross-origin reads unless the remote server permits them. This protects users but can make a perfectly valid remote JSON file inaccessible to a browser-only inspector. AgentLab reports such limitations rather than pretending it inspected inaccessible data. Separately, `BroadcastChannel` communication is scoped to compatible same-origin browsing contexts.

### BYOK (Bring Your Own Key)

BYOK means a user configures their own model-provider credentials. It avoids embedding a shared provider secret in a public static site. Keep keys out of repositories and exports; the project does not claim independent certification of every possible provider/key-isolation behavior.

#### Browser Credential Storage and Security

AgentLab uses a browser-based Bring Your Own Key (BYOK)
configuration for supported LLM providers.

**Important:** Saved BYOK profiles may contain API keys and are
stored in the browser's localStorage for the current website origin.

The runtime also uses sessionStorage for credentials and model
settings applied within an individual browser tab.

Saved profiles can remain available after the browser is closed.

On loopback development hosts, the reference runtime can mirror
saved profiles into a cookie. This behavior is restricted to
localhost and loopback addresses and is not enabled for the
public Vercel deployment.

### Recommended Security Practices

- Use dedicated API keys for development and demonstrations.
- Configure provider-side spending limits.
- Never use production credentials for public demonstrations.
- Do not share screenshots containing credentials.
- Remove saved BYOK profiles after testing.
- Clear the website's browser storage when credentials are no
  longer required.
- Revoke disposable test keys through the provider dashboard.

Deleting a saved profile does not necessarily clear credentials
already applied to another browser tab.

Browser storage is not a secure vault. Scripts executing within
the same origin may be able to access stored credentials.

AgentLab does not claim independent certification of its
credential-storage security.

### MCP and remote calls

The runtime includes tool and remote-call pathways. Automated policy tests have covered scenarios such as remote consent denial, budget exhaustion, and MCP approval/denial behavior. These tests are valuable regression evidence, but they do not independently verify every deployment, provider, or external site.

### Event-driven architecture

Instead of one workspace directly controlling another, successful operations publish validated **evidence events**. A shared session consumes the events and Guided Testing renders the current state. This reduces coupling and makes it easier to add future workspaces.

### Evidence provenance

**Provenance** answers: *What produced this record, for which target, and when?* AgentLab records an evidence category, source workspace, sanitized target URL, count, and timestamp. Provenance improves auditability, but the current local event bridge is not a cryptographic chain of custody.

### Conformance versus observation

- **Observation:** A specific operation occurred.
- **Check passed:** A specific implemented rule found acceptable evidence.
- **Not evaluated:** The system did not establish the relevant property.
- **Certification:** A much stronger claim requiring defined scope and independent validation. **AgentLab does not issue certification.**

## Evidence, privacy, and trust model

AgentLab deliberately limits what it shares between workspaces and exports.

### Session evidence format

A sanitized session export has this general shape:

```json
{
  "schema": "agentlab-evidence-session-v1",
  "records": [
    {
      "kind": "manifest",
      "status": "observed",
      "source": "inspector",
      "subject": "https://example.org/agent-manifest.json",
      "count": 1,
      "capturedAt": "2026-12-28T00:00:00.000Z"
    }
  ]
}
```

This is an **illustrative example**, not a live inspection result.

### What is excluded

- API keys and provider credentials
- Raw prompts and model responses
- Raw tool arguments and returned report contents in cross-tab runtime events
- URL query strings and fragments in sanitized target metadata
- Arbitrary free-form trace payloads in the shared evidence session

### Important limitations

- A local browser event can be generated by same-origin code; the event bridge is **not** an authenticated audit service.
- Sanitizing metadata reduces accidental exposure but does not guarantee that every separately exported artifact is free of sensitive user-provided content. Review files before sharing.
- A URL without a query string may not uniquely identify all possible parameterized resources. AgentLab's evidence identity deliberately uses a conservative sanitized URL representation.
- In-memory evidence is ephemeral. Export what you need before closing or refreshing the session.
- A successful tool call establishes that the tool ran and produced a supported observation, **not** that the agentic website passed all checks.

## Testing and building

### Automated tests

```bash
npx vitest run
```

Tests cover, among other areas:

- Manifest and network parsing
- Graph construction and diagnostics
- Preliminary security and conformance analysis
- Interoperability comparisons
- Runtime policy helpers and dispatcher-level consent/budget behavior
- Runtime evidence classification and timeline processing
- Shared evidence privacy and target isolation
- Cross-workspace evidence event validation
- Runtime-to-manifest attribution and inspection snapshot sanitization
- Consolidated reporting

### Production build

```bash
npm run build
```

This invokes `tsc -b && vite build`. A successful build verifies TypeScript compilation and bundle generation, but not browser interoperability or external CORS availability.

### Known non-blocking build warnings

Recent builds have reported:

1. A JavaScript chunk larger than Vite's 500 kB warning threshold. A future improvement is route/workspace-level code splitting through dynamic imports.
2. A bundler warning about the React compiler runtime's `"use no memo"` directive. The build has still completed successfully; this warning should be evaluated during dependency and bundle maintenance.

Do not suppress warnings merely to make the console look clean; confirm whether they affect runtime behavior.

### Local release checklist

```bash
npx vitest run
npm run build
git diff --check
git status --short
```

For the submission-readiness audit, run `python agentlab_checkpoint18_audit.py` if you have downloaded that optional helper into the repository. It writes `agentlab-submission-audit.json`; neither file is required for normal application operation.

## Deployment

AgentLab is a static-site-friendly Vite application. A typical deployment flow is:

1. Install dependencies.
2. Run `npm run build`.
3. Publish the `dist/` directory on a static hosting platform such as Netlify.
4. Confirm the host serves the `public/agentlab-agent/` assets at `/agentlab-agent/`.
5. Open the deployed manifest and network definition directly in a browser.
6. Confirm the native agent page loads and the dashboard can access it on the same origin.
7. Run a real browser inspection and check for CORS or missing-asset errors.

**Example deployment:** [AgentLab on Vercel](https://agentlab-ivory.vercel.app).

A local successful build does **not** prove the current deployed site has the same commit. Verify the deployed version separately after each release.

## Problems encountered and lessons learned

These are development issues encountered during the project, with the approach taken or the remaining limitation.

| Problem | Why it happened / why it matters | Resolution or current handling |
| --- | --- | --- |
| **Browser cross-origin restrictions** | Public artifacts can be readable by direct navigation but blocked from JavaScript by CORS. | Fetch from the browser with omitted credentials, show explicit coverage/failure states, and avoid claiming inaccessible artifacts were inspected. |
| **Manifest versus network-definition confusion** | A manifest declares networks, but their definitions may need separate fetches. | Separate manifest inspection from network loading and count declared, loaded, failed, and skipped definitions. |
| **Declared graph versus executed behavior** | A visual edge does not mean the call happened. | Keep Network Visualizer separate from Runtime Debugger and use observed spans for execution claims. |
| **Remote consent and execution budgets** | Remote/MCP actions must not run after denial or budget exhaustion. | Added direct runtime-policy tests and dispatcher integration tests for consent, budget, and MCP approval paths. |
| **Raw runtime data may be sensitive** | Traces can contain prompts, tool arguments, errors, and responses. | Broadcast allowlisted metadata; use sanitized trace exports and aggregate evidence classifications. |
| **Unattributed runtime events** | A successful agent span alone does not identify the inspected website. | Added target matching, propagated a sanitized manifest URL through the inspection snapshot, and attributed successful `get_inspection_report` events only when targets matched. |
| **Workspace evidence silos** | Independent tools could not reliably show progress in Guided Testing. | Added an in-memory evidence session and validated cross-workspace event publication. |
| **Misleading green status** | Successful inspection could be mistaken for conformance or security approval. | Distinguish observed, missing, and not-evaluated evidence; report limitations explicitly. |
| **Unsupported interoperability report input** | The Interoperability Tester and consolidated report input format were not fully aligned. | Treat unsupported/missing interoperability evidence as a limitation; do not interpret zero warnings as verified interoperability. |
| **Installer patch fragility** | Scripted source edits can fail when expected anchors differ. | Use anchor checks, backups, syntax checks, and small checkpoint-based changes before committing. |
| **Incomplete Git staging** | New files can remain untracked when only UI files are staged. | Review `git status --short` and stage all intended engine/test/component files before pushing. |
| **Bundle-size warning** | The application currently bundles substantial UI/runtime code. | Build succeeds; code splitting and dependency review remain future optimization work. |

### A lesson about honest reporting

One consolidated evidence run reported multiple passes and several *not evaluated* checks. Those not-evaluated items were **not automatically failures**. Similarly, security observations are not proof of exploitation, and zero interoperability warnings are not proof that interoperability was tested. AgentLab's reporting model preserves these distinctions.

## Troubleshooting

### `npm run dev` prints “use --host to expose”

On a remote workspace, run:

```bash
npm run dev -- --host 0.0.0.0
```

Open the forwarded port in your browser. On a local machine, the printed localhost URL is normally sufficient.

### Manifest fetch fails

Check that the URL is publicly accessible, returns JSON, and permits CORS for browser JavaScript. HTTPS is recommended; some inspection workspaces require it. Review the actual HTTP and console errors instead of assuming the manifest is invalid.

### Network Visualizer is empty

A successful manifest inspection does not automatically load every network definition. Return to Manifest Inspector and load the declared network. Check coverage and fetch errors.

### Native agent reports “No current report”

Keep the dashboard open on the same origin, inspect the manifest first, then invoke `get_inspection_report` again. Do not reuse an older agent answer as current evidence.

### Runtime events appear but Guided Testing is not verified

Check that:

1. The dashboard has a successfully inspected target URL.
2. The native agent and dashboard are on the same origin.
3. The event is a successful, supported target-bound inspection operation.
4. Its sanitized `manifestUrl` matches the selected manifest.
5. The Runtime Debugger was open to receive the event.

Legacy spans without target attribution can still appear in the timeline but do not count as verified evidence for the selected website.

### The model is configured but not ready

Use **Save and start** and wait for provider verification. Check provider selection, API-key validity, quota, network restrictions, and browser console errors. Do not share the key while troubleshooting.

### `npm test` fails

Use `npx vitest run`. The audit found no `test` script in `package.json` at the time of writing.

### Git reports untracked audit files

`agentlab_checkpoint18_audit.py` and `agentlab-submission-audit.json` are optional local audit artifacts. Review them before committing; they do not need to be part of the product release.

## Limitations and roadmap

### Current limitations

- Preliminary checks cover selected requirements, not the entire Open Agentic Web specification.
- Interoperability analysis primarily compares accessible published artifacts and references; it does not guarantee successful cross-site agent execution.
- Browser CORS and external provider availability can prevent some operations.
- Runtime target attribution is based on sanitized same-origin event metadata, not cryptographic proof.
- Evidence is primarily in-memory and may be lost on refresh.
- Report Generator still has limitations around importing interoperability evidence in its supported format.
- The project has non-blocking bundle warnings and does not yet expose an `npm test` script.

### Possible next improvements

1. Complete interoperability evidence export/import alignment.
2. Add more end-to-end browser tests and accessibility checks.
3. Improve workspace-level code splitting and bundle size.
4. Expand runtime provenance and trace correlation without exposing sensitive payloads.
5. Improve contributor documentation, screenshots, and release automation.
6. Validate the public deployment against the submission requirements after each release.

## Contributing

AgentLab is an open-source project. Contributions may include bug reports, additional tests, accessibility improvements, clearer evidence classifications, new supported specification checks, or documentation.

Suggested workflow:

1. Read this README and reproduce the issue on the current `main` branch.
2. Open a GitHub issue describing the expected behavior, observed behavior, and reproduction steps. **Remove credentials and sensitive traces first.**
3. Fork the repository and create a descriptive branch.
4. Make a focused change, preferably with a regression test.
5. Run `npx vitest run`, `npm run build`, and `git diff --check`.
6. Open a pull request describing what changed, why, and which checks were run.

A dedicated `CONTRIBUTING.md` was not present in the checkpoint-18 audit; this section provides initial guidance until one is added.

For licensing terms, read the repository's [`LICENSE`](LICENSE) file. Do not assume a particular license from this README alone.

## Hackathon context and acknowledgments

AgentLab was built as a solo entry for the **Open Agentic Web Challenge**, hosted by Cognizant, with technology contributions described in the challenge materials from Cognizant AI Lab, MIT's NANDA program, Mozilla Otari, and AWS.

The challenge asks participants to create open-source building blocks for agentic websites using standard web technology. AgentLab explores the developer-tooling side of that goal: discovery, inspection, observability, interoperability readiness, and evidence reporting.

**Submission requirements to remember:** a public agentic website with a conforming JSON network description, browser runtime, and interaction interface; a written project description; screenshots; and a **public YouTube demo under two minutes narrated by the entrant**. The stated deadline is **January 11, 2027 at 16:00 UTC**. Check the official challenge page for any later updates.

The project uses open web technologies and third-party libraries. Refer to dependency manifests and their licenses for details. Provider and partner names here describe integrations or challenge context and do not imply endorsement or certification.

## Glossary

| Term | Beginner-friendly meaning |
| --- | --- |
| **Agent** | Software that can carry out steps or use tools toward a task. |
| **Manifest** | A published JSON description that helps others discover capabilities or networks. |
| **Network definition** | A machine-readable description of agents, tools, and declared relationships. |
| **Runtime** | Code that executes agent operations. |
| **Tool call** | An agent invoking a named capability such as `get_inspection_report`. |
| **Trace** | A record of observed execution activity. |
| **Span** | One timed unit within a trace, such as a tool call. |
| **CORS** | Browser rules controlling whether JavaScript can read responses from other origins. |
| **Same origin** | Matching URL scheme, host, and port. |
| **BYOK** | Bring Your Own Key, meaning users configure their own provider credentials. |
| **MCP** | Model Context Protocol, a protocol used to expose tools and related capabilities. |
| **Evidence provenance** | Metadata explaining the source, target, and time of an observation. |
| **Conformance** | Meeting defined requirements of a specification, within a stated test scope. |
| **Vitest** | The automated JavaScript/TypeScript test runner used in this project. |
| **Vite** | The development server and production bundler for the frontend. |

---

**AgentLab's promise:** make agentic websites easier to understand and debug while staying explicit about what was observed, what was checked, and what remains unknown.
