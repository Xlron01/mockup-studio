/**
 * TransformProvider.js
 * Controls X, Y, Width, Height, Rotation properties.
 */
import { BaseProvider } from './BaseProvider.js';

export class TransformProvider extends BaseProvider {
    render() {
        this.element.innerHTML = ''; // Clear
        
        const header = document.createElement('div');
        header.className = 'section-label';
        header.textContent = 'Transform';
        this.element.appendChild(header);

        if (this.layers.length === 0) return;

        // X and Y
        this.element.appendChild(this.createInputRow('X', 'x', false, 'number'));
        this.element.appendChild(this.createInputRow('Y', 'y', false, 'number'));
        
        // Width and Height
        this.element.appendChild(this.createInputRow('W', 'width', false, 'number'));
        this.element.appendChild(this.createInputRow('H', 'height', false, 'number'));

        // Rotation
        this.element.appendChild(this.createInputRow('Rot', 'rotation', false, 'number'));
    }
}
