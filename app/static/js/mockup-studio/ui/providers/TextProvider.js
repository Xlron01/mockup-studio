/**
 * TextProvider.js
 * Controls Text content, Font Family, Font Size properties.
 */
import { BaseProvider } from './BaseProvider.js';

export class TextProvider extends BaseProvider {
    render() {
        this.element.innerHTML = ''; // Clear
        
        const header = document.createElement('div');
        header.className = 'section-label';
        header.textContent = 'Typography';
        this.element.appendChild(header);

        if (this.layers.length === 0) return;

        // Text Content
        this.element.appendChild(this.createInputRow('Content', 'text', false, 'text'));
        
        // Font Family
        this.element.appendChild(this.createInputRow('Font', 'fontFamily', true, 'text'));
        
        // Font Size
        this.element.appendChild(this.createInputRow('Size', 'fontSize', true, 'number'));
        
        // Font Weight
        this.element.appendChild(this.createInputRow('Weight', 'fontWeight', true, 'text'));
        
        // Alignment
        this.element.appendChild(this.createInputRow('Align', 'textAlign', true, 'text'));
    }
}
