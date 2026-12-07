import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import * as ContextMenu from "@radix-ui/react-context-menu";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ArrowDown, ArrowUp, ChevronRight, Copy, Eye, EyeOff, GripVertical, Group, Layers, LockKeyhole, MoreHorizontal, Trash2, Ungroup, UnlockKeyhole } from "lucide-react";
import { layerBounds, layerSvg, MAX_LAYERS, type CrosshairLayer } from "@/lib/crosshairEditor";
import { getLayerStack, type LayerRow } from "./layerStack";

type Translate = (tr: string, en: string) => string;
type DropTarget = { key: string; side: "before" | "after" };
type DragSession = {
  pointer: number;
  keys: string[];
  scope: string;
  startY: number;
  x: number;
  y: number;
  started: boolean;
};

interface Props {
  layers: CrosshairLayer[];
  selectedIds: string[];
  tx: Translate;
  onSelect: (ids: string[], additive: boolean) => void;
  onToggle: (ids: string[], property: "visible" | "locked") => void;
  onReorder: (keys: string[], target: DropTarget) => void;
  onGroup: (ids: string[]) => void;
  onUngroup: (ids: string[]) => void;
  onDuplicate: (ids: string[]) => void;
  onDelete: (ids: string[], label: string) => void;
}

function LayerThumbnail({ layer }: { layer: CrosshairLayer }) {
  const preview = { ...layer, opacity: 1, outlineWidth: 0, hasNeon: false, hasShadow: false };
  const bounds = layerBounds(preview);
  const size = Math.max(bounds.width, bounds.height, 22);
  return <svg viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} width="20" height="20" aria-hidden="true">
    <g dangerouslySetInnerHTML={{ __html: layerSvg(preview, "thumbnail") }} />
  </svg>;
}

