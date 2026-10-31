/**
 * ToolbarController.js
 * Manages the floating toolbar for tool selection and canvas zoom actions.
 */
export class ToolbarController {
    constructor(eventBus, toolManager, viewport) {
        this.eventBus = eventBus;
        this.toolManager = toolManager;
        this.viewport = viewport;
        
        this.buttons = {
            move: document.getElementById('addFrameBtn'), // Wait, Move tool doesn't have a specific button in the current HTML. We should probably add one or map 'V' to move. 
            // The HTML has: addFrameBtn, addTextBtn, addRectBtn, addCircleBtn, addTriangleBtn, addLineBtn. 
            // For now, let's map them to what we have.
            rectangle: document.getElementById('addRectBtn'),
            circle: document.getElementById('addCircleBtn'),
            text: document.getElementById('addTextBtn')
        };

        this.bindEvents();
    }

    bindEvents() {
        if (this.buttons.rectangle) {
            this.buttons.rectangle.addEventListener('click', () => {
                this.toolManager.setActiveTool('rectangle');
            });
        }
        if (this.buttons.circle) {
            this.buttons.circle.addEventListener('click', () => {
                this.toolManager.setActiveTool('circle');
            });
        }
        if (this.buttons.text) {
            this.buttons.text.addEventListener('click', () => {
                this.toolManager.setActiveTool('text');
            });
        }

        // Listen to core state changes to update UI
        this.eventBus.on('tool:changed', (toolId) => {
            console.log('[Toolbar] Active tool changed to:', toolId);
            this.updateActiveButton(toolId);
        });
    }

    updateActiveButton(activeToolId) {
        Object.values(this.buttons).forEach(btn => {
            if (btn) btn.classList.remove('active');
        });

        const activeBtn = this.buttons[activeToolId];
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
}
