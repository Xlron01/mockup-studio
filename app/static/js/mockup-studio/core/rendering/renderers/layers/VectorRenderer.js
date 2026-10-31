/**
 * VectorRenderer.js
 */
export class VectorRenderer {
    render(layer, renderContext) {
        const { ctx, styleResolver } = renderContext;
        
        ctx.save();
        styleResolver.applyStyles(ctx, layer, renderContext.sceneGraph?.styleManager);
        
        ctx.beginPath();
        
        if (layer.shapeType === 'RECTANGLE') {
            ctx.rect(0, 0, layer.width, layer.height);
        } else if (layer.shapeType === 'ELLIPSE') {
            ctx.ellipse(layer.width / 2, layer.height / 2, layer.width / 2, layer.height / 2, 0, 0, Math.PI * 2);
        } else if (layer.shapeType === 'PATH' && layer.pathData) {
            const p = new Path2D(layer.pathData);
            if (layer.style.fill) ctx.fill(p);
            if (layer.style.stroke) ctx.stroke(p);
            ctx.restore();
            return;
        }
        
        if (layer.getResolvedStyle) {
            if (layer.getResolvedStyle('fill', renderContext.sceneGraph?.styleManager)) ctx.fill();
            if (layer.getResolvedStyle('stroke', renderContext.sceneGraph?.styleManager)) ctx.stroke();
        } else {
            if (layer.style.fill) ctx.fill();
            if (layer.style.stroke) ctx.stroke();
        }
        
        ctx.restore();
    }
}
