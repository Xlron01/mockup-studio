import { State } from '../State.js';
import { ResizeLayerCommand } from '../../history/commands/ResizeLayerCommand.js';

export class ResizingState extends State {
    onEnter(context) {
        // intentData comes from PressingState: { handleId: 'se' }
        this.handleId = context.intentData?.handleId;
        
        const selectedIds = context.selection.getSelectedIds();
        this.layer = context.sceneGraph.findById(selectedIds[0]);
        
        if (!this.layer || !this.handleId) {
            // Failsafe
            return 'cancel';
        }

        // Setup cursor based on handle
        const cursors = {
            'nw': 'nwse-resize', 'se': 'nwse-resize',
            'ne': 'nesw-resize', 'sw': 'nesw-resize',
            'n': 'ns-resize', 's': 'ns-resize',
            'e': 'ew-resize', 'w': 'ew-resize'
        };
        context.setCursor(cursors[this.handleId] || 'crosshair');

        // Store initial values for calculating deltas and for cancellation
        this.initialBounds = {
            x: this.layer.transform.x,
            y: this.layer.transform.y,
            width: this.layer.width,
            height: this.layer.height
        };
    }

    onPointerMove(context, event) {
        // We calculate world delta relative to the press start position.
        // Wait, PressingState stored the press pos in context.lastPointerDownEvent
        const startWorld = context.lastPointerDownEvent.worldPosition;
        const currentWorld = event.worldPosition;
        
        const dx = currentWorld.x - startWorld.x;
        const dy = currentWorld.y - startWorld.y;

        const b = { ...this.initialBounds };

        // Apply delta based on which handle is being dragged
        if (this.handleId.includes('e')) b.width += dx;
        if (this.handleId.includes('w')) {
            b.x += dx;
            b.width -= dx;
        }
        if (this.handleId.includes('s')) b.height += dy;
        if (this.handleId.includes('n')) {
            b.y += dy;
            b.height -= dy;
        }

        // Prevent negative dimensions
        if (b.width < 1) b.width = 1;
        if (b.height < 1) b.height = 1;

        // Apply changes
        this.layer.transform.x = b.x;
        this.layer.transform.y = b.y;
        this.layer.width = b.width;
        this.layer.height = b.height;
        this.layer.markTransformDirty();

        context.evaluationEngine.scheduleUpdate();
        return null;
    }

    onPointerUp(context, event) {
        if (this.layer) {
            const finalBounds = {
                x: this.layer.transform.x,
                y: this.layer.transform.y,
                width: this.layer.width,
                height: this.layer.height
            };
            
            // Revert changes silently because the command execution will apply them again
            this.layer.transform.x = this.initialBounds.x;
            this.layer.transform.y = this.initialBounds.y;
            this.layer.width = this.initialBounds.width;
            this.layer.height = this.initialBounds.height;
            
            const command = new ResizeLayerCommand(this.layer.id, this.initialBounds, finalBounds);
            context.commandManager.push(command);
        }
        return 'pointerUp';
    }

    onCancel(context) {
        // Revert
        if (this.layer) {
            this.layer.transform.x = this.initialBounds.x;
            this.layer.transform.y = this.initialBounds.y;
            this.layer.width = this.initialBounds.width;
            this.layer.height = this.initialBounds.height;
            this.layer.markTransformDirty();
            context.evaluationEngine.scheduleUpdate();
        }
        return 'cancel';
    }
}
