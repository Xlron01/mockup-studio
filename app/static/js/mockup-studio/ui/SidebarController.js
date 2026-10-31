/**
 * SidebarController.js
 * Left sidebar orchestrator. Delegates to LayerTreeController.
 */
import { LayerTreeController } from './layer-tree/LayerTreeController.js';

export class SidebarController {
    constructor(eventBus, appContext) {
        this.eventBus = eventBus;
        this.appContext = appContext;

        // Delegate Layer Tree to the dedicated controller
        this.layerTree = new LayerTreeController(eventBus, appContext);
    }
}
