/**
 * BaseDeploymentProvider.js
 * Phase 17: Abstract interface that all deployment providers must implement.
 */
export class BaseDeploymentProvider {
    get id() {
        throw new Error('BaseDeploymentProvider: subclass must implement getter id');
    }

    get displayName() {
        throw new Error('BaseDeploymentProvider: subclass must implement getter displayName');
    }

    /**
     * Deploy the given ExportResult.
     * @param {import('../export/ExportResult.js').ExportResult} exportResult
     * @param {object} options - Provider-specific options
     * @returns {Promise<import('./DeploymentResult.js').DeploymentResult>}
     */
    async deploy(exportResult, options = {}) {
        throw new Error(`BaseDeploymentProvider: subclass "${this.id}" must implement deploy()`);
    }
}
