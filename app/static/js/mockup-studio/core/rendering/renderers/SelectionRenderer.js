/**
 * SelectionRenderer.js
 * Renders the bounding boxes around selected layers.
 */
export class SelectionRenderer {
    render(renderContext) {
        const { ctx, selection, sceneGraph, viewport } = renderContext;
        const selectedIds = selection.getSelectedIds();
        
        if (selectedIds.length === 0) return;

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0); // Screen space
        ctx.strokeStyle = '#0ea5e9'; // Figma blue
        ctx.lineWidth = 1;
        
        for (const id of selectedIds) {
            const layer = sceneGraph.findById(id);
            if (!layer) continue;
            
            // Get local bounds, transform to screen space manually to draw a tight box around it.
            // For a perfect box around a rotated layer, we draw a path connecting the 4 corners.
            const matrix = layer.getWorldMatrix();
            const w = layer.width;
            const h = layer.height;
            
            const p1 = viewport.worldToScreen(matrix.transformPoint({ x: 0, y: 0 }));
            const p2 = viewport.worldToScreen(matrix.transformPoint({ x: w, y: 0 }));
            const p3 = viewport.worldToScreen(matrix.transformPoint({ x: w, y: h }));
            const p4 = viewport.worldToScreen(matrix.transformPoint({ x: 0, y: h }));
            
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.lineTo(p3.x, p3.y);
            ctx.lineTo(p4.x, p4.y);
            ctx.closePath();
            ctx.stroke();
        }
        
        ctx.restore();
    }
}
