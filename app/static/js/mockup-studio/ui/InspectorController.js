/**
 * InspectorController.js
 * The Right Sidebar (Dynamic Inspector) orchestrator.
 */
import { TransformProvider } from './providers/TransformProvider.js';
import { ShapeProvider } from './providers/ShapeProvider.js';
import { TextProvider } from './providers/TextProvider.js';
import { ConstraintsProvider } from './providers/ConstraintsProvider.js';
import { AutoLayoutProvider } from './providers/AutoLayoutProvider.js';
import { DesignSystemProvider } from './providers/DesignSystemProvider.js';
import { ComponentProvider } from './providers/ComponentProvider.js';
import { PrototypeProvider } from './providers/PrototypeProvider.js';

export class InspectorController {
    constructor(eventBus, appContext) {
        this.eventBus = eventBus;
        this.appContext = appContext;
        this.container = document.getElementById('sidebarRight');
        
        if (!this.container) {
            console.error('InspectorController: #sidebarRight not found.');
            return;
        }

        this.activeProviders = [];
        this.bindEvents();
    }

    bindEvents() {
        this.eventBus.on('selection:changed', (selectionIds) => {
            console.log('[Inspector] selection changed:', selectionIds);
            
            // Map IDs to actual Layer objects
            const layers = selectionIds.map(id => this.appContext.sceneGraph.findById(id)).filter(Boolean);
            this.updateProviders(layers);
        });

        this.eventBus.on('mode:changed', (newMode) => {
            this.appContext.mode = newMode;
            const layers = this.appContext.selection.map(id => this.appContext.sceneGraph.findById(id)).filter(Boolean);
            this.updateProviders(layers);
        });
    }

    clearProviders() {
        this.activeProviders.forEach(p => p.destroy());
        this.activeProviders = [];
        this.container.innerHTML = ''; // Clear existing static HTML based on Phase 8 plan
    }

    updateProviders(layers) {
        this.clearProviders();

        if (this.appContext.mode === 'prototype') {
            const protoProvider = new PrototypeProvider(this.appContext, this.container);
            protoProvider.update(layers);
            this.container.appendChild(protoProvider.element);
            this.activeProviders.push(protoProvider);
            return;
        }

        if (layers.length === 0) {
            // Render Local Styles when nothing is selected
            const dsProvider = new DesignSystemProvider(
                this.appContext.sceneGraph?.styleManager, 
                this.appContext.historyManager
            );
            this.container.appendChild(dsProvider.render());
            this.activeProviders.push({ destroy: () => dsProvider.element.remove() });
            return;
        }

        // Determine which providers to mount based on selection type
        // Transform is always present for any selection
        const transformProvider = new TransformProvider(this.appContext, this.container);
        transformProvider.update(layers);
        this.activeProviders.push(transformProvider);

        // Phase 14: Component Instance indicator (shown at TOP for Instances)
        const isInstance = layers.length === 1 && layers[0].sourceId != null;
        if (isInstance) {
            const compProvider = new ComponentProvider(
                this.appContext.sceneGraph,
                this.appContext.sceneGraph?.componentManager
            );
            compProvider.update(layers);
            this.container.appendChild(compProvider.element);
            this.activeProviders.push(compProvider);
        }

        // Check types
        const hasText = layers.some(l => l.type === 'TextLayer');
        const hasVector = layers.some(l => l.type === 'VectorLayer' || l.type === 'FrameLayer');
        const allText = layers.every(l => l.type === 'TextLayer');

        // Constraints
        const constraintsProvider = new ConstraintsProvider();
        if (constraintsProvider.canHandle(this.appContext.selection, this.appContext.sceneGraph)) {
            const div = document.createElement('div');
            this.container.appendChild(div);
            constraintsProvider.render(div, this.appContext);
            this.activeProviders.push({ destroy: () => div.remove() });
        }

        // Auto Layout
        const alProvider = new AutoLayoutProvider();
        if (alProvider.canHandle(this.appContext.selection, this.appContext.sceneGraph)) {
            const div = document.createElement('div');
            this.container.appendChild(div);
            alProvider.render(div, this.appContext);
            this.activeProviders.push({ destroy: () => div.remove() });
        }

        if (hasText || hasVector) {
            // Both Text and Vector have Fill/Stroke
            const shapeProvider = new ShapeProvider(this.appContext, this.container);
            shapeProvider.update(layers);
            this.activeProviders.push(shapeProvider);
        }

        if (allText) {
            // Only show text controls if all selected items are TextLayers
            const textProvider = new TextProvider(this.appContext, this.container);
            textProvider.update(layers);
            this.activeProviders.push(textProvider);
        }
    }
}
