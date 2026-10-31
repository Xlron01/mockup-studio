/**
 * ShapeProvider.js
 * Controls Fill, Stroke properties.
 */
import { BaseProvider } from './BaseProvider.js';

export class ShapeProvider extends BaseProvider {
    render() {
        this.element.innerHTML = ''; // Clear
        
        const header = document.createElement('div');
        header.className = 'section-label';
        header.textContent = 'Fill & Stroke';
        this.element.appendChild(header);

        if (this.layers.length === 0) return;

        // Fill
        this.element.appendChild(this.createInputRow('Fill', 'fill', true, 'text'));
        
        // Stroke
        this.element.appendChild(this.createInputRow('Stroke', 'stroke', true, 'text'));
        this.element.appendChild(this.createInputRow('Weight', 'strokeWidth', true, 'number'));
        
        // Corner Radius (if applicable, e.g. for frames/rects)
        const hasRadius = this.layers.some(l => l.type === 'FrameLayer' || l.type === 'VectorLayer');
        if (hasRadius) {
            this.element.appendChild(this.createInputRow('Radius', 'cornerRadius', true, 'number'));
        }
    }
}
