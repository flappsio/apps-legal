// The first eight presets in Android's GradientsHelper are available without editor access.
export const CROSSHAIR_GRADIENTS = {
  "red-pink": { colors: ["#f44336", "#e91e63"], direction: "diagonal" },
  "blue-cyan": { colors: ["#2196f3", "#00bcd4"], direction: "vertical" },
  "green-light-green": { colors: ["#4caf50", "#8bc34a"], direction: "horizontal" },
  "orange-yellow": { colors: ["#ff9800", "#ffeb3b"], direction: "reverseDiagonal" },
  "purple-deep-purple": { colors: ["#9c27b0", "#673ab7"], direction: "vertical" },
  "teal-blue": { colors: ["#009688", "#2196f3"], direction: "horizontal" },
  "indigo-purple": { colors: ["#3f51b5", "#9c27b0"], direction: "diagonal" },
  "red-orange-yellow": { colors: ["#f44336", "#ff9800", "#ffeb3b"], direction: "diagonal" },
} as const;

export type CrosshairGradientId = keyof typeof CROSSHAIR_GRADIENTS;
export const CROSSHAIR_GRADIENT_IDS = Object.keys(CROSSHAIR_GRADIENTS) as CrosshairGradientId[];

export function isCrosshairGradientId(value: unknown): value is CrosshairGradientId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(CROSSHAIR_GRADIENTS, value);
}
