import { CROSSHAIR_GRADIENTS, isCrosshairGradientId, type CrosshairGradientId } from "./crosshairGradients.ts";
import { ANDROID_CROSSHAIR_SHAPES, androidCrosshairPath, isAndroidCrosshairShape, type AndroidCrosshairShape } from "./androidCrosshairShapes.ts";

export const PROJECT_SIZE = 256;
export const MAX_LAYERS = 100;
export const MAX_FILE_BYTES = 1024 * 1024;
export const STORAGE_KEY = "crossio.editor.v1";

export type StrokeCap = "butt" | "round" | "square";

interface LayerBase {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  rotation: number;
  color: string;
  gradient?: CrosshairGradientId;
  opacity: number;
  outlineColor: string;
  outlineWidth: number;
  hasShadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  hasNeon: boolean;
  neonColor: string;
  neonBlur: number;
  gap: number;
  cap?: StrokeCap;
  groupId?: string;
}
export type CrosshairLayer = LayerBase & (
  | { type: "line"; length: number; thickness: number; cap: StrokeCap }
  | { type: "dot"; radius: number }
  | { type: "ring"; radius: number; thickness: number }
  | { type: "rectangle"; width: number; height: number; thickness: number }
  | { type: "triangle"; radius: number; thickness: number }
  | { type: "star"; radius: number; points: number; innerRadius: number; thickness: number }
  | { type: "brackets"; width: number; height: number; thickness: number; cornerLength: number }
  | { type: "diamond"; size: number; thickness: number }
  | { type: "cross"; length: number; thickness: number; gap: number; cap: StrokeCap }
  | { type: AndroidCrosshairShape; size: number; thickness: number }
  | { type: "t"; length: number; thickness: number; gap: number; cap: StrokeCap }
);
export type ElementType = CrosshairLayer["type"];
const EDGE_STYLE_TYPES: ReadonlySet<ElementType> = new Set([
  "line", "cross", "t", "brackets", "arc", "arrow", "plus", "minus", "hash",
  "spiral", "wave", "crosshair", "scope", "chevron", "segmentedRing", "milDot", "inwardChevrons",
]);

export function supportsEdgeStyle(type: ElementType) {
  return EDGE_STYLE_TYPES.has(type);
}

export function getEdgeStyle(layer: CrosshairLayer): StrokeCap {
  return layer.cap ?? (layer.type === "brackets" ? "butt" : "round");
}

export function bracketCornerLength(size: number, gap: number) {
  return clamp(size / 2 * (0.4 + gap / 175), 1, 128);
}

export interface CrosshairProject {
  version: 1;
  id: string;
  name: string;
  width: 256;
  height: 256;
  layers: CrosshairLayer[]; // bottom to top; the UI displays this in reverse
}
export interface EditorStorage { version: 1; draft: CrosshairProject; saved: CrosshairProject[] }

export const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const isColor = (value: string) => /^#[\da-f]{6}$/i.test(value);

export function createLayer(type: CrosshairLayer["type"], name: string, color = "#10b981"): CrosshairLayer {
  const base: LayerBase = { 
    id: uid(), name, visible: true, locked: false, x: 0, y: 0, rotation: 0, 
    color, opacity: 1, outlineColor: "#000000", outlineWidth: 1,
    hasShadow: false, shadowColor: "#000000", shadowBlur: 4,
    hasNeon: false, neonColor: color, neonBlur: 8,
    gap: 10
  };
  switch (type) {
    case "line": return { ...base, type, x: 0, length: 16, thickness: 2, cap: "butt" };
    case "dot": return { ...base, type, radius: 3 };
    case "ring": return { ...base, type, radius: 20, thickness: 2 };
    case "rectangle": return { ...base, type, width: 32, height: 32, thickness: 2 };
    case "triangle": return { ...base, type, radius: 16, thickness: 2 };
    case "star": return { ...base, type, radius: 20, points: 5, innerRadius: 8, thickness: 2 };
    case "brackets": return { ...base, type, width: 40, height: 40, thickness: 2, cornerLength: 10 };
    case "diamond": return { ...base, type, size: 20, thickness: 2 };
    case "cross": return { ...base, type, length: 14, thickness: 2, gap: 6, cap: "butt" };
    case "t": return { ...base, type, length: 14, thickness: 2, gap: 6, cap: "butt" };
    default: {
      const config = ANDROID_CROSSHAIR_SHAPES[type];
      return { ...base, type, size: 20, thickness: 2, gap: "gap" in config ? config.gap : 10 };
    }
  }
}

