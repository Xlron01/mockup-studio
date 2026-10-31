import { BaseDeploymentProvider } from './BaseDeploymentProvider.js';
import { DeploymentResult } from '../DeploymentResult.js';

/**
 * VercelProvider.js
 * Phase 17: Publishes HTML/CSS to Vercel via their Deployments API.
 *
 * In production, this would POST to https://api.vercel.com/v13/deployments
 * with a Bearer token and file contents.
 *
 * In this mock, we simulate the API latency and return a realistic
 * deployment URL so the architecture can be wired end-to-end without
 * real credentials. Swap `_mockDeploy` for a real `fetch` call when ready.
 */
export class VercelProvider extends BaseDeploymentProvider {
    get id() { return 'vercel'; }
    get displayName() { return 'Publish to Vercel'; }

    /**
     * @param {object} options
     * @param {string} [options.token]        - Vercel Bearer token (required in production)
     * @param {string} [options.projectName]  - Vercel project name / slug
     * @param {boolean} [options.mock=true]   - Use mock instead of real API
     */
    async deploy(exportResult, options = {}) {
        const { token, projectName = 'mockup-studio', mock = true } = options;

        try {
            if (mock) {
                return await this._mockDeploy(exportResult, projectName);
            }

            // ── Real Vercel API (wired up when token is available) ──────────
            if (!token) {
                throw new Error('VercelProvider: a Vercel API token is required for live deployment.');
            }
            return await this._realDeploy(exportResult, { token, projectName });

        } catch (err) {
            return new DeploymentResult({
                success: false,
                providerId: this.id,
                error: err.message,
            });
        }
    }

    // ─── Mock Implementation ─────────────────────────────────────────────────

    async _mockDeploy(exportResult, projectName) {
        // Simulate network latency (50–150ms)
        await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));

        const deployId = Math.random().toString(36).slice(2, 10);
        const slug = projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-');
        const url = `https://${slug}-${deployId}.vercel.app`;

        return new DeploymentResult({
            success: true,
            providerId: this.id,
            url,
            files: {
                'index.html': exportResult.html,
                'styles.css': exportResult.css,
            },
        });
    }

    // ─── Real API Implementation (stub, completes the architecture) ──────────

    async _realDeploy(exportResult, { token, projectName }) {
        const payload = {
            name: projectName,
            files: [
                {
                    file: 'index.html',
                    data: exportResult.html,
                    encoding: 'utf-8',
                },
                {
                    file: 'styles.css',
                    data: exportResult.css,
                    encoding: 'utf-8',
                },
            ],
            projectSettings: {
                framework: null, // static site
            },
        };

        const response = await fetch('https://api.vercel.com/v13/deployments', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const body = await response.text();
            throw new Error(`Vercel API error ${response.status}: ${body}`);
        }

        const data = await response.json();
        const url = `https://${data.url}`;

        return new DeploymentResult({
            success: true,
            providerId: this.id,
            url,
        });
    }
}
