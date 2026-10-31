/**
 * Rect.js
 * Represents an Axis-Aligned Bounding Box (AABB) in 2D space.
 */
import { Vector2 } from './Vector2.js';

export class Rect {
    constructor(x = 0, y = 0, width = 0, height = 0) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    get minX() { return this.x; }
    get minY() { return this.y; }
    get maxX() { return this.x + this.width; }
    get maxY() { return this.y + this.height; }

    containsPoint(p) {
        return p.x >= this.minX && p.x <= this.maxX && p.y >= this.minY && p.y <= this.maxY;
    }

    intersects(other) {
        return !(this.maxX < other.minX || 
                 this.minX > other.maxX || 
                 this.maxY < other.minY || 
                 this.minY > other.maxY);
    }

    clone() {
        return new Rect(this.x, this.y, this.width, this.height);
    }
}