export interface SnapGuide {
  axis: "x" | "y";
  position: number;
  from: number;
  to: number;
  kind: "center" | "layer";
}

function layerVisualBox(layer: CrosshairLayer, dx = 0, dy = 0) {
  const pad = layer.outlineWidth + ("thickness" in layer ? layer.thickness / 2 : 0);
  let width = 0;
  let height = 0;
  switch (layer.type) {
    case "line":
      width = layer.length;
      height = layer.thickness;
      break;
    case "rectangle":
    case "brackets":
      width = layer.width;
      height = layer.height;
      break;
    case "dot":
    case "ring":
    case "triangle":
      width = layer.radius * 2;
      height = layer.radius * 2;
      break;
    case "star":
      width = height = Math.max(layer.radius, layer.innerRadius) * 2;
      break;
    case "diamond":
      width = layer.size * 2;
      height = layer.size * 2;
      break;
    case "cross":
    case "t": {
      const span = (layer.gap + layer.length) * 2;
      width = span;
      height = span;
      break;
    }
    default:
      width = height = 2 * (layer.type === "crosshair" || layer.type === "milDot" ? Math.max(layer.size, layer.gap) : layer.size);
  }
  const hw = width / 2 + pad;
  const hh = height / 2 + pad;
  const angle = (layer.rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const halfW = hw * cos + hh * sin;
  const halfH = hw * sin + hh * cos;
  const cx = layer.x + dx;
  const cy = layer.y + dy;
  return { minX: cx - halfW, midX: cx, maxX: cx + halfW, minY: cy - halfH, midY: cy, maxY: cy + halfH };
}

function groupVisualBox(layers: readonly CrosshairLayer[], dx = 0, dy = 0) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const layer of layers) {
    const b = layerVisualBox(layer, dx, dy);
    if (b.minX < minX) minX = b.minX;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxY > maxY) maxY = b.maxY;
  }
  return { minX, midX: (minX + maxX) / 2, maxX, minY, midY: (minY + maxY) / 2, maxY };
}

