/**
 * Transform.js
 * Holds raw transform data (x, y, rotation, scaleX, scaleY) and computes the local Matrix3.
 */
import { Matrix3 } from './Matrix3.js';

export class Transform {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.rotation = 0; // in degrees
        this.scaleX = 1;
        this.scaleY = 1;
    }

    clone() {
        const t = new Transform();
        t.x = this.x;
        t.y = this.y;
        t.rotation = this.rotation;
        t.scaleX = this.scaleX;
        t.scaleY = this.scaleY;
        return t;
    }

    /**
     * Compute the local transformation matrix.
     */
    getMatrix() {
        const rad = this.rotation * (Math.PI / 180);
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);

        // Transformation sequence: Scale -> Rotate -> Translate
        const a = this.scaleX * cos;
        const b = this.scaleX * sin;
        const c = this.scaleY * -sin;
        const d = this.scaleY * cos;
        const tx = this.x;
        const ty = this.y;

        return new Matrix3(a, b, c, d, tx, ty);
    }
}
