/**
 * Published default: quiz → result only.
 * Full flow (browse + share) stays in the codebase — unlock with ?full=1
 */
export function readFlowScope() {
  if (typeof window === "undefined") return "quiz-result";
  const params = new URLSearchParams(window.location.search);
  if (params.get("full") === "1" || params.get("flow") === "full") {
    return "full";
  }
  return "quiz-result";
}

export function isFullFlow(scope = readFlowScope()) {
  return scope === "full";
}
