import assert from "node:assert/strict";
import test from "node:test";
import { handleWorkerRequest } from "../workers/crossio-mcp/src/index.ts";

test("GET /openapi.json exposes valid OpenAPI 3.1 spec", async () => {
  const res = await handleWorkerRequest(new Request("https://mcp.flappsio.com/openapi.json"));
  assert.equal(res.status, 200);
  const spec = await res.json();
  assert.equal(spec.openapi, "3.1.0");
  assert.ok(spec.paths["/api/capabilities"]);
  assert.ok(spec.paths["/api/create-link"]);
  assert.ok(spec.paths["/api/inspect-link"]);
});

test("MCP initialize + tools/list + create_crosshair_link -> inspect_crosshair_link round-trip", async () => {
  const initRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }),
    }),
  );
  assert.equal(initRes.status, 200);
  const initBody = await initRes.json();
  assert.equal(initBody.result.serverInfo.name, "crossio-mcp");

  const listRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
    }),
  );
  const listBody = await listRes.json();
  assert.equal(listBody.result.tools.length, 3);
  for (const tool of listBody.result.tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.destructiveHint, false);
    assert.equal(tool.annotations.idempotentHint, true);
  }

  const capRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 21,
        method: "tools/call",
        params: { name: "get_editor_capabilities", arguments: {} },
      }),
    }),
  );
  const capBody = await capRes.json();
  assert.equal(capBody.result.isError, undefined);
  assert.ok(capBody.result.structuredContent.supportedShapes.length >= 25);
  assert.ok(capBody.result.structuredContent.commonLayerFields.gradient.includes("blue-cyan"));

  const createRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: {
          name: "create_crosshair_link",
          arguments: {
            name: "TenZ Cyan",
            layers: [
              { type: "cross", length: 12, thickness: 2, gap: 4, color: "#00F0FF", outlineWidth: 1, outlineColor: "#000000" },
              { type: "dot", radius: 2, color: "#00F0FF", outlineWidth: 1, outlineColor: "#000000" },
            ],
          },
        },
      }),
    }),
  );
  const createBody = await createRes.json();
  assert.equal(createBody.result.isError, undefined);
  const created = createBody.result.structuredContent;
  assert.equal(created.name, "TenZ Cyan");
  assert.equal(created.layerCount, 2);
  assert.ok(created.appImportUrl.startsWith("https://flappsio.com/crossio/import?v=1&"));
  assert.ok(created.webEditorUrl.startsWith("https://flappsio.com/crossio/editor?v=1&"));

  const inspectRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: {
          name: "inspect_crosshair_link",
          arguments: { url: created.appImportUrl },
        },
      }),
    }),
  );
  const inspectBody = await inspectRes.json();
  assert.equal(inspectBody.result.isError, undefined);
  assert.equal(inspectBody.result.structuredContent.name, "TenZ Cyan");
  assert.equal(inspectBody.result.structuredContent.layerCount, 2);
  assert.equal(inspectBody.result.structuredContent.layers[0].type, "cross");
  assert.equal(inspectBody.result.structuredContent.layers[1].type, "dot");
});

test("Security guards reject oversized bodies (413) and excessive layers (400)", async () => {
  const bigBody = JSON.stringify({ name: "x".repeat(20_000), layers: [{ type: "dot" }] });
  const bigRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/api/create-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: bigBody,
    }),
  );
  assert.equal(bigRes.status, 413);

  const tooManyLayers = Array.from({ length: 30 }, () => ({ type: "dot", radius: 2 }));
  const layerRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/api/create-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ layers: tooManyLayers }),
    }),
  );
  assert.equal(layerRes.status, 400);

  const badShortLinkRes = await handleWorkerRequest(
    new Request("https://mcp.flappsio.com/api/inspect-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://flappsio.com/crossio/editor?s=bad!" }),
    }),
  );
  assert.equal(badShortLinkRes.status, 400);
  const badShortLinkBody = await badShortLinkRes.json();
  assert.ok(badShortLinkBody.error.includes("Invalid Crossio short link code"));
});
