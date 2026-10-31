/**
 * GridRenderer.js
 * Renders a dotted or line grid in the background based on viewport zoom and pan.
 */
export class GridRenderer {
    render(renderContext) {
        const { ctx, viewport } = renderContext;
        
        // Skip grid if zoomed out too far to improve performance
        if (viewport.zoom < 0.2) return;

        ctx.save();
        
        // We draw the grid in screen space, but calculate based on world space
        const gridSize = 10 * viewport.zoom;
        const offsetX = viewport.panX % gridSize;
        const offsetY = viewport.panY % gridSize;

        ctx.setTransform(1, 0, 0, 1, 0, 0); // Screen space
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        
        // Simple dot grid
        for (let x = offsetX; x < ctx.canvas.width; x += gridSize) {
            for (let y = offsetY; y < ctx.canvas.height; y += gridSize) {
                ctx.fillRect(x, y, 2, 2);
            }
        }
        
        ctx.restore();
    }
}
