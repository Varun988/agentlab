# AgentLab public deployment checklist

## Recommended initial host: Netlify (static root-path site)

1. Run `npx vitest run && npm run build`.
2. Run `python scripts/check_public_artifacts.py`.
3. Review `git status`, secrets, copied runtime licensing and any Codespaces-only authentication workarounds.
4. Push reviewed changes to the existing `main` branch.
5. In Netlify, choose **Add new site > Import an existing project**, connect GitHub and select `Varun988/agentlab`.
6. Use build command `npm run build`, publish directory `dist`, and project root `/`.
7. Deploy, then open the **actual HTTPS URL** assigned by Netlify.

## Public smoke checks

Replace `<HOST>` with the actual assigned HTTPS origin. Verify each URL returns its intended content, not a login redirect or SPA fallback:

- `<HOST>/` : dashboard
- `<HOST>/agentlab-agent/index.html` : native Inspector UI
- `<HOST>/agentlab-agent/agent-manifest.json` : JSON manifest
- `<HOST>/agentlab-agent/agentlab.network.json` : JSON network
- `<HOST>/agentlab-agent/runtime/index.js` : JavaScript runtime
- `<HOST>/agentlab-agent/runtime/sandbox-worker.js` : JavaScript worker
- `<HOST>/agentlab-agent/bridge/action-bridge.html` : bridge page
- `<HOST>/reference-demo/index.html` : reference demo

Check browser console, same-origin report bridge, runtime initialization, public artifact checks, and external manifest CORS. Test on a fresh browser session with no Codespaces authentication.

## Important limitations

- A deployed site does not itself establish full Open Agentic Web specification conformance.
- The two-site readiness tester does not yet perform real cross-site invocation.
- Keep `peer_policy` closed until a specific remote peer and consent-aware test are configured.
- Never put Groq/Otari/OpenRouter API keys into Git, Vite environment variables prefixed with `VITE_`, published HTML, or client bundles.
- Do not add an unconditional SPA fallback that hides missing agent runtime files.
