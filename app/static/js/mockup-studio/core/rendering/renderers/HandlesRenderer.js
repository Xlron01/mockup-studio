/**
 * HandlesRenderer.js
 * Renders 8-point resize handles and rotation handles on single selections.
 */
export class HandlesRenderer {
    render(renderContext) {
        const { ctx, selection, sceneGraph, viewport } = renderContext;
        const selectedIds = selection.getSelectedIds();
        
        // Handles only shown when exactly 1 layer is selected
        if (selectedIds.length !== 1) return;

        const layer = sceneGraph.findById(selectedIds[0]);
        if (!layer) return;

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0); // Screen space
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = 1;
        
        const matrix = layer.getWorldMatrix();
        const w = layer.width;
        const h = layer.height;
        
        // Array of 8 handle coordinates in local space
        const handleLocals = [
            { x: 0, y: 0 }, { x: w/2, y: 0 }, { x: w, y: 0 },
            { x: w, y: h/2 }, { x: w, y: h }, { x: w/2, y: h },
            { x: 0, y: h }, { x: 0, y: h/2 }
        ];

        for (const local of handleLocals) {
            const world = matrix.transformPoint(local);
            const screen = viewport.worldToScreen(world);
            
            ctx.beginPath();
            // Draw a 6x6 pixel square handle centered at screen point
            ctx.rect(screen.x - 3, screen.y - 3, 6, 6);
            ctx.fill();
            ctx.stroke();
        }
        
        ctx.restore();
    }
}
