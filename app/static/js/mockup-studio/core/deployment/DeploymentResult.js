/**
 * DeploymentResult.js
 * Phase 17: Data model for the result of a deployment operation.
 */
export class DeploymentResult {
    /**
     * @param {object} opts
     * @param {boolean} opts.success
     * @param {string} [opts.url]           - Live URL (for Vercel etc.)
     * @param {object} [opts.files]         - files map for ZIP (filename -> content string)
     * @param {string} [opts.providerId]
     * @param {string} [opts.error]
     */
    constructor({ success, url = null, files = null, providerId = '', error = null } = {}) {
        this.success = success;
        this.url = url;
        this.files = files;
        this.providerId = providerId;
        this.error = error;
        this.timestamp = new Date().toISOString();
    }
}
