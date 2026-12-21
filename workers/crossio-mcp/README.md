# Crossio Crosshair Designer MCP

[![mcptry](https://mcptry.com/badge/com.flappsio/crossio)](https://mcptry.com/servers/com.flappsio/crossio) [![How AI agents see flappsio.com](https://mareliberum.dev/check/flappsio.com/badge.svg)](https://mareliberum.dev/check/flappsio.com)

<p align="center">
  <img src="https://flappsio.com/assets/images/playstore/icons/crosshair_playstore_512.png" alt="Crossio Logo" width="96" />
</p>

Remote, stateless **Model Context Protocol (MCP)** server and **OpenAPI 3.1** service for **Crossio: Custom Crosshair**. Lets AI assistants (Claude, ChatGPT, Gemini, Cursor, VS Code) design FPS crosshairs from text or screenshots, decode existing Crossio links, and generate clickable links for both the **Crossio Android app** and the **free browser transparent PNG crosshair maker**.

- **Official MCP Registry:** `com.flappsio/crossio`
- **Remote MCP Endpoint (Streamable HTTP):** `https://mcp.flappsio.com/mcp`
- **OpenAPI 3.1 Spec (ChatGPT Actions):** `https://mcp.flappsio.com/openapi.json`
- **Agent Card (A2A):** `https://flappsio.com/.well-known/agent-card.json`
- **Free Online Transparent PNG Crosshair Maker:** [flappsio.com/crossio/editor](https://flappsio.com/crossio/editor?lang=en)
- **Android App (Google Play):** [Crossio: Custom Crosshair](https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair)

## Tools

All tools are stateless, read-only, and idempotent (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`).

| Tool | Purpose |
| --- | --- |
| `get_editor_capabilities` | Lists all 27 supported vector shapes, coordinate bounds (`256x256` centered canvas), gradient presets, effects, and image-to-crosshair guidelines. |
| `create_crosshair_link` | Validates and normalizes `1-25` layers and returns clickable `appImportUrl` (Android) and `webEditorUrl` (browser transparent PNG export). |
| `inspect_crosshair_link` | Decodes an existing `flappsio.com/crossio/import` or `/editor` URL (`?d=` / `?z=`) into editable layers JSON. |

## Quick Connect

### Claude / Cursor / VS Code (Remote MCP)
Add a Streamable HTTP MCP server pointing to:
```text
https://mcp.flappsio.com/mcp
```
Authentication: **None**.

### ChatGPT Actions
Import the OpenAPI 3.1 schema directly from:
```text
https://mcp.flappsio.com/openapi.json
```
Authentication: **None**. Privacy Policy: `https://flappsio.com/crossio/privacy-policy`.

## Local Tests

From the `apps-legal` repository root:
```bash
node --test tests/crossio-mcp-worker.test.mjs
```
