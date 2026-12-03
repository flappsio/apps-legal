import type { CrosshairLayer, CrosshairProject } from "./crosshairEditor.ts";

export const CROSSIO_APP_IMPORT_URL = "https://flappsio.com/crossio/import";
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

  if (layer.gradient) base.gradient = layer.gradient;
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
      base.cap = layer.cap;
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
      base.cap = layer.cap;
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

export async function buildCrossioAppLink(project: CrosshairProject): Promise<string> {
  const payload = buildMobileImportPayload(project);
  const rawBytes = new TextEncoder().encode(JSON.stringify(payload));
  const compressed = await gzipBytes(rawBytes);

  const useCompressed = compressed !== null && compressed.byteLength < rawBytes.byteLength;
  const encoded = toBase64Url(useCompressed ? compressed : rawBytes);
  if (encoded.length > MAX_APP_LINK_ENCODED_CHARS) {
    throw new Error("Crosshair project is too large for an App Link");
  }

  const param = useCompressed ? "z" : "d";
  return `${CROSSIO_APP_IMPORT_URL}?v=1&${param}=${encoded}`;
}
