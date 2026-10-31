/**
 * CanvasStyleResolver.js
 * Translates layer style properties into Canvas 2D API commands.
 * Isolated to keep rendering logic clean and allow future CSSStyleResolver.
 */
export class CanvasStyleResolver {
    
    /**
     * Applies basic styles (fill, stroke, opacity) to the context.
     * @param {CanvasRenderingContext2D} ctx 
     * @param {Layer} layer - The layer object
     * @param {StyleManager} styleManager - For resolving bound styles
     */
    applyStyles(ctx, layer, styleManager) {
        // Safe check for style object
        if (!layer || !layer.style) return;
        
        // Resolve using the Phase 13 getter
        const getVal = (prop) => layer.getResolvedStyle ? layer.getResolvedStyle(prop, styleManager) : layer.style[prop];

        const opacity = getVal('opacity');
        if (opacity !== undefined) {
            ctx.globalAlpha = opacity;
        }
        
        const mixBlendMode = getVal('mixBlendMode');
        if (mixBlendMode) {
            ctx.globalCompositeOperation = this._mapBlendMode(mixBlendMode);
        }

        const fill = getVal('fill');
        if (fill) {
            ctx.fillStyle = fill;
        }

        const stroke = getVal('stroke');
        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = getVal('strokeWidth') || 1;
        }
    }

    applyTextStyles(ctx, layer, styleManager) {
        this.applyStyles(ctx, layer, styleManager);
        
        // Safe check
        if (!layer || !layer.style) return;
        
        const getVal = (prop) => layer.getResolvedStyle ? layer.getResolvedStyle(prop, styleManager) : layer.style[prop];

        const fontSize = getVal('fontSize') || 14;
        const fontFamily = getVal('fontFamily') || 'sans-serif';
        const fontWeight = getVal('fontWeight') || 'normal';
        
        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        
        const textAlign = getVal('textAlign');
        if (textAlign) {
            ctx.textAlign = textAlign;
        }
        const verticalAlign = getVal('verticalAlign');
        if (verticalAlign) {
            ctx.textBaseline = verticalAlign;
        }
    }

    _mapBlendMode(mode) {
        // Figma blend modes to Canvas composite operations mapping
        const map = {
            'normal': 'source-over',
            'multiply': 'multiply',
            'screen': 'screen',
            'overlay': 'overlay',
            'darken': 'darken',
            'lighten': 'lighten',
            'color-dodge': 'color-dodge',
            'color-burn': 'color-burn',
            'hard-light': 'hard-light',
            'soft-light': 'soft-light',
            'difference': 'difference',
            'exclusion': 'exclusion'
        };
        return map[mode] || 'source-over';
    }
}
