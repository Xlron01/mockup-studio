import { Layer } from '../Layer.js';
import { DirtyFlags } from '../../eval/DirtyFlags.js';

/**
 * TextLayer.js
 * A layer that renders text with specific typography rules.
 */
export class TextLayer extends Layer {
    constructor(id, name = 'Text', content = 'Text') {
        super(id, 'text', name);
        
        this.content = content;
        
        // Text-specific default styles
        this.style.fill = '#000000';
        this.style.fontFamily = 'Inter, sans-serif';
        this.style.fontSize = 14;
        this.style.fontWeight = 'normal';
        this.style.textAlign = 'left'; // left, center, right
        this.style.verticalAlign = 'top'; // top, middle, bottom
        this.style.lineHeight = 'auto';
        this.style.letterSpacing = 0;
        
        // Auto-sizing behaviors: 'AUTO_WIDTH', 'AUTO_HEIGHT', 'FIXED'
        this.textAutoResize = 'AUTO_WIDTH';
    }

    setContent(newContent) {
        if (this.content !== newContent) {
            this.content = newContent;
            // Changing content might change bounds if AUTO_WIDTH/AUTO_HEIGHT
            this.setDirty(DirtyFlags.BOUNDS, false, true);
            this.markRenderDirty();
        }
    }
}
