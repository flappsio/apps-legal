import type { CrosshairProject } from "@/lib/crosshairEditor";

export interface EditorHistory {
  past: CrosshairProject[];
  present: CrosshairProject;
  future: CrosshairProject[];
  gestureStart: CrosshairProject | null;
}

type Action =
  | { type: "edit"; value: CrosshairProject | ((project: CrosshairProject) => CrosshairProject); commit?: boolean }
  | { type: "reset"; project: CrosshairProject }
  | { type: "undo" }
  | { type: "redo" };

export const createHistory = (project: CrosshairProject): EditorHistory => ({ past: [], present: project, future: [], gestureStart: null });
const same = (a: CrosshairProject, b: CrosshairProject) => JSON.stringify(a) === JSON.stringify(b);

export function editorHistoryReducer(state: EditorHistory, action: Action): EditorHistory {
  if (action.type === "reset") return createHistory(action.project);
  if (action.type === "undo") {
    if (state.gestureStart) return { ...state, present: state.gestureStart, gestureStart: null };
    const previous = state.past.at(-1);
    return previous ? { past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future], gestureStart: null } : state;
  }
  if (action.type === "redo") {
    const next = state.future[0];
    return next ? { past: [...state.past, state.present].slice(-50), present: next, future: state.future.slice(1), gestureStart: null } : state;
  }
  const next = typeof action.value === "function" ? action.value(state.present) : action.value;
  if (action.commit === false) {
    if (same(next, state.present)) return state;
    // Keep the pre-drag snapshot until pointer-up, even if the final coordinates are unchanged.
    return { ...state, present: next, gestureStart: state.gestureStart ?? state.present };
  }
  const before = state.gestureStart ?? state.present;
  if (same(before, next)) return state.gestureStart ? { ...state, present: next, gestureStart: null } : state;
  return { past: [...state.past, before].slice(-50), present: next, future: [], gestureStart: null };
}
