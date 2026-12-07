import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { EditorPanel } from "./editorPanelLayout";

interface Props {
  side: EditorPanel;
  value: number;
  min: number;
  max: number;
  label: string;
  panelId: string;
  resetHint: string;
  onResize: (width: number | undefined, save: boolean) => void;
}

export function EditorPanelResizer({ side, value, min, max, label, panelId, resetHint, onResize }: Props) {
  const [dragging, setDragging] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const direction = side === "left" ? 1 : -1;
  const clampWidth = (width: number) => Math.round(Math.min(max, Math.max(min, width)));
  useEffect(() => () => stop.current?.(), []);

  const start = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary || stop.current) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const pointer = event.pointerId;
    let latest = value;
    let frame = 0;

    const cleanup = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", cancel, true);
      window.removeEventListener("blur", finish);
      stop.current = null;
    };
    const finish = () => {
      cleanup();
      setDragging(false);
      if (latest !== value) onResize(latest, true);
    };
    const widthAt = (x: number) => clampWidth(value + (x - startX) * direction);
    const move = (next: PointerEvent) => {
      if (next.pointerId !== pointer) return;
      const width = widthAt(next.clientX);
      if (width === latest) return;
      latest = width;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        onResize(latest, false);
      });
    };
    const release = (next: PointerEvent) => {
      if (next.pointerId !== pointer) return;
      const width = widthAt(next.clientX);
      const changed = latest !== value || width !== value;
      cleanup();
      setDragging(false);
      if (changed) onResize(width, true);
    };
    const cancel = (next: PointerEvent) => { if (next.pointerId === pointer) finish(); };

    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", cancel, true);
    window.addEventListener("blur", finish);
    stop.current = cleanup;
    setDragging(true);
  };

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 40 : 12;
    const widths: Record<string, number> = {
      ArrowLeft: value - step * direction,
      ArrowRight: value + step * direction,
      Home: min,
      End: max,
    };
    if (!(event.key in widths)) return;
    event.preventDefault();
    onResize(clampWidth(widths[event.key]), true);
  };

  return <div className={`editor-panel-resizer editor-panel-resizer-${side}`} role="separator" tabIndex={0}
    aria-label={label} aria-controls={panelId} aria-orientation="vertical"
    aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${value} px`}
    data-resizing={dragging || undefined} title={resetHint}
    onPointerDown={start} onKeyDown={handleKey} onDoubleClick={() => onResize(undefined, true)} />;
}
