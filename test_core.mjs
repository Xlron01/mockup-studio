import { ApplicationContext } from './app/static/js/mockup-studio/core/di/ApplicationContext.js';
import { EventBus } from './app/static/js/mockup-studio/core/events/EventBus.js';
import { Project } from './app/static/js/mockup-studio/core/document/Project.js';
import { Page } from './app/static/js/mockup-studio/core/document/Page.js';
import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { Command } from './app/static/js/mockup-studio/core/history/Command.js';
import { HistoryManager } from './app/static/js/mockup-studio/core/history/HistoryManager.js';

console.log("=== Testing Core Architecture (Phase 0) ===");

try {
    // 1. Dependency Injection & Event Bus
    const context = new ApplicationContext();
    const eventBus = new EventBus();
    
    context.register('EventBus', eventBus);
    
    const resolvedBus = context.resolve('EventBus');
    if (resolvedBus !== eventBus) throw new Error("DI failed");
    console.log("✅ DI & Event Bus initialized.");

    // 2. Project Hierarchy
    const project = new Project("My Startup Design");
    const page1 = new Page(null, "Landing Page");
    const page2 = new Page(null, "Dashboard");

    project.addPage(page1);
    project.addPage(page2);

    const frame = new Layer(null, 'Frame');
    const textLayer = new Layer(null, 'Text');
    
    frame.addChild(textLayer);
    page1.addLayer(frame);

    if (project.pages.length !== 2) throw new Error("Project didn't add pages");
    if (page1.children[0] !== frame) throw new Error("Page didn't add frame");
    if (frame.children[0] !== textLayer) throw new Error("Frame didn't add text");
    if (textLayer.parent !== frame) throw new Error("Layer parent not set");
    console.log("✅ Project -> Page -> Layer hierarchy works.");

    // 3. History Engine & Event Bus integration
    class MockMoveCommand extends Command {
        constructor(layer, newX) {
            super();
            this.layer = layer;
            this.oldX = layer.transform.x;
            this.newX = newX;
        }
        execute() { this.layer.transform.x = this.newX; }
        undo() { this.layer.transform.x = this.oldX; }
    }

    const history = new HistoryManager(resolvedBus);
    context.register('HistoryManager', history);

    let eventFired = false;
    resolvedBus.on('HistoryChanged', (data) => {
        eventFired = true;
    });

    const moveCmd = new MockMoveCommand(textLayer, 500);
    history.execute(moveCmd);

    if (textLayer.transform.x !== 500) throw new Error("Execute failed");
    if (!eventFired) throw new Error("EventBus didn't fire HistoryChanged");
    
    history.undo();
    if (textLayer.transform.x !== 0) throw new Error("Undo failed");

    history.redo();
    if (textLayer.transform.x !== 500) throw new Error("Redo failed");

    console.log("✅ Command Pattern, History Manager, and Event Bus integration works.");
    
    console.log("ALL PHASE 0 TESTS PASSED!");

} catch (err) {
    console.error("❌ TEST FAILED:", err);
    process.exit(1);
}
