/**
 * FrameRenderer.js
 */
export class FrameRenderer {
    render(layer, renderContext) {
        const { ctx, styleResolver } = renderContext;
        
        ctx.save();
        styleResolver.applyStyles(ctx, layer.style);
        
        // Draw the frame rect
        ctx.beginPath();
        if (layer.style.cornerRadius) {
            ctx.roundRect(0, 0, layer.width, layer.height, layer.style.cornerRadius);
        } else {
            ctx.rect(0, 0, layer.width, layer.height);
        }
        
        if (layer.style.fill) ctx.fill();
        if (layer.style.stroke) ctx.stroke();
        
        if (layer.clipsContent) {
            ctx.clip(); // Ensure children don't bleed outside
        }
        
        ctx.restore();
    }
}
