/**
 * StyleResolver.js
 * Phase 15.5: Resolves a layer's style to either a CSS variable (if bound) or a raw value.
 */
export class StyleResolver {
    constructor(styleManager) {
        this.styleManager = styleManager;
        this.usedVariables = new Map(); // Map of varName -> { value, type }
    }

    resolve(layer, prop) {
        if (!this.styleManager) {
            return layer.style[prop];
        }

        // Check if bound
        if (layer.boundStyles && layer.boundStyles[prop]) {
            const styleId = layer.boundStyles[prop];
            const style = this.styleManager.getStyle(styleId);
            
            if (style) {
                // Sanitize name for CSS variable
                let varName = `--${style.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
                // Ensure it doesn't end with a dash
                varName = varName.replace(/-+$/, '');
                
                // Track for inclusion in :root
                if (!this.usedVariables.has(varName)) {
                    this.usedVariables.set(varName, {
                        value: style.value,
                        type: style.type
                    });
                }
                
                return `var(${varName})`;
            }
        }

        // Fallback to raw resolved style
        return layer.getResolvedStyle(prop, this.styleManager);
    }

    getUsedVariables() {
        return this.usedVariables;
    }
}