export function snapLayerDrag(
  movingLayers: readonly CrosshairLayer[],
  otherLayers: readonly CrosshairLayer[],
  dx: number,
  dy: number,
  snap: boolean,
  threshold = 4,
): { moves: { id: string; x: number; y: number }[]; guides: SnapGuide[] } {
  if (movingLayers.length === 0) return { moves: [], guides: [] };
  if (!snap) return { moves: moveLayerPositions(movingLayers, dx, dy, false), guides: [] };

  const half = PROJECT_SIZE / 2;
  const xs = movingLayers.map(l => l.x);
  const ys = movingLayers.map(l => l.y);
  const minDx = -half - Math.min(...xs);
  const maxDx = half - Math.max(...xs);
  const minDy = -half - Math.min(...ys);
  const maxDy = half - Math.max(...ys);

  const rawDx = clamp(dx, minDx, maxDx);
  const rawDy = clamp(dy, minDy, maxDy);
  const movingBox = groupVisualBox(movingLayers, rawDx, rawDy);
  const otherBoxes = otherLayers.filter(l => l.visible).map(l => layerVisualBox(l));

  type Target = { value: number; kind: "center" | "layer"; priority: number; otherMin?: number; otherMax?: number };
  const xTargets: Target[] = [
    { value: 0, kind: "center", priority: 0 },
    { value: -half, kind: "center", priority: 1 },
    { value: half, kind: "center", priority: 1 },
  ];
  const yTargets: Target[] = [
    { value: 0, kind: "center", priority: 0 },
    { value: -half, kind: "center", priority: 1 },
    { value: half, kind: "center", priority: 1 },
  ];
  for (const box of otherBoxes) {
    xTargets.push(
      { value: box.midX, kind: "layer", priority: 1, otherMin: box.minY, otherMax: box.maxY },
      { value: box.minX, kind: "layer", priority: 2, otherMin: box.minY, otherMax: box.maxY },
      { value: box.maxX, kind: "layer", priority: 2, otherMin: box.minY, otherMax: box.maxY },
    );
    yTargets.push(
      { value: box.midY, kind: "layer", priority: 1, otherMin: box.minX, otherMax: box.maxX },
      { value: box.minY, kind: "layer", priority: 2, otherMin: box.minX, otherMax: box.maxX },
      { value: box.maxY, kind: "layer", priority: 2, otherMin: box.minX, otherMax: box.maxX },
    );
  }

  const findBest = (anchors: number[], targets: Target[], raw: number, minAllowed: number, maxAllowed: number) => {
    let best: { diff: number; dist: number; target: Target } | null = null;
    for (const anchor of anchors) {
      for (const target of targets) {
        const diff = target.value - anchor;
        const dist = Math.abs(diff);
        if (dist > threshold) continue;
        const candidate = raw + diff;
        if (candidate < minAllowed - 1e-6 || candidate > maxAllowed + 1e-6) continue;
        if (!best || dist < best.dist - 1e-6 || (Math.abs(dist - best.dist) <= 1e-6 && target.priority < best.target.priority)) {
          best = { diff, dist, target };
        }
      }
    }
    return best;
  };

  const bestX = findBest([movingBox.midX, movingBox.minX, movingBox.maxX], xTargets, rawDx, minDx, maxDx);
  const bestY = findBest([movingBox.midY, movingBox.minY, movingBox.maxY], yTargets, rawDy, minDy, maxDy);

  const normalize = (v: number) => {
    const rounded = Math.round(v * 100) / 100;
    return Object.is(rounded, -0) ? 0 : rounded;
  };
  const finalDx = bestX ? clamp(normalize(rawDx + bestX.diff), minDx, maxDx) : clamp(Math.round(rawDx), minDx, maxDx);
  const finalDy = bestY ? clamp(normalize(rawDy + bestY.diff), minDy, maxDy) : clamp(Math.round(rawDy), minDy, maxDy);
  const finalBox = groupVisualBox(movingLayers, finalDx, finalDy);

  const guides: SnapGuide[] = [];
  if (bestX) {
    guides.push({
      axis: "x",
      position: bestX.target.value,
      from: bestX.target.kind === "center" ? -half : Math.min(finalBox.minY, bestX.target.otherMin ?? finalBox.minY),
      to: bestX.target.kind === "center" ? half : Math.max(finalBox.maxY, bestX.target.otherMax ?? finalBox.maxY),
      kind: bestX.target.kind,
    });
  }
  if (bestY) {
    guides.push({
      axis: "y",
      position: bestY.target.value,
      from: bestY.target.kind === "center" ? -half : Math.min(finalBox.minX, bestY.target.otherMin ?? finalBox.minX),
      to: bestY.target.kind === "center" ? half : Math.max(finalBox.maxX, bestY.target.otherMax ?? finalBox.maxX),
      kind: bestY.target.kind,
    });
  }

  return {
    moves: movingLayers.map(layer => ({
      id: layer.id,
      x: normalize(layer.x + finalDx),
      y: normalize(layer.y + finalDy),
    })),
    guides,
  };
}

export function moveLayerPositions(
  layers: readonly Pick<CrosshairLayer, "id" | "x" | "y">[],
  dx: number,
  dy: number,
  snap: boolean,
) {
  if (layers.length === 0) return [];
  const half = PROJECT_SIZE / 2;
  const precision = snap ? 1 : 100;
  const round = (value: number) => Math.round(value * precision) / precision;
  const limit = (delta: number, axis: "x" | "y") => {
    const positions = layers.map((layer) => layer[axis]);
    return clamp(round(delta), -half - Math.min(...positions), half - Math.max(...positions));
  };
  const x = limit(dx, "x");
  const y = limit(dy, "y");

  return layers.map((layer) => ({ id: layer.id, x: layer.x + x, y: layer.y + y }));
}

export function symmetryCopies(layer: CrosshairLayer, count: 2 | 4): CrosshairLayer[] {
  if (layer.locked || layer.type !== "line") return [];
  return Array.from({ length: count - 1 }, (_, index) => {
    const angle = ((index + 1) * 360) / count;
    const radians = angle * Math.PI / 180;
    return { ...layer, id: uid(), name: `${layer.name} ${index + 2}`, x: Math.round((layer.x * Math.cos(radians) - layer.y * Math.sin(radians)) * 100) / 100,
      y: Math.round((layer.x * Math.sin(radians) + layer.y * Math.cos(radians)) * 100) / 100, rotation: (layer.rotation + angle) % 360 };
  });
}

