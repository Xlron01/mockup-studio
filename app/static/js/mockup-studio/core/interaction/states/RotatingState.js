import { State } from '../State.js';

export class RotatingState extends State {
    onEnter(context) {
        console.log('[RotatingState] Entered');
        context.setCursor('alias'); // Temporary cursor
    }
}
