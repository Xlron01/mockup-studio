/**
 * Matrix3.js
 * A 3x3 matrix for 2D affine transformations (translation, rotation, scale).
 * Used for converting local coordinates to world coordinates.
 * Stored internally as a 9-element array in column-major order or just named properties for simplicity.
 * We'll use a simpler flat 6-element structure (a, b, c, d, tx, ty) common in 2D APIs like Canvas and SVG.
 * 
 * | a  c  tx |
 * | b  d  ty |
 * | 0  0  1  |
 */
import { Vector2 } from './Vector2.js';

export class Matrix3 {
    constructor(a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0) {
        this.a = a;
        this.b = b;
        this.c = c;
        this.d = d;
        this.tx = tx;
        this.ty = ty;
    }

    static identity() {
        return new Matrix3(1, 0, 0, 1, 0, 0);
    }

    multiply(m) {
        return new Matrix3(
            this.a * m.a + this.c * m.b,
            this.b * m.a + this.d * m.b,
            this.a * m.c + this.c * m.d,
            this.b * m.c + this.d * m.d,
            this.a * m.tx + this.c * m.ty + this.tx,
            this.b * m.tx + this.d * m.ty + this.ty
        );
    }

    invert() {
        const det = this.a * this.d - this.b * this.c;
        if (det === 0) return null; // Non-invertible

        return new Matrix3(
             this.d / det,
            -this.b / det,
            -this.c / det,
             this.a / det,
            (this.c * this.ty - this.d * this.tx) / det,
            (this.b * this.tx - this.a * this.ty) / det
        );
    }

    transformPoint(v) {
        return new Vector2(
            this.a * v.x + this.c * v.y + this.tx,
            this.b * v.x + this.d * v.y + this.ty
        );
    }
}