export function createElements(type: ElementType, name: string, color?: string): CrosshairLayer[] {
  return [createLayer(type, name, color)];
}

export function createProject(name = "Crosshair", layers = createElements("cross", "Cross")): CrosshairProject {
  return { version: 1, id: uid(), name, width: 256, height: 256, layers };
}

export function updateLayers(
  project: CrosshairProject,
  ids: readonly string[],
  patch: Partial<CrosshairLayer> | ((layer: CrosshairLayer) => Partial<CrosshairLayer>),
): CrosshairProject {
  const selected = new Set(ids);
  return {
    ...project,
    layers: project.layers.map(layer => selected.has(layer.id) && !layer.locked
      ? { ...layer, ...(typeof patch === "function" ? patch(layer) : patch), id: layer.id, type: layer.type } as CrosshairLayer
      : layer),
  };
}

export function updateLayer(project: CrosshairProject, id: string, patch: Partial<CrosshairLayer>): CrosshairProject {
  return updateLayers(project, [id], patch);
}
export function arrangeLayers(project: CrosshairProject, ids: readonly string[], action: -1 | 1 | "front" | "back"): CrosshairProject {
  const selected = new Set(ids);
  const isMoving = (layer: CrosshairLayer) => selected.has(layer.id) && !layer.locked;
  if (action === "front" || action === "back") {
    const moving = project.layers.filter(isMoving);
    if (!moving.length) return project;
    const others = project.layers.filter(layer => !isMoving(layer));
    return { ...project, layers: action === "front" ? [...others, ...moving] : [...moving, ...others] };
  }

  // Walk in the direction opposite to the swaps so each selected layer moves only one step.
  const layers = [...project.layers];
  let changed = false;
  for (let index = action === 1 ? layers.length - 2 : 1; index >= 0 && index < layers.length; index -= action) {
    const next = index + action;
    if (!isMoving(layers[index]) || isMoving(layers[next])) continue;
    [layers[index], layers[next]] = [layers[next], layers[index]];
    changed = true;
  }
  return changed ? { ...project, layers } : project;
}
export function reorderLayer(project: CrosshairProject, id: string, direction: -1 | 1): CrosshairProject {
  return arrangeLayers(project, [id], direction);
}
export function moveLayerTo(project: CrosshairProject, id: string, target: "front" | "back"): CrosshairProject {
  return arrangeLayers(project, [id], target);
}
export function duplicateLayer(project: CrosshairProject, id: string): CrosshairProject {
  const index = project.layers.findIndex(layer => layer.id === id);
  if (index < 0 || project.layers[index].locked || project.layers.length >= MAX_LAYERS) return project;
  const layers = [...project.layers];
  layers.splice(index + 1, 0, { ...layers[index], id: uid(), name: `${layers[index].name} +` });
  return { ...project, layers };
}

export function groupLayers(project: CrosshairProject, ids: string[]): CrosshairProject {
  if (ids.length < 2) return project;
  const newGroupId = uid();
  const layers = project.layers.map(layer => ids.includes(layer.id) ? { ...layer, groupId: newGroupId } : layer);
  return { ...project, layers };
}

export function ungroupLayers(project: CrosshairProject, ids: string[]): CrosshairProject {
  const targetGroupIds = new Set(
    project.layers.filter(l => ids.includes(l.id) && l.groupId).map(l => l.groupId!)
  );
  if (targetGroupIds.size === 0) return project;
  const layers = project.layers.map(layer => layer.groupId && targetGroupIds.has(layer.groupId) ? { ...layer, groupId: undefined } : layer);
  return { ...project, layers };
}