export function EditorLayerPanel({ layers, selectedIds, tx, onSelect, onToggle, onReorder, onGroup, onUngroup, onDuplicate, onDelete }: Props) {
  const stack = getLayerStack(layers);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [dragKeys, setDragKeys] = useState<string[]>([]);
  const [drop, setDrop] = useState<DropTarget | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const drag = useRef<DragSession | null>(null);
  const stopTracking = useRef<(() => void) | null>(null);
  useEffect(() => () => stopTracking.current?.(), []);
  const selected = new Set(selectedIds);
  const selectedLayers = layers.filter(layer => selected.has(layer.id));
  const firstSelectedGroupId = selectedLayers[0]?.groupId;
  const selectedIsSingleGroup = Boolean(firstSelectedGroupId) && selectedLayers.every(layer => layer.groupId === firstSelectedGroupId);
  const canGroupSelection = selectedLayers.length >= 2 && !selectedIsSingleGroup;
  const selectedAllUnlocked = selectedLayers.every(layer => !layer.locked);
  const canMove = (row: LayerRow) => row.layers.every(layer => !layer.locked);

  const findDrop = (session: DragSession): DropTarget | null => {
    const panel = list.current?.closest(".editor-left");
    if (!panel || !list.current) return null;
    const viewport = panel.getBoundingClientRect();
    if (session.x < viewport.left || session.x > viewport.right || session.y < viewport.top || session.y > viewport.bottom) return null;

    const targets = [...list.current.querySelectorAll<HTMLElement>("[data-layer-row]")]
      .filter(row => row.dataset.layerScope === session.scope && !session.keys.includes(row.dataset.layerRow!));
    for (const row of targets) {
      const bounds = row.getBoundingClientRect();
      if (session.y < (bounds.top + bounds.bottom) / 2) return { key: row.dataset.layerRow!, side: "before" };
    }
    const last = targets[targets.length - 1];
    return last ? { key: last.dataset.layerRow!, side: "after" } : null;
  };

  const dragging = dragKeys.length > 0;
  useEffect(() => {
    const panel = list.current?.closest<HTMLElement>(".editor-left");
    if (!dragging || !panel) return;
    let frame = 0;
    const scrollNearEdge = () => {
      const session = drag.current;
      if (!session) return;
      const { top, bottom, left, right } = panel.getBoundingClientRect();
      if (session.x >= left && session.x <= right && session.y >= top && session.y <= bottom) {
        const speed = session.y < top + 34 ? -6 : session.y > bottom - 34 ? 6 : 0;
        const before = panel.scrollTop;
        panel.scrollTop += speed;
        if (panel.scrollTop !== before) setDrop(findDrop(session));
      }
      frame = requestAnimationFrame(scrollNearEdge);
    };
    frame = requestAnimationFrame(scrollNearEdge);
    return () => cancelAnimationFrame(frame);
  }, [dragging]);

  const cancel = () => {
    stopTracking.current?.();
    stopTracking.current = null;
    drag.current = null;
    setDragKeys([]);
    setDrop(null);
  };

  const begin = (event: ReactPointerEvent<HTMLButtonElement>, row: LayerRow, siblings: LayerRow[], scope: string) => {
    if (event.button !== 0 || drag.current) return;
    const selectedRows = siblings.filter(item => canMove(item) && item.layers.every(layer => selected.has(layer.id)));
    const keys = selectedRows.includes(row) ? selectedRows.map(item => item.key) : [row.key];
    if (keys.length === siblings.length) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const session: DragSession = {
      pointer: event.pointerId, keys, scope, startY: event.clientY, x: event.clientX, y: event.clientY, started: false,
    };
    drag.current = session;

    // Track release across rows even when the browser dispatches it outside the handle.
    const move = (next: PointerEvent) => {
      if (next.pointerId !== session.pointer) return;
      session.x = next.clientX;
      session.y = next.clientY;
      if (!session.started) {
        if (Math.abs(session.y - session.startY) < 5) return;
        session.started = true;
        setDragKeys(session.keys);
      }
      setDrop(findDrop(session));
    };
    const release = (next: PointerEvent) => {
      if (next.pointerId !== session.pointer) return;
      const moved = session.started || Math.abs(next.clientY - session.startY) >= 5;
      const target = moved ? findDrop({ ...session, x: next.clientX, y: next.clientY }) : null;
      cancel();
      if (target) onReorder(session.keys, target);
    };
    const pointerCancel = (next: PointerEvent) => {
      if (next.pointerId === session.pointer) cancel();
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", pointerCancel, true);
    window.addEventListener("blur", cancel);
    stopTracking.current = () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", pointerCancel, true);
      window.removeEventListener("blur", cancel);
    };
  };

  const moveWithKeyboard = (event: KeyboardEvent<HTMLButtonElement>, row: LayerRow, moveBy: (direction: -1 | 1) => void) => {
    if (event.key === "Escape" && drag.current) {
      event.stopPropagation();
      cancel();
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    event.stopPropagation();
    if (canMove(row)) moveBy(event.key === "ArrowUp" ? -1 : 1);
  };

  const toggleGroup = (key: string) => setExpanded(previous => {
    const next = new Set(previous);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });

  const renderRows = (rows: LayerRow[], scope = "") => rows.map((row, index) => {
    const group = row.children;
    const name = group ? tx("Grup", "Group") : row.layers[0].name;
    const label = group ? tx(`Grup, ${group.length} katman`, `Group, ${group.length} layers`) : name;
    const ids = row.layers.map(layer => layer.id);
    const selectedCount = ids.filter(id => selected.has(id)).length;
    const pressed = selectedCount === ids.length ? true : selectedCount ? "mixed" : false;
    const open = expanded.has(row.key);
    const hidden = row.layers.every(layer => !layer.visible);
    const locked = !canMove(row);
    const allLocked = row.layers.every(layer => layer.locked);
    const hasEditable = row.layers.some(layer => !layer.locked);
    const canDuplicateRow = hasEditable && layers.length < MAX_LAYERS;
    const showGroupAction = pressed === true && canGroupSelection;
    const showUngroupAction = Boolean(group);
    const moveBy = (direction: -1 | 1) => {
      const target = rows[index + direction];
      if (target) onReorder([row.key], { key: target.key, side: direction === -1 ? "before" : "after" });
    };
    const renderMenuItems = (Item: typeof DropdownMenu.Item | typeof ContextMenu.Item, Separator: typeof DropdownMenu.Separator | typeof ContextMenu.Separator) => <>
      <Item className="canva-menu-item" onSelect={() => onSelect(ids, true)}>
        <Layers size={15} aria-hidden="true" />
        {pressed === true ? tx("Seçimden çıkar", "Remove from selection") : tx("Seçime ekle", "Add to selection")}
      </Item>
      {showGroupAction && (
        <Item className="canva-menu-item" disabled={!selectedAllUnlocked} onSelect={() => onGroup(selectedIds)}>
          <Group size={15} aria-hidden="true" />
          {tx("Grupla", "Group")}
        </Item>
      )}
      {showUngroupAction && (
        <Item className="canva-menu-item" disabled={locked} onSelect={() => onUngroup(ids)}>
          <Ungroup size={15} aria-hidden="true" />
          {tx("Grubu çöz", "Ungroup")}
        </Item>
      )}
      <Item className="canva-menu-item" onSelect={() => onToggle(ids, "visible")}>
        {hidden ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
        {hidden ? tx("Göster", "Show") : tx("Gizle", "Hide")}
      </Item>
      <Item className="canva-menu-item" onSelect={() => onToggle(ids, "locked")}>
        {allLocked ? <UnlockKeyhole size={15} aria-hidden="true" /> : <LockKeyhole size={15} aria-hidden="true" />}
        {allLocked ? tx("Kilidi aç", "Unlock") : tx("Kilitle", "Lock")}
      </Item>
      <Separator className="canva-menu-separator" />
      <Item className="canva-menu-item" disabled={locked || index === 0} onSelect={() => moveBy(-1)}><ArrowUp size={15} aria-hidden="true" />{tx("Yukarı taşı", "Move up")}</Item>
      <Item className="canva-menu-item" disabled={locked || index === rows.length - 1} onSelect={() => moveBy(1)}><ArrowDown size={15} aria-hidden="true" />{tx("Aşağı taşı", "Move down")}</Item>
      <Separator className="canva-menu-separator" />
      <Item className="canva-menu-item" disabled={!canDuplicateRow} onSelect={() => onDuplicate(ids)}>
        <Copy size={15} aria-hidden="true" />{tx("Çoğalt", "Duplicate")}
      </Item>
      <Item className="canva-menu-item canva-menu-danger" disabled={!hasEditable} onSelect={() => onDelete(ids, label)}>
        <Trash2 size={15} aria-hidden="true" />{tx("Sil", "Delete")}
      </Item>
    </>;
    return <li key={row.key} className="editor-layer-block" data-layer-row={row.key} data-layer-scope={scope}
      data-drop={drop?.key === row.key ? drop.side : undefined}>
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild>
          <div className="editor-layer" data-selected={pressed || undefined} data-hidden={hidden || undefined}
            data-dragged={dragKeys.includes(row.key) || undefined}>
            <button type="button" className="editor-layer-control editor-layer-grip" disabled={locked || rows.length < 2}
              title={tx("Sürükle veya yukarı/aşağı oklarını kullan", "Drag or use the up and down arrow keys")}
              aria-label={tx(`Sırala: ${label}`, `Reorder: ${label}`)} aria-keyshortcuts="ArrowUp ArrowDown"
              onPointerDown={event => begin(event, row, rows, scope)}
              onKeyDown={event => moveWithKeyboard(event, row, moveBy)}>
              <GripVertical size={16} aria-hidden="true" />
            </button>
            <button type="button" className="editor-layer-name" title={label} aria-label={label} aria-pressed={pressed}
              onClick={event => onSelect(ids, event.shiftKey || event.metaKey || event.ctrlKey)}>
              <span className="editor-layer-swatch">{group ? <Layers size={16} aria-hidden="true" /> : <LayerThumbnail layer={row.layers[0]} />}</span>
              <span className="editor-layer-title">{name}</span>
              {group && <span className="editor-layer-count" aria-hidden="true">{group.length}</span>}
            </button>
            {hidden && <EyeOff className="editor-layer-status" size={13} aria-label={tx("Gizli", "Hidden")} />}
            {locked && <LockKeyhole className="editor-layer-status" size={13} aria-label={tx("Kilitli katman var", "Contains locked layers")} />}
            {group && <button type="button" className="editor-layer-control editor-layer-expand" aria-expanded={open}
              aria-label={open ? tx("Grubu daralt", "Collapse group") : tx("Grubu genişlet", "Expand group")}
              onClick={() => toggleGroup(row.key)}><ChevronRight size={16} aria-hidden="true" /></button>}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button type="button" className="editor-layer-control" aria-label={tx(`Seçenekler: ${label}`, `Options: ${label}`)}><MoreHorizontal size={17} aria-hidden="true" /></button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="canva-radix-menu" align="end" sideOffset={4} collisionPadding={12}>
                  {renderMenuItems(DropdownMenu.Item, DropdownMenu.Separator)}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content className="canva-context-menu" collisionPadding={12}>
            {renderMenuItems(ContextMenu.Item, ContextMenu.Separator)}
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
      {group && open && <ul className="editor-layer-children">{renderRows(group, row.key)}</ul>}
    </li>;
  });

  return <section className="editor-layers" aria-label={tx("Katmanlar", "Layers")}>
    <div className="editor-section-heading">
      <h2>{tx("Katmanlar", "Layers")}</h2>
      <span className="editor-layer-total">{layers.length} / {MAX_LAYERS}</span>
    </div>
    {layers.length ? (
      <ul ref={list} className="editor-layer-list" data-dragging={dragging || undefined}>{renderRows(stack)}</ul>
    ) : <p className="editor-empty">{tx("İlk elemanını ekleyerek başla.", "Add your first element to get started.")}</p>}
  </section>;
}
