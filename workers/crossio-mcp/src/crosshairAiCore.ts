import { ANDROID_CROSSHAIR_SHAPES } from "../../../src/lib/androidCrosshairShapes.ts";
import { buildCrossioAppLink, buildCrossioWebShareLink, CROSSIO_APP_IMPORT_URL, CROSSIO_WEB_EDITOR_URL, parseCrossioImportUrl } from "../../../src/lib/crosshairAppLink.ts";
import { CROSSHAIR_GRADIENT_IDS } from "../../../src/lib/crosshairGradients.ts";
import { CROSSIO_FIREBASE_WEB_CONFIG } from "../../../src/lib/crosshairShareStore.ts";
import { createLayer, isColor, parseProject, PROJECT_SIZE, uid, type CrosshairLayer, type CrosshairProject, type ElementType } from "../../../src/lib/crosshairEditor.ts";

export const MAX_AI_LAYERS = 25;
export const MAX_REQUEST_BYTES = 16 * 1024;
const MCP_REFERER = "https://mcp.flappsio.com/";
const SHARE_CODE_PATTERN = /^[A-Za-z0-9_-]{8,24}$/;

let cachedAnonToken: { token: string; expiresAt: number } | undefined;

async function getAnonymousIdToken(): Promise<string> {
  const now = Date.now();
  if (cachedAnonToken && cachedAnonToken.expiresAt > now + 60_000) {
    return cachedAnonToken.token;
  }
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(CROSSIO_FIREBASE_WEB_CONFIG.apiKey)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: MCP_REFERER,
      },
      body: JSON.stringify({ returnSecureToken: true }),
    },
  );
  if (!res.ok) {
    throw new Error(`Unable to authenticate short-link lookup (${res.status}).`);
  }
  const data = (await res.json()) as { idToken?: string; expiresIn?: string };
  if (!data.idToken) {
    throw new Error("Short-link lookup authentication returned no token.");
  }
  const expiresSec = Math.max(300, Number(data.expiresIn ?? "3600") - 300);
  cachedAnonToken = { token: data.idToken, expiresAt: now + expiresSec * 1000 };
  return data.idToken;
}

async function resolveShortLinkUrl(code: string): Promise<string> {
  if (!SHARE_CODE_PATTERN.test(code)) {
    throw new Error("Invalid Crossio short link code.");
  }
  const token = await getAnonymousIdToken();
  const docUrl = `https://firestore.googleapis.com/v1/projects/${CROSSIO_FIREBASE_WEB_CONFIG.projectId}/databases/(default)/documents/crosshair_share_links/${encodeURIComponent(code)}`;
  const res = await fetch(docUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Referer: MCP_REFERER,
    },
  });
  if (res.status === 404) {
    throw new Error("Crossio short link not found.");
  }
  if (!res.ok) {
    throw new Error(`Unable to resolve Crossio short link (${res.status}).`);
  }
  const doc = (await res.json()) as {
    fields?: {
      encoding?: { stringValue?: string };
      payload?: { stringValue?: string };
    };
  };
  const encoding = doc.fields?.encoding?.stringValue;
  const payload = doc.fields?.payload?.stringValue;
  if ((encoding !== "z" && encoding !== "d") || !payload) {
    throw new Error("Crossio short link payload is invalid or unavailable.");
  }
  return `${CROSSIO_APP_IMPORT_URL}?v=1&${encoding}=${encodeURIComponent(payload)}`;
}

const BASE_SHAPES = [
  { type: "cross", fields: ["length", "thickness", "gap", "cap"], description: "Classic 4-arm FPS crosshair with center gap." },
  { type: "t", fields: ["length", "thickness", "gap", "cap"], description: "3-arm T-crosshair (top arm removed for unobstructed headshots)." },
  { type: "dot", fields: ["radius"], description: "Solid center dot." },
  { type: "ring", fields: ["radius", "thickness"], description: "Hollow circle / ring." },
  { type: "line", fields: ["length", "thickness", "cap"], description: "Single straight line segment (rotate for vertical or angled ticks)." },
  { type: "rectangle", fields: ["width", "height", "thickness"], description: "Hollow rectangle / square box." },
  { type: "brackets", fields: ["width", "height", "thickness", "cornerLength", "cap"], description: "Corner brackets framing the target area." },
  { type: "triangle", fields: ["radius", "thickness"], description: "Hollow equilateral triangle." },
  { type: "diamond", fields: ["size", "thickness"], description: "Hollow diamond / rotated square." },
  { type: "star", fields: ["radius", "points", "innerRadius", "thickness"], description: "Multi-point star outline." },
] as const;

