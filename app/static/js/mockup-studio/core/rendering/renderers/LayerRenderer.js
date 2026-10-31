import { FrameRenderer } from './layers/FrameRenderer.js';
import { TextRenderer } from './layers/TextRenderer.js';
import { VectorRenderer } from './layers/VectorRenderer.js';
import { ImageRenderer } from './layers/ImageRenderer.js';

/**
 * LayerRenderer.js
 * Acts as a Dispatcher to route rendering to the correct specific renderer based on layer.type.
 */
export class LayerRenderer {
    constructor() {
        // Register renderers by type
        this.rendererMap = {
            'frame': new FrameRenderer(),
            'text': new TextRenderer(),
            'vector': new VectorRenderer(),
            'image': new ImageRenderer(),
            'layer': new FrameRenderer() // fallback
        };
    }

    render(layer, renderContext) {
        if (!layer.visible) return;

        const { ctx, viewport } = renderContext;
        
        ctx.save();
        
        // Apply world transform
        const matrix = layer.getWorldMatrix();
        
        // Combine with viewport transform to get screen space
        const a = matrix.a * viewport.zoom;
        const b = matrix.b * viewport.zoom;
        const c = matrix.c * viewport.zoom;
        const d = matrix.d * viewport.zoom;
        const tx = matrix.tx * viewport.zoom + viewport.panX;
        const ty = matrix.ty * viewport.zoom + viewport.panY;
        
        ctx.setTransform(a, b, c, d, tx, ty);
        
        // Dispatch to specific renderer
        const renderer = this.rendererMap[layer.type];
        if (renderer) {
            renderer.render(layer, renderContext);
        }

        // Render children
        if (layer.children) {
            for (const child of layer.children) {
                this.render(child, renderContext); // Recursive call
            }
        }
        
        ctx.restore();
    }
}
