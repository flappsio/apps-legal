import { useEffect, useRef, useState, type CSSProperties } from "react";
import { getEditorPanelLayout, type EditorPanel, type PanelMetrics, type PanelWidths } from "./editorPanelLayout";

const STORAGE_KEY = "crossio.editor.panelWidths.v1";

function readWidths(): PanelWidths {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return {
      left: typeof saved?.left === "number" && Number.isFinite(saved.left) ? saved.left : undefined,
      right: typeof saved?.right === "number" && Number.isFinite(saved.right) ? saved.right : undefined,
    };
  } catch {
    return {};
  }
}

export function useEditorPanelLayout(advanced: boolean, leftOpen: boolean) {
  const workspace = useRef<HTMLDivElement>(null);
  const preferred = useRef<PanelWidths>({});
  const [widths, setWidths] = useState<PanelWidths>({});
  const [metrics, setMetrics] = useState<PanelMetrics | null>(null);

  useEffect(() => {
    const saved = readWidths();
    preferred.current = saved;
    setWidths(saved);
  }, []);

  useEffect(() => {
    const element = workspace.current;
    if (!advanced || !element) return;
    const measure = () => {
      const width = element.clientWidth;
      const css = getComputedStyle(element);
      const next = {
        width,
        rail: parseFloat(css.getPropertyValue("--editor-rail-width")),
        defaultLeft: parseFloat(css.getPropertyValue("--editor-library-size")),
        defaultRight: parseFloat(css.getPropertyValue("--editor-inspector-size")),
      };
      setMetrics(current => current?.width === next.width && current.rail === next.rail &&
        current.defaultLeft === next.defaultLeft && current.defaultRight === next.defaultRight ? current : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [advanced]);

  const layout = advanced && metrics ? getEditorPanelLayout(metrics, widths, leftOpen) : null;
  const resize = (side: EditorPanel, width: number | undefined, save: boolean) => {
    const next = { ...preferred.current, [side]: width };
    const other = side === "left" ? "right" : "left";
    if (width !== undefined && leftOpen && layout && getEditorPanelLayout(metrics!, next, true)[other].value !== layout[other].value) {
      next[other] = layout[other].value;
    }
    preferred.current = next;
    setWidths(next);
    if (save) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // In-memory widths still work when storage is unavailable.
      }
    }
  };

  const style = layout ? {
    "--editor-library-resized": `${layout.left.value}px`,
    "--editor-inspector-resized": `${layout.right.value}px`,
  } as CSSProperties : undefined;

  return { workspace, layout, style, resize };
}
