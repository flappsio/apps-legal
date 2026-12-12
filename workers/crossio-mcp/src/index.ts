import { buildOpenApiSpec, createCrosshairLinks, getEditorCapabilities, inspectCrosshairLink, MAX_AI_LAYERS, MAX_REQUEST_BYTES } from "./crosshairAiCore.ts";

const MCP_PROTOCOL_VERSION = "2025-03-26";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id",
};

const MCP_INSTRUCTIONS = [
  "Crossio Studio: Respond in the user's language (headings, link labels, notes). Create named crosshair designs with 1-25 layers ordered bottom to top (max 60 chars name) on a 256x256 centered canvas (0,0 is center).",
  "Call get_editor_capabilities for shapes, fields, and bounds. For uploaded images, isolate the reticle on a transparent backdrop, estimate symmetry, gaps, stroke width, cap style, and effects, and describe matches as approximate.",
  "Prefer native shapes and the fewest editable layers: use one cross for four identical arms, one ring per concentric circle, one segmentedRing for a visibly broken four-part ring, and native cap/outlineWidth/gradient/hasNeon/hasShadow fields instead of stacking extra layers.",
  "For existing flappsio.com/crossio/import or /editor links, call inspect_crosshair_link first and preserve layer order and properties unless edits are requested.",
  "Always call create_crosshair_link and verify its normalized layers, layerCount, appImportUrl, and webEditorUrl. Never fabricate URLs.",
  "Return the design name, brief description, editable layer count, and labeled Android import + web editor links. When the host supports local image/QR rendering, also show a transparent crosshair PNG preview (with a short note that appearance may vary slightly in the Crossio app) and a scannable white-background QR PNG encoding the exact appImportUrl.",
].join(" ");

const MCP_TOOLS = [
  {
    name: "get_editor_capabilities",
    title: "Get Crossio Editor Capabilities",
    description: "Returns all 27 supported Crossio crosshair shapes, coordinate bounds, color/outline/effect fields, gradient presets, and guidelines for converting a crosshair screenshot into Crossio layers.",
    annotations: {
      title: "Get Crossio Editor Capabilities",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "create_crosshair_link",
    title: "Create Crossio Crosshair Links",
    description: "Validates a list of Crossio crosshair layers and generates clickable Android App Import (flappsio.com/crossio/import) and Web Editor (flappsio.com/crossio/editor) links.",
    annotations: {
      title: "Create Crossio Crosshair Links",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      required: ["layers"],
      properties: {
        name: { type: "string", description: "Optional crosshair name (max 60 chars)." },
        layers: {
          type: "array",
          minItems: 1,
          maxItems: MAX_AI_LAYERS,
          description: "Ordered list of crosshair layers (bottom to top). Call get_editor_capabilities first if unsure of shape fields.",
          items: { type: "object" },
        },
      },
    },
  },
  {
    name: "inspect_crosshair_link",
    title: "Inspect Crossio Crosshair Link",
    description: "Decodes an existing Crossio import or web editor URL (?s=..., ?d=..., or ?z=...) into editable layers JSON so you can inspect or modify it.",
    annotations: {
      title: "Inspect Crossio Crosshair Link",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      required: ["url"],
      properties: {
        url: { type: "string", description: "Crossio import or web editor URL." },
      },
    },
  },
];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
    },
  });
}

async function readBoundedJson(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    throw new PayloadTooLargeError();
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_REQUEST_BYTES) {
    throw new PayloadTooLargeError();
  }
  if (!text.trim()) return {};
  return JSON.parse(text);
}

class PayloadTooLargeError extends Error {
  constructor() {
    super(`Payload exceeds maximum size of ${MAX_REQUEST_BYTES} bytes.`);
  }
}

async function handleMcpRpc(rpc: Record<string, unknown>): Promise<Response> {
  const id = rpc.id ?? null;
  const method = rpc.method;
  const params = (rpc.params && typeof rpc.params === "object" ? rpc.params : {}) as Record<string, unknown>;

  if (method === "notifications/initialized") {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === "ping") {
    return jsonResponse({ jsonrpc: "2.0", id, result: {} });
  }

  if (method === "initialize") {
    return jsonResponse({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: { tools: {} },
        instructions: MCP_INSTRUCTIONS,
        serverInfo: {
          name: "crossio-mcp",
          version: "1.0.1",
        },
      },
    });
  }

  if (method === "tools/list") {
    return jsonResponse({
      jsonrpc: "2.0",
      id,
      result: { tools: MCP_TOOLS },
    });
  }

  if (method === "tools/call") {
    const toolName = params.name;
    const toolArgs = params.arguments;
    try {
      let data: unknown;
      if (toolName === "get_editor_capabilities") {
        data = getEditorCapabilities();
      } else if (toolName === "create_crosshair_link") {
        data = await createCrosshairLinks(toolArgs);
      } else if (toolName === "inspect_crosshair_link") {
        data = await inspectCrosshairLink(toolArgs);
      } else {
        return jsonResponse({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${String(toolName)}` },
        });
      }

      return jsonResponse({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Tool execution failed.";
      return jsonResponse({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: message }],
        },
      });
    }
  }

  return jsonResponse({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Unsupported method: ${String(method)}` },
  });
}

export async function handleWorkerRequest(request: Request): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  try {
    if (request.method === "GET" && (path === "/" || path === "/health")) {
      return jsonResponse({
        ok: true,
        service: "crossio-mcp",
        endpoints: {
          mcp: `${url.origin}/mcp`,
          openapi: `${url.origin}/openapi.json`,
          capabilities: `${url.origin}/api/capabilities`,
        },
      });
    }

    if (request.method === "GET" && path === "/openapi.json") {
      return jsonResponse(buildOpenApiSpec(url.origin));
    }

    if (request.method === "GET" && path === "/api/capabilities") {
      return jsonResponse(getEditorCapabilities());
    }

    if (request.method === "POST" && path === "/api/create-link") {
      const body = await readBoundedJson(request);
      return jsonResponse(await createCrosshairLinks(body));
    }

    if (request.method === "POST" && path === "/api/inspect-link") {
      const body = await readBoundedJson(request);
      return jsonResponse(await inspectCrosshairLink(body));
    }

    if (request.method === "POST" && path === "/mcp") {
      const body = await readBoundedJson(request);
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request." } }, 400);
      }
      return await handleMcpRpc(body as Record<string, unknown>);
    }

    return jsonResponse({ error: "Not found" }, 404);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return jsonResponse({ error: error.message }, 413);
    }
    if (error instanceof SyntaxError) {
      return jsonResponse({ error: "Invalid JSON body." }, 400);
    }
    const message = error instanceof Error ? error.message : "Bad request";
    return jsonResponse({ error: message }, 400);
  }
}

export default {
  fetch: handleWorkerRequest,
};
