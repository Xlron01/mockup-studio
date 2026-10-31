/**
 * ExportResult.js
 * Phase 15.5: Data model for the output of CodeExportEngine.
 */
export class ExportResult {
    constructor({ html = '', css = '', assets = new Map() } = {}) {
        this.html = html;
        this.css = css;
        this.assets = assets; // Map of filename -> dataURL or blob
    }
}
