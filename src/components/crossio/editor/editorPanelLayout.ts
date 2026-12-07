export type EditorPanel = "left" | "right";
export type PanelWidths = Partial<Record<EditorPanel, number>>;

export interface PanelMetrics {
  width: number;
  rail: number;
  defaultLeft: number;
  defaultRight: number;
}

const PANEL_LIMITS = {
  left: { min: 190, max: 420 },
  right: { min: 250, max: 480 },
};

const MIN_CANVAS_WIDTH = 320;
const limit = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function getEditorPanelLayout(metrics: PanelMetrics, widths: PanelWidths, leftOpen: boolean) {
  const leftMin = leftOpen ? PANEL_LIMITS.left.min : 0;
  const rightMin = PANEL_LIMITS.right.min;
  const budget = Math.max(leftMin + rightMin, metrics.width - metrics.rail - MIN_CANVAS_WIDTH);
  let left = leftOpen ? limit(widths.left ?? metrics.defaultLeft, leftMin, PANEL_LIMITS.left.max) : 0;
  let right = limit(widths.right ?? metrics.defaultRight, rightMin, PANEL_LIMITS.right.max);

  const overflow = left + right - budget;
  if (overflow > 0) {
    // Keep both panels usable when a saved layout is opened in a narrower window.
    const trimLeft = Math.round(overflow * (left - leftMin) / (left + right - leftMin - rightMin));
    left -= trimLeft;
    right -= overflow - trimLeft;
  }

  return {
    left: { value: left, min: leftMin, max: leftOpen ? Math.min(PANEL_LIMITS.left.max, budget - right) : 0 },
    right: { value: right, min: rightMin, max: Math.min(PANEL_LIMITS.right.max, budget - left) },
  };
}