/** Strict, reconstructing parser: imported objects never become SVG markup directly. */
export function parseProject(input: unknown): CrosshairProject {
  const record = (value: unknown): Record<string, unknown> => {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid project");
    return value as Record<string, unknown>;
  };
  const str = (value: unknown, max = 80): string => {
    if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error("Invalid text");
    return value;
  };
  const num = (value: unknown, min: number, max: number): number => {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) throw new Error("Invalid number");
    return value;
  };
  const bool = (value: unknown): boolean => {
    if (typeof value !== "boolean") throw new Error("Invalid flag");
    return value;
  };
  const color = (value: unknown) => { const result = str(value, 7); if (!isColor(result)) throw new Error("Invalid color"); return result; };
  const project = record(input);
  if (project.version !== 1 || project.width !== 256 || project.height !== 256 || !Array.isArray(project.layers) || project.layers.length > MAX_LAYERS) throw new Error("Invalid project version or size");
  const ids = new Set<string>();
  const layers = project.layers.map((value): CrosshairLayer => {
    const layer = record(value);
    const id = str(layer.id, 100);
    if (ids.has(id)) throw new Error("Duplicate layer");
    ids.add(id);
    const gradient = layer.gradient;
    if (gradient !== undefined && !isCrosshairGradientId(gradient)) throw new Error("Invalid gradient preset");
    const cap = layer.cap;
    if (cap !== undefined && cap !== "butt" && cap !== "round" && cap !== "square") throw new Error("Invalid cap");
    const base: LayerBase = { 
      id, name: str(layer.name), visible: bool(layer.visible), locked: bool(layer.locked), 
      x: num(layer.x, -128, 128), y: num(layer.y, -128, 128), rotation: num(layer.rotation, -360, 360), 
      color: color(layer.color), ...(gradient === undefined ? {} : { gradient }), opacity: num(layer.opacity, 0, 1),
      outlineColor: color(layer.outlineColor), outlineWidth: num(layer.outlineWidth, 0, 16),
      hasShadow: typeof layer.hasShadow === 'boolean' ? layer.hasShadow : false,
      shadowColor: typeof layer.shadowColor === 'string' && isColor(layer.shadowColor) ? layer.shadowColor : "#000000",
      shadowBlur: typeof layer.shadowBlur === 'number' ? num(layer.shadowBlur, 0, 64) : 4,
      hasNeon: typeof layer.hasNeon === 'boolean' ? layer.hasNeon : false,
      neonColor: typeof layer.neonColor === 'string' && isColor(layer.neonColor) ? layer.neonColor : (typeof layer.color === 'string' && isColor(layer.color) ? layer.color : "#10b981"),
      neonBlur: typeof layer.neonBlur === 'number' ? num(layer.neonBlur, 0, 64) : 8,
      gap: typeof layer.gap === 'number' ? num(layer.gap, 0, 128) : 10,
      ...(cap === undefined ? {} : { cap }),
      groupId: typeof layer.groupId === 'string' ? str(layer.groupId, 100) : undefined,
    };
    switch (layer.type) {
      case "line": {
        if (cap === undefined) throw new Error("Invalid cap");
        return { ...base, type: layer.type, length: num(layer.length, 1, 256), thickness: num(layer.thickness, 0.5, 64), cap };
      }
      case "dot": return { ...base, type: layer.type, radius: num(layer.radius, 0.5, 128) };
      case "ring": return { ...base, type: layer.type, radius: num(layer.radius, 0.5, 128), thickness: num(layer.thickness, 0.5, 64) };
      case "rectangle": return { ...base, type: layer.type, width: num(layer.width, 1, 256), height: num(layer.height, 1, 256), thickness: num(layer.thickness, 0.5, 64) };
      case "triangle": return { ...base, type: layer.type, radius: num(layer.radius, 1, 128), thickness: num(layer.thickness, 0.5, 64) };
      case "star": return { ...base, type: layer.type, radius: num(layer.radius, 1, 128), points: num(layer.points, 3, 12), innerRadius: num(layer.innerRadius, 1, 128), thickness: num(layer.thickness, 0.5, 64) };
      case "brackets": return { ...base, type: layer.type, width: num(layer.width, 1, 256), height: num(layer.height, 1, 256), thickness: num(layer.thickness, 0.5, 64), cornerLength: num(layer.cornerLength, 1, 128) };
      case "diamond": return { ...base, type: layer.type, size: num(layer.size, 1, 128), thickness: num(layer.thickness, 0.5, 64) };
      case "cross": {
        if (cap === undefined) throw new Error("Invalid cap");
        return { ...base, type: layer.type, length: num(layer.length, 1, 256), thickness: num(layer.thickness, 0.5, 64), gap: num(layer.gap, 0, 128), cap };
      }
      case "t": {
        if (cap === undefined) throw new Error("Invalid cap");
        return { ...base, type: layer.type, length: num(layer.length, 1, 256), thickness: num(layer.thickness, 0.5, 64), gap: num(layer.gap, 0, 128), cap };
      }
      default:
        if (!isAndroidCrosshairShape(layer.type)) throw new Error("Invalid layer type");
        return { ...base, type: layer.type, size: num(layer.size, 1, 128), thickness: num(layer.thickness, 0.5, 64) };
    }
  });
  return { version: 1, id: str(project.id, 100), name: str(project.name), width: 256, height: 256, layers };
}

