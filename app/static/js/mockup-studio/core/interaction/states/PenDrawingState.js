import { State } from '../State.js';

export class PenDrawingState extends State {
    onEnter(context) {
        console.log('[PenDrawingState] Entered');
        context.setCursor('crosshair');
    }
}
