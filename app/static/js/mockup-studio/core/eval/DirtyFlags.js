/**
 * DirtyFlags.js
 * Constants representing granular states of invalidation.
 */
export const DirtyFlags = {
    CLEAN: 0,
    TRANSFORM: 1 << 0, // 1  - Local Transform changed, needs World Matrix recalculation
    BOUNDS: 1 << 1,    // 2  - World Matrix or Dimensions changed, needs Bounds recalculation
    LAYOUT: 1 << 2,    // 4  - Auto-layout constraints need to be evaluated
    RENDER: 1 << 3,    // 8  - Visual property changed (color, stroke), needs re-draw
    SELECTION: 1 << 4  // 16 - Selection state changed, affects selection bounds
};
