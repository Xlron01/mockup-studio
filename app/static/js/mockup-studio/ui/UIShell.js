/**
 * UIShell.js
 * The main entry point for the UI layer. Bootstraps the DOM controllers
 * and connects them to the Core engines.
 */
import { ToolbarController } from './ToolbarController.js';
import { SidebarController } from './SidebarController.js';
import { InspectorController } from './InspectorController.js';
import { CanvasOverlayController } from './CanvasOverlayController.js';

export class UIShell {
    constructor(appContext) {
        this.appContext = appContext;
        this.eventBus = appContext.eventBus;
        
        // Find DOM Elements (Progressive Enhancement approach)
        this.canvasContainer = document.getElementById('canvasOuter'); // the wrapper
        this.canvasElement = document.getElementById('canvas');
        
        if (!this.canvasElement) {
            console.error("UIShell: Cannot find <div id='canvas'> in the DOM.");
            return;
        }

        // Initialize Controllers
        this.toolbar = new ToolbarController(this.eventBus, appContext.toolManager, appContext.viewport);
        this.sidebar = new SidebarController(this.eventBus, appContext);
        this.inspector = new InspectorController(this.eventBus, appContext);
        this.canvasOverlay = new CanvasOverlayController(this.eventBus, this.canvasContainer, appContext.viewport);

        this.setupResizeObserver();
    }

    setupResizeObserver() {
        // We observe the canvasContainer to dynamically adjust the canvas resolution
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                this.handleResize(entry.contentRect.width, entry.contentRect.height);
            }
        });

        resizeObserver.observe(this.canvasContainer);
    }

    handleResize(width, height) {
        if (!width || !height) return;

        const dpr = window.devicePixelRatio || 1;
        
        // Since we are using an empty div #canvas in HTML, we should actually be adjusting a <canvas> element.
        // Wait, mockup_studio.html has: <div id="canvas">. We need an actual <canvas> element.
        // If the core RendererPipeline creates it or expects it, we need to pass it.
        // For now, assume this.canvasElement is an actual HTMLCanvasElement or we create one inside it.
        
        // If #canvas is a div, let's create or find the actual canvas tag inside
        let canvasTag = this.canvasElement.querySelector('canvas');
        if (!canvasTag) {
            canvasTag = document.createElement('canvas');
            this.canvasElement.appendChild(canvasTag);
            // Connect to pipeline if necessary (done in app.js usually)
            this.appContext.canvasElement = canvasTag;
        }

        canvasTag.style.width = `${width}px`;
        canvasTag.style.height = `${height}px`;
        canvasTag.width = width * dpr;
        canvasTag.height = height * dpr;

        // Note: The context scaling is usually done inside the RendererPipeline
        // right before drawing, or here. Let's let the RendererPipeline handle scale based on DPR,
        // or we can set it if we have the context.
        const ctx = canvasTag.getContext('2d');
        if (ctx) {
            ctx.setTransform(1, 0, 0, 1, 0, 0); // reset
            ctx.scale(dpr, dpr);
        }

        // Notify core to redraw
        if (this.appContext.evaluationEngine) {
            // Force redraw logic will be triggered by viewport size change if viewport uses it
            // Or directly tell renderer
            if (this.appContext.evaluationEngine.renderer) {
                // dirty flag everything or just redraw
                this.appContext.evaluationEngine.update(); // If we marked things dirty
            }
        }
        
        console.log(`[UIShell] Resized canvas to ${width}x${height} (DPR: ${dpr})`);
    }
}
