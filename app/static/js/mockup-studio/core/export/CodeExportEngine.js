import { DOMTreeBuilder } from './DOMTreeBuilder.js';
import { HTMLCSSGenerator } from './generators/HTMLCSSGenerator.js';
import { ExportResult } from './ExportResult.js';

/**
 * CodeExportEngine.js
 * Phase 15.5: Main entry point for the export system.
 */
export class CodeExportEngine {
    constructor(styleManager) {
        this.styleManager = styleManager;
    }

    exportFrame(frame) {
        // 1. Build Logical DOM Tree
        const builder = new DOMTreeBuilder(this.styleManager);
        const domTree = builder.build(frame, true); // true = isRoot

        // 2. Get Variables
        const variablesMap = builder.getUsedVariables();

        // 3. Generate HTML & CSS
        const { html, css } = HTMLCSSGenerator.generate(domTree, variablesMap);

        // 4. Return Result
        return new ExportResult({ html, css });
    }
}