export function getEditorCapabilities() {
  const androidShapes = Object.entries(ANDROID_CROSSHAIR_SHAPES).map(([type, config]) => ({
    type,
    fields: ["size", "thickness", ...("gap" in config ? ["gap"] : [])],
    description: `Crossio preset vector shape (${type}).`,
  }));

  return {
    service: "Crossio AI Crosshair Designer",
    canvas: {
      sizePx: PROJECT_SIZE,
      coordinateSystem: "Centered at (0, 0). x in [-128, 128] (positive right), y in [-128, 128] (positive down).",
      maxLayers: MAX_AI_LAYERS,
    },
    commonLayerFields: {
      type: "Required shape type from supportedShapes.",
      x: "Horizontal offset from center in px (default 0).",
      y: "Vertical offset from center in px (default 0).",
      rotation: "Degrees clockwise (default 0).",
      color: "6-digit hex color like #00FF88 or #00F0FF (default #10b981).",
      gradient: `Optional gradient preset ID: ${CROSSHAIR_GRADIENT_IDS.join(", ")}.`,
      opacity: "0.0 to 1.0 (default 1).",
      cap: "Stroke edge style for supported shapes: butt, round, or square.",
      outlineWidth: "Black/colored outline width in px (0 disables outline, recommended 1-2 for FPS visibility).",
      outlineColor: "6-digit hex outline color (default #000000).",
      hasShadow: "Boolean drop shadow.",
      shadowColor: "6-digit hex shadow color.",
      shadowBlur: "Shadow blur radius in px.",
      hasNeon: "Boolean neon glow.",
      neonColor: "6-digit hex neon glow color.",
      neonBlur: "Neon glow blur radius in px.",
    },
    supportedShapes: [...BASE_SHAPES, ...androidShapes],
    imageToCrosshairTips: [
      "Decompose any uploaded crosshair image into simple stacked layers (typically 1-4 layers: e.g. cross + dot + ring).",
      "Estimate proportions relative to a 256x256 canvas: standard FPS crosshairs usually have length 8-22, thickness 2-4, gap 3-10, dot radius 2-4.",
      "Always include outlineWidth: 1..2 with outlineColor: '#000000' when the screenshot shows a dark border around bright lines.",
      "For asymmetric or custom multi-tick reticles (e.g. AWP/sniper rangefinders), combine multiple rotated line/dot/ring layers.",
    ],
    destinations: {
      appImportBaseUrl: CROSSIO_APP_IMPORT_URL,
      webEditorBaseUrl: CROSSIO_WEB_EDITOR_URL,
    },
  };
}

export interface CreateCrosshairInput {
  name?: string;
  layers: unknown[];
}

export async function createCrosshairLinks(input: unknown) {
  if (!input || typeof input !== "object") {
    throw new Error("Input must be a JSON object with a 'layers' array.");
  }
  const raw = input as Record<string, unknown>;
  if (!Array.isArray(raw.layers) || raw.layers.length === 0) {
    throw new Error("'layers' must be a non-empty array.");
  }
  if (raw.layers.length > MAX_AI_LAYERS) {
    throw new Error(`Too many layers (max ${MAX_AI_LAYERS}).`);
  }

  const validTypes = new Set<string>([
    ...BASE_SHAPES.map((s) => s.type),
    ...Object.keys(ANDROID_CROSSHAIR_SHAPES),
  ]);

  const normalizedLayers = raw.layers.map((layer, index) => {
    if (!layer || typeof layer !== "object" || Array.isArray(layer)) {
      throw new Error(`Layer at index ${index} must be an object.`);
    }
    const obj = layer as Record<string, unknown>;
    const rawType = typeof obj.type === "string" ? obj.type.trim() : "";
    if (!validTypes.has(rawType)) {
      throw new Error(`Unsupported shape type '${rawType}' at layer ${index}. Call get_editor_capabilities for valid types.`);
    }
    const layerType = rawType as ElementType;
    const rawName = typeof obj.name === "string" && obj.name.trim().length > 0 ? obj.name.trim().slice(0, 60) : `${layerType}-${index + 1}`;
    const rawColor = typeof obj.color === "string" && isColor(obj.color.trim()) ? obj.color.trim() : "#10b981";
    const defaults = createLayer(layerType, rawName, rawColor);
    const merged: Record<string, unknown> = { ...defaults };

    for (const [key, value] of Object.entries(obj)) {
      if (key === "id" || value === undefined || value === null) continue;
      if (key === "cap" && value === "flat") {
        merged.cap = "butt";
      } else {
        merged[key] = value;
      }
    }
    merged.id = defaults.id;
    merged.name = rawName;
    merged.visible = true;
    merged.locked = false;
    return merged;
  });

  const projectName = typeof raw.name === "string" && raw.name.trim().length > 0 ? raw.name.trim().slice(0, 60) : "AI Crosshair";
  const project: CrosshairProject = parseProject({
    version: 1,
    id: uid(),
    name: projectName,
    width: PROJECT_SIZE,
    height: PROJECT_SIZE,
    layers: normalizedLayers,
  });

  if (project.layers.length === 0) {
    throw new Error("No valid layers could be parsed. Check shape types via get_editor_capabilities.");
  }

  const [appImportUrl, webEditorUrl] = await Promise.all([
    buildCrossioAppLink(project),
    buildCrossioWebShareLink(project),
  ]);

  return {
    name: project.name,
    layerCount: project.layers.length,
    appImportUrl,
    webEditorUrl,
    layers: project.layers.map(stripInternalFields),
  };
}