export function parseStorage(raw: string): EditorStorage {
  const value = JSON.parse(raw);
  if (value.version !== 1 || !Array.isArray(value.saved)) throw new Error("Invalid storage");
  return { version: 1, draft: parseProject(value.draft), saved: value.saved.map(parseProject) };
}

export function layerBounds(layer: CrosshairLayer) {
  const padding = layer.outlineWidth + ("thickness" in layer ? layer.thickness / 2 : 0) + 4;
  let width = 0;
  let height = 0;

  switch (layer.type) {
    case "line":
      width = layer.length;
      height = Math.max(layer.thickness, 8);
      break;
    case "rectangle":
    case "brackets":
      width = layer.width;
      height = layer.height;
      break;
    case "dot":
    case "ring":
    case "triangle":
      width = layer.radius * 2;
      height = layer.radius * 2;
      break;
    case "star":
      width = height = Math.max(layer.radius, layer.innerRadius) * 2;
      break;
    case "diamond":
      width = layer.size * 2;
      height = layer.size * 2;
      break;
    case "cross":
    case "t": {
      const span = (layer.gap + layer.length) * 2;
      width = span;
      height = span;
      break;
    }
    default:
      width = height = 2 * (layer.type === "crosshair" || layer.type === "milDot" ? Math.max(layer.size, layer.gap) : layer.size);
  }

  return { 
    x: -width / 2 - padding, 
    y: -height / 2 - padding, 
    width: Math.max(16, width + padding * 2), 
    height: Math.max(16, height + padding * 2) 
  };
}

