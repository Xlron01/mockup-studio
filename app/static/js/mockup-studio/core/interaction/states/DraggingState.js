import { State } from '../State.js';
import { SnapEngine } from '../../geometry/SnapEngine.js';

export class DraggingState extends State {
    onEnter(context) {
        context.setCursor('move');

        this.selectedLayers = context.selection.getSelectedIds()
            .map(id => context.sceneGraph.findById(id))
            .filter(l => l);

        // Store initial transforms for cancellation
        this.initialTransforms = this.selectedLayers.map(l => l.transform.clone());

        // ── Phase 10: pre-compute snap candidates once at drag-start ──
        this.snapEngine = new SnapEngine();
        const movingIds = this.selectedLayers.map(l => l.id);
        this.snapEngine.buildCandidates(context.sceneGraph, movingIds);
    }

    onPointerMove(context, event) {
        const prevWorld = context.lastPointerEvent.worldPosition;
        const currentWorld = event.worldPosition;

        const worldDeltaX = currentWorld.x - prevWorld.x;
        const worldDeltaY = currentWorld.y - prevWorld.y;

        // Apply delta tentatively, then snap
        for (const layer of this.selectedLayers) {
            const t = layer.transform;

            // Compute what the bounds *would* be after the raw delta
            const candidateBounds = {
                x:      t.x + worldDeltaX,
                y:      t.y + worldDeltaY,
                width:  t.width  ?? layer.width  ?? 0,
                height: t.height ?? layer.height ?? 0,
            };

            // Ask SnapEngine for corrected bounds (pure data, no EventBus)
            const { snappedBounds, activeGuides } = this.snapEngine.calculateSnap(candidateBounds);

            t.x = snappedBounds.x;
            t.y = snappedBounds.y;
            layer.markTransformDirty();

            // DraggingState owns the emit — SnapEngine knows nothing about EventBus
            context.eventBus.emit('guides:update', activeGuides);
        }

        context.evaluationEngine.scheduleUpdate();
        return null;
    }

    onPointerUp(context, event) {
        // Clear snap guides on release
        context.eventBus.emit('guides:update', []);
        // Inspector update happens here (not during drag) per Phase 10 decision
        context.eventBus.emit('selection:changed', this.selectedLayers.map(l => l.id));
        // In a real implementation, we would create a MoveCommand and push to history here.
        return 'pointerUp';
    }

    onCancel(context) {
        // Revert changes
        for (let i = 0; i < this.selectedLayers.length; i++) {
            this.selectedLayers[i].transform = this.initialTransforms[i].clone();
            this.selectedLayers[i].markTransformDirty();
        }
        context.eventBus.emit('guides:update', []);
        context.evaluationEngine.scheduleUpdate();
        return 'cancel';
    }
}
