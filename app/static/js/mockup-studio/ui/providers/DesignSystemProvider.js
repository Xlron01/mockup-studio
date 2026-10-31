export class DesignSystemProvider {
    constructor(styleManager, historyManager) {
        this.styleManager = styleManager;
        this.historyManager = historyManager;
        this.element = document.createElement('div');
        this.element.className = 'provider-section design-system-provider';
        
        // Ensure UI updates if a style changes via undo/redo or anywhere else
        if (this.styleManager && this.styleManager.eventBus) {
            this.styleManager.eventBus.on('style:changed', () => this.render());
            this.styleManager.eventBus.on('style:added', () => this.render());
            this.styleManager.eventBus.on('style:removed', () => this.render());
        }
    }

    render() {
        this.element.innerHTML = `
            <div class="provider-header">
                <h3>Local Styles</h3>
                <button class="btn-icon btn-add-style" title="Add Color Style">+</button>
            </div>
            <div class="styles-list"></div>
        `;

        const listEl = this.element.querySelector('.styles-list');
        const styles = this.styleManager ? this.styleManager.getAllStyles() : [];

        if (styles.length === 0) {
            listEl.innerHTML = `<div class="empty-state">No local styles yet</div>`;
        } else {
            styles.forEach(style => {
                const row = document.createElement('div');
                row.className = 'style-row';
                
                // Extremely basic representation
                row.innerHTML = `
                    <div class="style-preview" style="background: ${style.type === 'COLOR' ? style.value : '#ccc'}"></div>
                    <div class="style-info">
                        <span class="style-name">${style.name}</span>
                        <span class="style-val">${style.value}</span>
                    </div>
                `;
                
                // Allow edit on click
                row.addEventListener('click', () => {
                    const newVal = prompt('Enter new color value (e.g. #FF0000):', style.value);
                    if (newVal !== null) {
                        // Normally would use a ChangeStyleCommand
                        this.styleManager.updateStyle(style.id, { value: newVal });
                        // Add to history manager later, keeping it simple for now
                    }
                });

                listEl.appendChild(row);
            });
        }

        const addBtn = this.element.querySelector('.btn-add-style');
        addBtn.addEventListener('click', () => {
            const name = prompt('Style name:', 'Primary Color');
            const val = prompt('Style color:', '#0055FF');
            if (name && val) {
                // Dynamically import Style class
                import('../../core/designsystem/Style.js').then(({ Style }) => {
                    const newStyle = new Style(undefined, name, 'COLOR', val);
                    this.styleManager.addStyle(newStyle);
                });
            }
        });

        return this.element;
    }
}
