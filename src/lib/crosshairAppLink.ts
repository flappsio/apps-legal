import { getEdgeStyle, MAX_FILE_BYTES, parseProject, supportsEdgeStyle, type CrosshairLayer, type CrosshairProject } from "./crosshairEditor.ts";

export const CROSSIO_APP_IMPORT_URL = "https://flappsio.com/crossio/import";
export const CROSSIO_WEB_EDITOR_URL = "https://flappsio.com/crossio/editor";
export const MAX_APP_LINK_ENCODED_CHARS = 16 * 1024;

type CompactLayer = Record<string, unknown>;

function compactLayer(layer: CrosshairLayer): CompactLayer {
  const base: CompactLayer = {
    type: layer.type,
    x: layer.x,
    y: layer.y,
    rotation: layer.rotation,
    color: layer.color,
    opacity: layer.opacity,
  };

  if (supportsEdgeStyle(layer.type)) {
    const cap = getEdgeStyle(layer);
    base.cap = cap === "butt" ? "flat" : cap;
  }
  if (layer.gradient) base.gradient = layer.gradient;
  if (layer.outlineWidth > 0) {
    base.outlineWidth = layer.outlineWidth;
    base.outlineColor = layer.outlineColor;
  }
  if (layer.hasShadow) {
    base.hasShadow = true;
    base.shadowColor = layer.shadowColor;
    base.shadowBlur = layer.shadowBlur;
  }
  if (layer.hasNeon) {
    base.hasNeon = true;
    base.neonColor = layer.neonColor;
    base.neonBlur = layer.neonBlur;
  }

  switch (layer.type) {
    case "line":
      base.length = layer.length;
      base.thickness = layer.thickness;
      break;
    case "dot":
      base.radius = layer.radius;
      break;
    case "ring":
    case "triangle":
      base.radius = layer.radius;
      base.thickness = layer.thickness;
      break;
    case "star":
      base.radius = layer.radius;
      base.points = layer.points;
      base.innerRadius = layer.innerRadius;
      base.thickness = layer.thickness;
      break;
    case "rectangle":
      base.width = layer.width;
      base.height = layer.height;
      base.thickness = layer.thickness;
      break;
    case "brackets":
      base.width = layer.width;
      base.height = layer.height;
      base.thickness = layer.thickness;
      base.cornerLength = layer.cornerLength;
      break;
    case "diamond":
      base.size = layer.size;
      base.thickness = layer.thickness;
      break;
    case "cross":
    case "t":
      base.length = layer.length;
      base.thickness = layer.thickness;
      base.gap = layer.gap;
      break;
    default:
      base.size = layer.size;
      base.thickness = layer.thickness;
      base.gap = layer.gap;
      break;
  }

  return base;
}

export function buildMobileImportPayload(project: CrosshairProject) {
  const visibleLayers = project.layers.filter((layer) => layer.visible);
  if (visibleLayers.length === 0) {
    throw new Error("No visible layers to export");
  }
  return {
    version: 1 as const,
    name: project.name,
    layers: visibleLayers.map(compactLayer),
  };
}

