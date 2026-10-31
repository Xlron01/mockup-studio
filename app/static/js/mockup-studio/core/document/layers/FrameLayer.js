import { Layer } from '../Layer.js';

/**
 * FrameLayer.js
 * A container layer that can have a background, borders, and auto-layout rules.
 */
export class FrameLayer extends Layer {
    constructor(id, name = 'Frame') {
        super(id, 'frame', name);
        
        // Frame-specific default styles
        this.style.fill = '#ffffff';
        this.style.stroke = null;
        this.style.strokeWidth = 0;
        this.style.cornerRadius = 0;
        
        // Frames clip their content by default in Figma
        this.clipsContent = true;
    }
}
