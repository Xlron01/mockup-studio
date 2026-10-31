/**
 * GuidesRenderer.js
 * Renders Smart Guides (snap alignment lines) on the canvas.
 *
 * Data contract — each guide object from SnapEngine:
 *   { axis: 'x', value: <world X coord>, start: <world Y>, end: <world Y> }
 *   { axis: 'y', value: <world Y coord>, start: <world X>, end: <world X> }
 *
 * The RendererPipeline sets `renderContext.activeGuides` before calling render().
 */
export class GuidesRenderer {
    static GUIDE_COLOR  = '#FF4757'; // vivid red — classic Figma snap colour
    static GUIDE_WIDTH  = 1;

    render(renderContext) {
        const guides = renderContext.activeGuides;
        if (!guides || guides.length === 0) return;

        const { ctx, viewport } = renderContext;

        ctx.save();
        ctx.strokeStyle = GuidesRenderer.GUIDE_COLOR;
        ctx.lineWidth   = GuidesRenderer.GUIDE_WIDTH / viewport.zoom; // stays 1px on screen at any zoom
        ctx.setLineDash([]);

        // Apply viewport transform so guide coords are in world space
        const vt = viewport.transform; // { translateX, translateY, zoom }
        ctx.setTransform(
            vt.zoom, 0, 0, vt.zoom,
            vt.translateX, vt.translateY
        );

        for (const guide of guides) {
            ctx.beginPath();
            if (guide.axis === 'x') {
                // Vertical line at world-x = guide.value
                ctx.moveTo(guide.value, guide.start);
                ctx.lineTo(guide.value, guide.end);
            } else {
                // Horizontal line at world-y = guide.value
                ctx.moveTo(guide.start, guide.value);
                ctx.lineTo(guide.end,   guide.value);
            }
            ctx.stroke();
        }

        ctx.restore();
    }
}
