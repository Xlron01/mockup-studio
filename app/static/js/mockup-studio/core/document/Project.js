import { Page } from './Page.js';

/**
 * Project.js
 * The absolute Root object containing pages, assets, styles, and variables.
 */
export class Project {
    constructor(name = 'Untitled Project') {
        this.id = crypto.randomUUID();
        this.name = name;
        
        this.pages = [];
        this.activePageId = null;

        // Future systems
        this.assets = new Map();
        this.variables = new Map();
        this.styles = new Map();
    }

    addPage(page) {
        if (!(page instanceof Page)) {
            throw new Error('Can only add Page instances to Project.');
        }
        this.pages.push(page);
        if (!this.activePageId) {
            this.activePageId = page.id;
        }
    }

    removePage(pageId) {
        this.pages = this.pages.filter(p => p.id !== pageId);
        if (this.activePageId === pageId) {
            this.activePageId = this.pages.length > 0 ? this.pages[0].id : null;
        }
    }

    getActivePage() {
        return this.pages.find(p => p.id === this.activePageId) || null;
    }
}
