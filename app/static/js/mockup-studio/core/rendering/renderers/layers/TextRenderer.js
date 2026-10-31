/**
 * TextRenderer.js
 */
export class TextRenderer {
    render(layer, renderContext) {
        const { ctx, styleResolver } = renderContext;
        
        if (!layer.content) return;

        ctx.save();
        styleResolver.applyTextStyles(ctx, layer, renderContext.sceneGraph?.styleManager);
        
        // Note: Canvas text rendering is simplistic.
        // A real Figma engine would handle multiline, wrapping, and exact bounds.
        // For now, we do a basic fillText.
        const x = 0;
        let y = 0;
        
        const getVal = (prop) => layer.getResolvedStyle ? layer.getResolvedStyle(prop, renderContext.sceneGraph?.styleManager) : layer.style[prop];

        const vAlign = getVal('verticalAlign');
        if (vAlign === 'top' || !vAlign) {
            y = 0; 
        } else if (vAlign === 'middle') {
            y = layer.height / 2;
        } else if (vAlign === 'bottom') {
            y = layer.height;
        }
        
        if (getVal('fill')) {
            ctx.fillText(layer.content, x, y);
        }
        if (getVal('stroke')) {
            ctx.strokeText(layer.content, x, y);
        }
        
        ctx.restore();
    }
}
