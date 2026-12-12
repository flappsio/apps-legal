<p align="center">
  <img src="https://flappsio.com/assets/images/playstore/icons/crosshair_playstore_512.png" alt="Crossio Logo" width="96" />
</p>

<h1 align="center">Crossio Web, Transparent PNG Crosshair Maker & MCP Server</h1>

<p align="center">
  Official web platform for <strong>Crossio: Custom Crosshair</strong> (<a href="https://flappsio.com/crossio?lang=en">flappsio.com</a>) — featuring a free browser-based transparent PNG crosshair editor, interactive FPS guides, legal pages, and the official remote MCP server.
</p>

<p align="center">
  <a href="https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair"><img src="https://img.shields.io/badge/Google_Play-Crossio-10B981?logo=google-play&logoColor=white" alt="Get Crossio on Google Play" /></a>
  <a href="https://flappsio.com/crossio/editor?lang=en"><img src="https://img.shields.io/badge/Web_Editor-Free_Transparent_PNG-0EA5E9" alt="Free Online Transparent Crosshair PNG Maker" /></a>
  <a href="https://mcptry.com/servers/com.flappsio/crossio"><img src="https://mcptry.com/badge/com.flappsio/crossio" alt="mcptry status" /></a>
</p>

<p align="center">
  <img src="https://flappsio.com/assets/images/crossio-s24-render.webp" alt="Crossio Android App Preview" width="320" />
</p>

## Highlights

- **Free Online Transparent Crosshair PNG Maker ([flappsio.com/crossio/editor](https://flappsio.com/crossio/editor?lang=en)):** Design custom layered FPS crosshairs locally in your browser with no signup, preview over game map scenes, and export transparent background PNGs (`256×256` to `2048×2048`) for OBS, overlays, or mobile games.
- **Direct Android App Import:** Share or scan designs directly into **Crossio: Custom Crosshair** on Android via `flappsio.com/crossio/import`.
- **Official Remote MCP Server (`com.flappsio/crossio`):** Stateless Cloudflare Worker at `https://mcp.flappsio.com/mcp` (plus OpenAPI 3.1 at `https://mcp.flappsio.com/openapi.json`) enabling Claude, ChatGPT, Gemini, and Cursor to design crosshairs from text or screenshots and decode existing Crossio links. See [workers/crossio-mcp/README.md](workers/crossio-mcp/README.md).
- **FPS Guides & Legal Docs:** Crosshair color, size, Android overlay permission guides, changelog, privacy policy, and terms of use in English and Turkish.

## Useful Links

- **Website:** [flappsio.com/crossio](https://flappsio.com/crossio?lang=en)
- **Browser Crosshair Editor (Free Transparent PNG):** [flappsio.com/crossio/editor](https://flappsio.com/crossio/editor?lang=en)
- **Android App (Google Play):** [Crossio: Custom Crosshair](https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair)
- **AI Discovery (`llms.txt`):** [flappsio.com/llms.txt](https://flappsio.com/llms.txt)
- **Remote MCP Endpoint:** `https://mcp.flappsio.com/mcp`

## Development

```bash
npm install
npm run dev
```

### Tests & Type Check

```bash
npm test
npx tsc --noEmit
```
