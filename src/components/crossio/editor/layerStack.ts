import type { CrosshairLayer, CrosshairProject } from "../../../lib/crosshairEditor.ts";

export interface LayerRow {
  key: string;
  layers: CrosshairLayer[];
  children?: LayerRow[];
}

export function getLayerStack(layers: readonly CrosshairLayer[]): LayerRow[] {
  const rows: LayerRow[] = [];
  const groups = new Map<string, LayerRow>();
  for (const layer of [...layers].reverse()) {
    const row: LayerRow = { key: `layer:${layer.id}`, layers: [layer] };
    if (!layer.groupId) {
      rows.push(row);
      continue;
    }

    let group = groups.get(layer.groupId);
    if (!group) {
      group = { key: `group:${layer.groupId}`, layers: [], children: [] };
      groups.set(layer.groupId, group);
      rows.push(group);
    }
    group.layers.push(layer);
    group.children?.push(row);
  }
  return rows;
}

export function reorderLayerRows(
  project: CrosshairProject,
  movingKeys: readonly string[],
  targetKey: string,
  side: "before" | "after",
): CrosshairProject {
  const stack = getLayerStack(project.layers);
  const group = stack.find(row => row.children?.some(child => child.key === targetKey));
  const siblings = group?.children ?? stack;
  const target = siblings.find(row => row.key === targetKey);
  const moving = siblings.filter(row => movingKeys.includes(row.key));
  if (!target || moving.length === 0 || moving.includes(target) ||
    moving.some(row => row.layers.some(layer => layer.locked))) return project;

  const remaining = siblings.filter(row => !moving.includes(row));
  const to = remaining.indexOf(target) + (side === "after" ? 1 : 0);
  const reordered = [...remaining.slice(0, to), ...moving, ...remaining.slice(to)];
  if (reordered.every((row, index) => row === siblings[index])) return project;

  if (group) {
    // Older projects can have other layers between group members. Keep those slots intact.
    const groupId = group.layers[0].groupId;
    let index = reordered.length;
    return { ...project, layers: project.layers.map(layer => layer.groupId === groupId ? reordered[--index].layers[0] : layer) };
  }

  const movingLayers = moving.flatMap(row => row.layers);
  const movingIds = new Set(movingLayers.map(layer => layer.id));
  const visibleOrder = [...project.layers].reverse().filter(layer => !movingIds.has(layer.id));
  const after = side === "after";
  const targetLayer = target.layers[after ? target.layers.length - 1 : 0];
  const anchor = visibleOrder.findIndex(layer => layer.id === targetLayer.id);
  visibleOrder.splice(anchor + (after ? 1 : 0), 0, ...movingLayers);
  return { ...project, layers: visibleOrder.reverse() };
}

function selectionRows(layers: CrosshairLayer[], ids: readonly string[]) {
  const selected = new Set(ids);
  const stack = getLayerStack(layers);
  const partialGroup = stack.find(row => row.children &&
    row.layers.some(layer => !selected.has(layer.id)) && ids.every(id => row.layers.some(layer => layer.id === id)));
  const rows = partialGroup?.children ?? stack;
  const canMove = (row: LayerRow) => row.layers.every(layer => selected.has(layer.id) && !layer.locked);
  return { rows, canMove };
}

export function canReorderLayerSelection(layers: CrosshairLayer[], ids: readonly string[], direction: -1 | 1) {
  const { rows, canMove } = selectionRows(layers, ids);
  return rows.some((row, index) => {
    const neighbor = rows[index + direction];
    return neighbor && canMove(row) && !canMove(neighbor);
  });
}

export function reorderLayerSelection(project: CrosshairProject, ids: readonly string[], action: -1 | 1 | "front" | "back") {
  const { rows, canMove } = selectionRows(project.layers, ids);
  if (action === "front" || action === "back") {
    const moving = rows.filter(canMove);
    const remaining = rows.filter(row => !canMove(row));
    const target = action === "front" ? remaining[0] : remaining[remaining.length - 1];
    return target ? reorderLayerRows(project, moving.map(row => row.key), target.key, action === "front" ? "before" : "after") : project;
  }

  let next = project;
  for (let index = action === -1 ? 1 : rows.length - 2; index >= 0 && index < rows.length; index -= action) {
    const neighbor = index + action;
    if (!canMove(rows[index]) || canMove(rows[neighbor])) continue;
    next = reorderLayerRows(next, [rows[index].key], rows[neighbor].key, action === -1 ? "before" : "after");
    [rows[index], rows[neighbor]] = [rows[neighbor], rows[index]];
  }
  return next;
}
