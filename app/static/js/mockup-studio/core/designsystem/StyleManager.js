import { Style } from './Style.js';

export class StyleManager {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.styles = new Map(); // id -> Style
    }

    addStyle(style) {
        this.styles.set(style.id, style);
        this.eventBus.emit('style:added', style);
        this.eventBus.emit('style:changed', style);
    }

    getStyle(id) {
        return this.styles.get(id);
    }

    getAllStyles() {
        return Array.from(this.styles.values());
    }

    updateStyle(id, updates) {
        const style = this.styles.get(id);
        if (style) {
            Object.assign(style, updates);
            this.eventBus.emit('style:changed', style);
        }
    }

    removeStyle(id) {
        const style = this.styles.get(id);
        if (style) {
            this.styles.delete(id);
            this.eventBus.emit('style:removed', style);
            // Also triggers changed so tree traversal can clean up / mark dirty
            this.eventBus.emit('style:changed', style);
        }
    }
}
