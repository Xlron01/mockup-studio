/**
 * ImageRenderer.js
 */
export class ImageRenderer {
    render(layer, renderContext) {
        const { ctx, styleResolver } = renderContext;
        
        if (!layer.imageElement) return;

        ctx.save();
        styleResolver.applyStyles(ctx, layer.style);
        
        // Simple scale mode handling
        if (layer.scaleMode === 'FILL') {
            ctx.drawImage(layer.imageElement, 0, 0, layer.width, layer.height);
        } else {
            // For brevity, defaulting other modes to FILL for now
            ctx.drawImage(layer.imageElement, 0, 0, layer.width, layer.height);
        }
        
        ctx.restore();
    }
}
