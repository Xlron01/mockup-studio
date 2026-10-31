import { ZipExportProvider } from './providers/ZipExportProvider.js';
import { VercelProvider } from './providers/VercelProvider.js';

/**
 * DeploymentEngine.js
 * Phase 17: Orchestrates the export → deploy pipeline.
 *
 * Usage:
 *   const engine = new DeploymentEngine(codeExportEngine);
 *   engine.registerProvider(new ZipExportProvider());
 *   engine.registerProvider(new VercelProvider());
 *
 *   const result = await engine.deploy(frame, 'zip');
 *   const result = await engine.deploy(frame, 'vercel', { mock: true });
 */
export class DeploymentEngine {
    constructor(codeExportEngine) {
        this.codeExportEngine = codeExportEngine;
        /** @type {Map<string, import('./providers/BaseDeploymentProvider.js').BaseDeploymentProvider>} */
        this.providers = new Map();

        // Register built-in providers
        this.registerProvider(new ZipExportProvider());
        this.registerProvider(new VercelProvider());
    }

    /**
     * Register a deployment provider.
     * @param {import('./providers/BaseDeploymentProvider.js').BaseDeploymentProvider} provider
     */
    registerProvider(provider) {
        this.providers.set(provider.id, provider);
    }

    /**
     * Get all registered providers (for UI menus).
     * @returns {Array<{id:string, displayName:string}>}
     */
    getAvailableProviders() {
        return Array.from(this.providers.values()).map(p => ({
            id: p.id,
            displayName: p.displayName,
        }));
    }

    /**
     * Export `frame` and deploy via the named provider.
     * @param {import('../document/Layer.js').Layer} frame
     * @param {string} providerId
     * @param {object} [options]
     * @returns {Promise<import('./DeploymentResult.js').DeploymentResult>}
     */
    async deploy(frame, providerId, options = {}) {
        const provider = this.providers.get(providerId);
        if (!provider) {
            throw new Error(`DeploymentEngine: no provider registered for id "${providerId}"`);
        }

        // Step 1: Export frame to HTML/CSS
        const exportResult = this.codeExportEngine.exportFrame(frame);

        // Step 2: Hand off to provider
        return await provider.deploy(exportResult, options);
    }
}