export function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function fromBase64Url(encoded: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) {
    throw new Error("Invalid base64url payload");
  }
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (encoded.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function gzipBytes(input: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const stream = new Blob([input as Uint8Array<ArrayBuffer>])
      .stream()
      .pipeThrough(new CompressionStream("gzip"));
    const buffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

async function gunzipBytes(input: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("DecompressionStream unavailable");
  }
  const stream = new Blob([input as Uint8Array<ArrayBuffer>])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_FILE_BYTES) {
      await reader.cancel();
      throw new Error("Decompressed crosshair payload is too large");
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

async function encodeCrosshairQuery(project: CrosshairProject): Promise<string> {
  const payload = buildMobileImportPayload(project);
  const rawBytes = new TextEncoder().encode(JSON.stringify(payload));
  const compressed = await gzipBytes(rawBytes);

  const useCompressed = compressed !== null && compressed.byteLength < rawBytes.byteLength;
  const encoded = toBase64Url(useCompressed ? compressed : rawBytes);
  if (encoded.length > MAX_APP_LINK_ENCODED_CHARS) {
    throw new Error("Crosshair project is too large for an App Link");
  }

  const param = useCompressed ? "z" : "d";
  return `v=1&${param}=${encoded}`;
}

export async function buildCrossioAppLink(project: CrosshairProject): Promise<string> {
  const query = await encodeCrosshairQuery(project);
  return `${CROSSIO_APP_IMPORT_URL}?${query}`;
}

export async function buildCrossioWebShareLink(
  project: CrosshairProject,
  baseUrl = CROSSIO_WEB_EDITOR_URL,
): Promise<string> {
  const query = await encodeCrosshairQuery(project);
  return `${baseUrl}?${query}`;
}

let lastShortLink: { payload: string; code: Promise<string> } | undefined;

async function shortenCrossioShareLink(longLink: string): Promise<string> {
  const url = new URL(longLink);
  const encoding = url.searchParams.has("z") ? "z" : "d";
  const payload = url.searchParams.get(encoding);
  if (!payload) return longLink;

  const key = `${encoding}:${payload}`;
  try {
    const store = await import("./crosshairShareStore.ts");
    const cached = lastShortLink;
    let code: Promise<string>;
    if (cached?.payload === key) {
      if (!(await store.isShortLinkSharingEnabled())) return longLink;
      code = cached.code;
    } else {
      code = store.saveSharePayload(encoding, payload);
      lastShortLink = { payload: key, code };
      void code.catch(() => {
        if (lastShortLink?.code === code) lastShortLink = undefined;
      });
    }
    url.search = new URLSearchParams({ s: await code }).toString();
    return url.toString();
  } catch {
    return longLink;
  }
}

export async function copyCrossioShareLink(longLink: string | Promise<string>): Promise<string> {
  const clipboard = navigator.clipboard;
  if (!clipboard) {
    // A caller may already be encoding the project.
    await longLink;
    throw new Error("Clipboard unavailable");
  }
  const shortLink = Promise.resolve(longLink).then(shortenCrossioShareLink);
  if (typeof ClipboardItem !== "undefined" && clipboard.write) {
    // Start the clipboard write while the click still grants user activation.
    await clipboard.write([new ClipboardItem({
      "text/plain": shortLink.then(url => new Blob([url], { type: "text/plain" })),
    })]);
  } else {
    await clipboard.writeText(await shortLink);
  }
  return shortLink;
}

export async function parseCrossioImportUrl(link: string, origin: string): Promise<CrosshairProject> {
  const url = new URL(link.trim());
  const pathname = url.pathname.replace(/\/$/, "");
  const allowedOrigin = url.origin === origin || url.origin === "https://flappsio.com" || url.origin === "https://www.flappsio.com";
  if (!allowedOrigin || url.username || url.password || !["/crossio/import", "/crossio/editor"].includes(pathname)) {
    throw new Error("Invalid Crossio import URL");
  }

  const params = url.searchParams;
  const fragment = new URLSearchParams(url.hash.slice(1));
  for (const key of ["z", "d"]) {
    const value = fragment.get(key);
    if (value) params.set(key, value);
  }
  const project = await parseCrossioShareLink(params.toString());
  if (!project?.layers.length) throw new Error("No crosshair in the import URL");
  return project;
}

export async function parseCrossioShareLink(
  search: string,
  resolveShortCode = async (code: string) => (await import("./crosshairShareStore.ts")).loadSharePayload(code),
): Promise<CrosshairProject | null> {
  let params = new URLSearchParams(search);
  const shortCode = params.get("s");
  if (shortCode !== null && !params.has("z") && !params.has("d")) {
    if (!/^[A-Za-z0-9_-]{12}$/.test(shortCode)) throw new Error("Invalid crosshair share code");
    params = await resolveShortCode(shortCode);
  }
  const z = params.get("z");
  const d = params.get("d");
  const encoded = z ?? d;
  if (!encoded) return null;
  if (encoded.length > MAX_APP_LINK_ENCODED_CHARS) {
    throw new Error("Shared crosshair link is too large");
  }
  const bytes = fromBase64Url(encoded);
  const raw = z ? await gunzipBytes(bytes) : bytes;
  if (raw.byteLength > MAX_FILE_BYTES) {
    throw new Error("Shared crosshair payload exceeds size limit");
  }
  const parsed = JSON.parse(new TextDecoder().decode(raw));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid shared crosshair payload");
  }
  const obj = parsed as Record<string, unknown>;
  const rawLayers = Array.isArray(obj.layers) ? obj.layers : [];
  const hydratedLayers = rawLayers.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return item;
    const layer = item as Record<string, unknown>;
    return {
      id: typeof layer.id === "string" ? layer.id : `shared-${index + 1}`,
      name: typeof layer.name === "string" ? layer.name : String(layer.type ?? `Layer ${index + 1}`),
      visible: typeof layer.visible === "boolean" ? layer.visible : true,
      locked: typeof layer.locked === "boolean" ? layer.locked : false,
      outlineColor: "#000000",
      outlineWidth: 0,
      hasShadow: false,
      shadowColor: "#000000",
      shadowBlur: 4,
      hasNeon: false,
      neonColor: "#00e5ff",
      neonBlur: 8,
      ...layer,
      ...(layer.cap === "flat" ? { cap: "butt" } : {}),
    };
  });
  return parseProject({
    id: `shared-${Date.now()}`,
    width: 256,
    height: 256,
    updatedAt: new Date().toISOString(),
    ...obj,
    name: typeof obj.name === "string" && obj.name.trim() ? obj.name.slice(0, 80) : "Shared crosshair",
    layers: hydratedLayers,
  });
}
