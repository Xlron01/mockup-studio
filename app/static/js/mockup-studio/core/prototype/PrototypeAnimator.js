import { PrototypeAnimation } from './PrototypeLink.js';

/**
 * PrototypeAnimator.js
 * Phase 15: Handles transitions between frames in Preview Mode.
 */
export class PrototypeAnimator {
    constructor(sceneGraph, renderer) {
        this.sceneGraph = sceneGraph;
        this.renderer = renderer;
        this.isAnimating = false;
        
        // State for DISSOLVE animation
        this.animationState = null;
    }

    /**
     * Animates transition from currentFrame to destinationFrame
     * @param {string} currentFrameId 
     * @param {string} destinationFrameId 
     * @param {string} animationType 
     * @param {number} duration 
     * @param {function} onComplete 
     */
    animate(currentFrameId, destinationFrameId, animationType, duration, onComplete) {
        if (this.isAnimating) return; // Prevent overlapping animations
        
        if (animationType === PrototypeAnimation.INSTANT || duration <= 0) {
            onComplete();
            return;
        }

        this.isAnimating = true;

        if (animationType === PrototypeAnimation.DISSOLVE) {
            this._runDissolve(currentFrameId, destinationFrameId, duration, onComplete);
        } else {
            // Fallback for unsupported animations
            console.warn(`Animation ${animationType} not fully implemented yet.`);
            onComplete();
            this.isAnimating = false;
        }
    }

    _runDissolve(currentFrameId, destinationFrameId, duration, onComplete) {
        const startTime = performance.now();
        
        const tick = (now) => {
            const elapsed = now - startTime;
            let progress = elapsed / duration;
            
            if (progress >= 1.0) {
                progress = 1.0;
                this.animationState = null;
                this.isAnimating = false;
                onComplete();
                // Request final render
                this.renderer.render();
                return;
            }

            this.animationState = {
                type: PrototypeAnimation.DISSOLVE,
                progress: progress,
                currentFrameId,
                destinationFrameId
            };

            // Force render during animation
            this.renderer.render();
            requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    }
}
