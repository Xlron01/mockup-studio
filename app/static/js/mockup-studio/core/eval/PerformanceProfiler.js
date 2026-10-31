/**
 * PerformanceProfiler.js
 * Tracks execution metrics for geometry and rendering loops.
 */
export class PerformanceProfiler {
    constructor() {
        this.counters = {
            matricesUpdated: 0,
            boundsUpdated: 0,
            layersEvaluated: 0,
            hitTests: 0,
            renderCalls: 0,
            cacheHits: 0,
            cacheMisses: 0
        };
        this.timings = {
            geometry: 0,
            renderer: 0,
            selection: 0
        };
    }

    resetCounters() {
        for (const key in this.counters) {
            this.counters[key] = 0;
        }
    }

    resetTimings() {
        for (const key in this.timings) {
            this.timings[key] = 0;
        }
    }

    increment(counter, value = 1) {
        if (this.counters[counter] !== undefined) {
            this.counters[counter] += value;
        }
    }

    recordTime(system, durationMs) {
        if (this.timings[system] !== undefined) {
            this.timings[system] += durationMs;
        }
    }

    printReport() {
        console.log(`[Profiler] Evaluated: ${this.counters.layersEvaluated} layers`);
        console.log(`[Profiler] Mat Updates: ${this.counters.matricesUpdated} | Bounds Updates: ${this.counters.boundsUpdated}`);
        console.log(`[Profiler] Cache Hits: ${this.counters.cacheHits} | Cache Misses: ${this.counters.cacheMisses}`);
        console.log(`[Profiler] Hit Tests: ${this.counters.hitTests} | Render Calls: ${this.counters.renderCalls}`);
        console.log(`[Profiler Timings] Geo: ${this.timings.geometry.toFixed(2)}ms | Render: ${this.timings.renderer.toFixed(2)}ms`);
    }
}

// Global Singleton for easy tracking everywhere without tight coupling
export const profiler = new PerformanceProfiler();
