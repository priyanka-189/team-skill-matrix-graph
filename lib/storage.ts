import { getSeedGraphState } from "@/lib/seed-data";
import { GraphState } from "@/lib/types";

const STORAGE_KEY = "team-skill-matrix-graph:v1";

export function loadGraphState(): GraphState {
  if (typeof window === "undefined") {
    return getSeedGraphState();
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    const seed = getSeedGraphState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  try {
    return JSON.parse(saved) as GraphState;
  } catch {
    const seed = getSeedGraphState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

export function saveGraphState(graph: GraphState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(graph));
}