export function layerSvg(layer: CrosshairLayer, scope = "art"): string {
  const shape = (color: string, extra = 0) => {
    if (layer.type === "dot") return `<circle r="${layer.radius + extra}" fill="${color}"/>`;
    
    const cap = getEdgeStyle(layer);
    const join = cap === "square" ? "miter" : "round";
    const stroke = `fill="none" stroke="${color}" stroke-width="${layer.thickness + extra * 2}" stroke-linejoin="${join}" stroke-linecap="${cap}"`;
    
    if (layer.type === "line") return `<path d="M ${-layer.length / 2} 0 H ${layer.length / 2}" ${stroke}/>`;
    if (layer.type === "ring") return `<circle r="${layer.radius}" ${stroke}/>`;
    if (layer.type === "rectangle") return `<rect x="${-layer.width / 2}" y="${-layer.height / 2}" width="${layer.width}" height="${layer.height}" ${stroke}/>`;
    
    if (layer.type === "triangle") {
      const h = layer.radius * Math.sqrt(3) / 2;
      return `<polygon points="0,${-layer.radius} ${h},${layer.radius/2} ${-h},${layer.radius/2}" ${stroke}/>`;
    }
    
    if (layer.type === "star") {
      let path = "M";
      for (let i = 0; i < layer.points * 2; i++) {
        const r = i % 2 === 0 ? layer.radius : layer.innerRadius;
        const angle = (i * Math.PI) / layer.points - Math.PI / 2;
        path += ` ${r * Math.cos(angle)},${r * Math.sin(angle)}`;
      }
      path += " Z";
      return `<path d="${path}" ${stroke}/>`;
    }
    
    if (layer.type === "brackets") {
      const w = layer.width / 2;
      const h = layer.height / 2;
      const c = layer.cornerLength;
      return `
        <path d="M ${-w+c} ${-h} H ${-w} V ${-h+c}" ${stroke}/>
        <path d="M ${w-c} ${-h} H ${w} V ${-h+c}" ${stroke}/>
        <path d="M ${-w+c} ${h} H ${-w} V ${h-c}" ${stroke}/>
        <path d="M ${w-c} ${h} H ${w} V ${h-c}" ${stroke}/>
      `;
    }

    if (layer.type === "diamond") {
      const s = layer.size;
      return `<polygon points="0,${-s} ${s},0 0,${s} ${-s},0" ${stroke}/>`;
    }

    if (layer.type === "cross") {
      const g = layer.gap;
      const l = layer.length;
      return `
        <path d="M 0 ${-g} V ${-g - l}" ${stroke}/>
        <path d="M 0 ${g} V ${g + l}" ${stroke}/>
        <path d="M ${-g} 0 H ${-g - l}" ${stroke}/>
        <path d="M ${g} 0 H ${g + l}" ${stroke}/>
      `;
    }

    if (layer.type === "t") {
      const g = layer.gap;
      const l = layer.length;
      return `
        <path d="M 0 ${g} V ${g + l}" ${stroke}/>
        <path d="M ${-g} 0 H ${-g - l}" ${stroke}/>
        <path d="M ${g} 0 H ${g + l}" ${stroke}/>
      `;
    }
    
    if (isAndroidCrosshairShape(layer.type) && "size" in layer) {
      return `<path d="${androidCrosshairPath(layer.type, layer.size, layer.gap)}" ${stroke}/>`;
    }
    return "";
  };

  // Each SVG surface can contain a preview of the same project layer.
  const layerId = Array.from(layer.id, (character) => character.codePointAt(0)!.toString(16)).join("-");
  const gradientId = `${scope}-gradient-${layerId}`;
  const preset = layer.gradient ? CROSSHAIR_GRADIENTS[layer.gradient] : undefined;
  let gradient = "";
  if (preset) {
    const bounds = layerBounds({ ...layer, outlineWidth: 0 });
    const left = bounds.x;
    const top = bounds.y;
    const right = left + bounds.width;
    const bottom = top + bounds.height;
    const [x1, y1, x2, y2] = {
      horizontal: [left, 0, right, 0],
      vertical: [0, top, 0, bottom],
      diagonal: [left, top, right, bottom],
      reverseDiagonal: [right, top, left, bottom],
    }[preset.direction];
    const stops = preset.colors.map((color, i) =>
      `<stop offset="${i / (preset.colors.length - 1)}" stop-color="${color}"/>`
    ).join("");
    gradient = `<linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient>`;
  }

  const filterId = `${scope}-glow-${layerId}`;
  let filter = "";
  if (layer.hasNeon || layer.hasShadow) {
    const bounds = layerBounds(layer);
    const shadowSigma = layer.hasShadow ? layer.shadowBlur / 2 : 0;
    const neonSigma = layer.hasNeon ? layer.neonBlur / 2 : 0;
    // Leave room for both blur passes beyond the painted stroke.
    const spread = Math.ceil(3 * (shadowSigma + neonSigma));
    filter = `
    <filter id="${filterId}" filterUnits="userSpaceOnUse"
      x="${bounds.x - spread}" y="${bounds.y - spread}"
      width="${bounds.width + 2 * spread}" height="${bounds.height + 2 * spread}">
      ${layer.hasShadow ? `<feDropShadow dx="0" dy="0" stdDeviation="${layer.shadowBlur/2}" flood-color="${layer.shadowColor}" />` : ''}
      ${layer.hasNeon ? `<feDropShadow dx="0" dy="0" stdDeviation="${layer.neonBlur/2}" flood-color="${layer.neonColor}" />` : ''}
    </filter>
    `;
  }

  return `
    ${filter || gradient ? `<defs>${filter}${gradient}</defs>` : ""}
    <g opacity="${layer.opacity}" ${filter ? `filter="url(#${filterId})"` : ''}>
      ${layer.outlineWidth ? shape(layer.outlineColor, layer.outlineWidth) : ""}
      ${shape(preset ? `url(#${gradientId})` : layer.color)}
    </g>
  `;
}

export function projectSvg(project: CrosshairProject): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-128 -128 256 256">${project.layers.filter(layer => layer.visible).map(layer => `<g transform="translate(${layer.x} ${layer.y}) rotate(${layer.rotation})">${layerSvg(layer, "project")}</g>`).join("")}</svg>`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const projectFilename = (project: CrosshairProject) => project.name.replace(/[^\p{L}\p{N}_-]+/gu, "-").slice(0, 80) || "crosshair";
export async function exportProjectPng(project: CrosshairProject, size: 256 | 512 | 1024) {
  const url = URL.createObjectURL(new Blob([projectSvg(project)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = reject; image.src = url; });
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.drawImage(image, 0, 0, size, size);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("PNG failed")), "image/png"));
    downloadBlob(blob, `${projectFilename(project)}-${size}.png`);
  } finally { URL.revokeObjectURL(url); }
}
