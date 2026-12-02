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
  'cross-spawn@>=7.0.0 <7.1.0': 7.1.2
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