export async function inspectCrosshairLink(input: unknown) {
  const url = typeof input === "string" ? input : (input as Record<string, unknown> | null)?.url;
  if (typeof url !== "string" || url.trim().length === 0) {
    throw new Error("Provide a Crossio import or web editor URL in 'url'.");
  }
  const parsedUrl = new URL(url.trim());
  const allowedOrigin = parsedUrl.origin === "https://flappsio.com" || parsedUrl.origin === "https://www.flappsio.com";
  const pathname = parsedUrl.pathname.replace(/\/$/, "");
  if (!allowedOrigin || parsedUrl.username || parsedUrl.password || !["/crossio/import", "/crossio/editor"].includes(pathname)) {
    throw new Error("Invalid Crossio import URL");
  }

  let targetUrl = url.trim();
  const shortCode = parsedUrl.searchParams.get("s");
  if (shortCode && !parsedUrl.searchParams.has("d") && !parsedUrl.searchParams.has("z")) {
    targetUrl = await resolveShortLinkUrl(shortCode);
  }

  const project = await parseCrossioImportUrl(targetUrl, "https://flappsio.com");
  return {
    name: project.name,
    layerCount: project.layers.length,
    layers: project.layers.map(stripInternalFields),
  };
}

function stripInternalFields(layer: CrosshairLayer) {
  const { id: _id, locked: _locked, ...rest } = layer;
  return rest;
}

export function buildOpenApiSpec(serverUrl: string) {
  return {
    openapi: "3.1.0",
    info: {
      title: "Crossio Crosshair Designer API",
      version: "1.0.0",
      description: "Stateless API to inspect Crossio editor capabilities, generate Crossio Android & Web Editor import links from layer definitions (including from crosshair screenshots), and decode existing Crossio links for editing.",
    },
    servers: [{ url: serverUrl }],
    paths: {
      "/api/capabilities": {
        get: {
          operationId: "getEditorCapabilities",
          summary: "List all 27 supported Crossio shapes, layer properties, gradients, and image-to-crosshair guidelines.",
          responses: {
            "200": { description: "Supported editor schema and guidelines." },
          },
        },
      },
      "/api/create-link": {
        post: {
          operationId: "createCrosshairLink",
          summary: "Validate crosshair layers and generate clickable Crossio Android App Import and Web Editor links.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["layers"],
                  properties: {
                    name: { type: "string", description: "Short crosshair name (max 60 chars)." },
                    layers: {
                      type: "array",
                      minItems: 1,
                      maxItems: MAX_AI_LAYERS,
                      items: {
                        type: "object",
                        required: ["type"],
                        properties: {
                          type: { type: "string", description: "Shape type from getEditorCapabilities (e.g. cross, dot, ring, t, line, brackets, triangle, star, diamond, rectangle, scope, chevron, etc.)." },
                          x: { type: "number" },
                          y: { type: "number" },
                          rotation: { type: "number" },
                          color: { type: "string", description: "6-digit hex color like #00FF88." },
                          opacity: { type: "number" },
                          length: { type: "number" },
                          thickness: { type: "number" },
                          gap: { type: "number" },
                          radius: { type: "number" },
                          size: { type: "number" },
                          width: { type: "number" },
                          height: { type: "number" },
                          cornerLength: { type: "number" },
                          points: { type: "number" },
                          innerRadius: { type: "number" },
                          cap: { type: "string", enum: ["butt", "round", "square"] },
                          outlineWidth: { type: "number" },
                          outlineColor: { type: "string" },
                          hasShadow: { type: "boolean" },
                          shadowColor: { type: "string" },
                          shadowBlur: { type: "number" },
                          hasNeon: { type: "boolean" },
                          neonColor: { type: "string" },
                          neonBlur: { type: "number" },
                          gradient: { type: "string" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Generated appImportUrl and webEditorUrl." },
            "400": { description: "Invalid layers payload." },
          },
        },
      },
      "/api/inspect-link": {
        post: {
          operationId: "inspectCrosshairLink",
          summary: "Decode an existing Crossio import or web editor URL into editable layers JSON.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["url"],
                  properties: {
                    url: { type: "string", description: "A flappsio.com/crossio/import or flappsio.com/crossio/editor URL containing ?d= or ?z=." },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Decoded crosshair project name and layers." },
            "400": { description: "Invalid or unsupported URL." },
          },
        },
      },
    },
  };
}
