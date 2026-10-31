import { BaseDeploymentProvider } from './BaseDeploymentProvider.js';
import { DeploymentResult } from '../DeploymentResult.js';

/**
 * ZipExportProvider.js
 * Phase 17: Packages HTML/CSS into a virtual ZIP for Dev Handoff download.
 *
 * In a browser environment this would use JSZip to produce a downloadable Blob.
 * Here we produce a structured `files` map that represents the ZIP contents,
 * keeping the architecture testable without a DOM.
 */
export class ZipExportProvider extends BaseDeploymentProvider {
    get id() { return 'zip'; }
    get displayName() { return 'Export as ZIP'; }

    async deploy(exportResult, options = {}) {
        try {
            const { projectName = 'mockup-studio-export' } = options;

            // Build the virtual file map (filename → content)
            const files = {
                'index.html': exportResult.html,
                'styles.css': exportResult.css,
            };

            // Include any assets (images, svgs) from the export
            if (exportResult.assets && exportResult.assets.size > 0) {
                for (const [filename, content] of exportResult.assets.entries()) {
                    files[`assets/${filename}`] = content;
                }
            }

            return new DeploymentResult({
                success: true,
                files,
                providerId: this.id,
                url: null, // ZIP has no live URL
            });
        } catch (err) {
            return new DeploymentResult({
                success: false,
                providerId: this.id,
                error: err.message,
            });
        }
    }
}
