/**
 * BackgroundRenderer.js
 * Renders the canvas background color (workspace area).
 */
export class BackgroundRenderer {
    render(renderContext) {
        const { ctx } = renderContext;
        const canvas = ctx.canvas;
        
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0); // reset to screen space
        ctx.fillStyle = '#f5f5f5'; // Default Figma-like background color
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }
}
