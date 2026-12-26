# traceroot-pi-extension

[![npm version](https://img.shields.io/npm/v/%40traceroot-ai%2Fpi-extension)](https://www.npmjs.com/package/@traceroot-ai/pi-extension)

[npm package](https://www.npmjs.com/package/@traceroot-ai/pi-extension) · [Pi package page](https://pi.dev/packages/@traceroot-ai/pi-extension)

traceroot extension for [pi](https://github.com/earendil-works/pi/tree/main/packages/coding-agent) that sends per-session traces to [traceroot](https://traceroot.ai).

Each pi session is traced with conversation turns, LLM calls, tool executions, token usage, and session continuity metadata.

---

## Installation

Install [@traceroot-ai/pi-extension](https://www.npmjs.com/package/@traceroot-ai/pi-extension) from npm:

```bash
pi install npm:@traceroot-ai/pi-extension
```

Or, from a clone of this repo:

```bash
pi install .
```

### Pi host dependencies

The extension runs inside your existing Pi installation. Installing the extension leaves Pi's dependencies in place. For example, an npm install of Pi 0.99.2 includes affected versions of `cross-spawn` (7.0.6) and `ws` (8.21.0).

If you manage Pi in a local pnpm project, add these entries to the host project's `pnpm-workspace.yaml`. This configuration was tested with Pi 0.99.2 and pnpm 10.14.0.

```yaml
overrides:
  'cross-spawn@>=7.0.0 <7.1.1': 7.1.2
  'ws@>=8.0.0 <8.23.0': 8.23.1
```

Run `pnpm install` in that project. Use `pnpm why cross-spawn` and `pnpm why ws` to check the installed versions, then start that copy of Pi with `pnpm exec pi`.

---

## Configuration

Tracing is opt-in. Set the following environment variables before starting pi:

| Variable                  | Required | Description                                                                                                |
| ------------------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `TRACEROOT_ENABLED`       | Yes      | Set to `true` to enable tracing.                                                                           |
| `TRACEROOT_API_KEY`       | Yes      | Your traceroot API key. Find it at [app.traceroot.ai](https://app.traceroot.ai) under Settings > API Keys. |
| `TRACEROOT_HOST_URL`      | No       | traceroot base URL. Defaults to the hosted service. Set this only when self-hosting.                       |
| `TRACEROOT_OTLP_ENDPOINT` | No       | Explicit OTLP traces endpoint override. Defaults to `<TRACEROOT_HOST_URL>/api/v1/public/traces`.           |
| `TRACEROOT_PI_ENABLED` | No | Legacy alias for `TRACEROOT_ENABLED`; the SDK-standard name wins when both are set. |
| `TRACEROOT_TOKEN` | No | Legacy alias for `TRACEROOT_API_KEY`; the SDK-standard name wins when both are set. |
| `TRACEROOT_API_URL` | No | Legacy alias for `TRACEROOT_HOST_URL`; the SDK-standard name wins when both are set. |
| `TRACEROOT_LOCAL_MODE` | No | Set to `true` to default the host URL to `http://localhost:8000` for local development. Default off. |
| `TRACEROOT_PROJECT` | No | Project name attached to traces. Default `pi`. |
| `TRACEROOT_SERVICE_NAME` | No | Service name attached to traces. Default `pi-agent`. |
| `TRACEROOT_ENVIRONMENT` | No | Environment name attached to traces. Default `development`. |
| `TRACEROOT_GITHUB_OWNER` | No | GitHub owner recorded with traces, when not detected automatically. |
| `TRACEROOT_GITHUB_REPO_NAME` | No | GitHub repository name recorded with traces, when not detected automatically. |
| `TRACEROOT_GITHUB_COMMIT_HASH` | No | Git commit hash recorded with traces, when not detected automatically. |
| `TRACEROOT_PI_DEBUG` | No | Set to `true` for debug diagnostics. Default off. |
| `TRACEROOT_LOG_FILE` | No | Path of the log file diagnostics are written to. |
| `TRACEROOT_CAPTURE_FULL_PAYLOAD` | No | Set to `true` to capture full payloads. Default off. |
| `TRACEROOT_CAPTURE_CONTENT` | No | Prompt and response text on spans. Set to `false` to keep conversation content on-machine and send metadata only. Default on. |
| `TRACEROOT_CAPTURE_TOOL_IO` | No | Tool input and output on spans. Default on. |
| `TRACEROOT_SHOW_UI` | No | Show the tracing indicator in the pi UI. Default on. |
| `TRACEROOT_STATE_DIR` | No | Directory for extension state. Default `~/.pi/agent/state/traceroot-pi-extension`. |
| `TRACEROOT_ADDITIONAL_METADATA` | No | A JSON object of extra string, number or boolean metadata attached to spans. |
| `PI_PARENT_SPAN_ID` | No | Parent span id, to nest this session under a span from a calling process. |
| `PI_ROOT_SPAN_ID` | No | Root span id, to attach this session to an existing trace. |

Boolean variables accept `true`/`1`/`yes`/`y`/`on` and `false`/`0`/`no`/`n`/`off`.

### Config file

Instead of environment variables, the same settings can be put in
`~/.pi/agent/traceroot.json`, using the camelCase field names (`enabled`,
`token`, `localMode`, `apiUrl`, `otlpEndpoint`, `project`, `serviceName`,
`environment`, `githubOwner`, `githubRepo`, `githubCommit`, `debug`, `logFile`,
`captureFullPayload`, `captureContent`, `captureToolIo`, `showUiIndicator`,
`stateDir`, `parentSpanId`, `rootSpanId`, `additionalMetadata`).

Precedence, lowest to highest: hardcoded defaults, `~/.pi/agent/traceroot.json`,
then environment variables. A project-local `.pi/traceroot.json` is applied
separately, only for a trusted project and only for presentation fields, so an
untrusted repo cannot set the token or endpoint.

Example (add to `~/.zshrc`, `~/.bashrc`, or your shell profile):

```bash
export TRACEROOT_ENABLED=true
export TRACEROOT_API_KEY="tr-..."
# Optional: only needed for self-hosted deployments
# export TRACEROOT_HOST_URL="https://your-traceroot.example.com"
```

Restart pi, or open a new terminal session, after setting the variables.

---

## License

Apache-2.0
