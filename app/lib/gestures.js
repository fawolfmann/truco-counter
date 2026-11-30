// Board gestures as a pure function: double-tap a team's side to add a point, swipe down to take one away.
// A pointer sample is { x, y, t, team } (CSS px, ms, team id).

export const TAP_SLOP_PX = 12; // max movement for a tap
export const DOUBLE_TAP_MS = 320; // max gap between the two taps
export const DOUBLE_TAP_SLOP_PX = 40; // max distance between the two taps
export const SWIPE_MIN_PX = 48; // min downward travel for a swipe
export const SWIPE_MAX_MS = 700; // slower than this is a drag, not a swipe
const SWIPE_RATIO = 1.5; // vertical travel must dominate horizontal travel

/**
 * Classify a finished pointer gesture.
 * @param start sample at pointerdown
 * @param end sample at pointerup
 * @param lastTap the `tap` returned by the previous single tap, or null
 * @returns {{ kind: "swipe-down" | "double-tap" | "tap" | "none", team: string, tap: object | null }}
 *   `tap` is what to pass as `lastTap` next time (null once a double-tap has been used up).
 */
export function classify(start, end, lastTap) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const team = start.team;

  if (dy >= SWIPE_MIN_PX && dy >= Math.abs(dx) * SWIPE_RATIO && end.t - start.t <= SWIPE_MAX_MS) {
    return { kind: "swipe-down", team, tap: null };
  }
  if (Math.hypot(dx, dy) > TAP_SLOP_PX) return { kind: "none", team, tap: null };

  const isSecond = lastTap !== null
    && lastTap.team === team
    && start.t - lastTap.t <= DOUBLE_TAP_MS
    && Math.hypot(start.x - lastTap.x, start.y - lastTap.y) <= DOUBLE_TAP_SLOP_PX;
  if (isSecond) return { kind: "double-tap", team, tap: null };
  return { kind: "tap", team, tap: { x: end.x, y: end.y, t: end.t, team } };
}
