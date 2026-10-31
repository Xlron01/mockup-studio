/**
 * ApplicationContext.js
 * Dependency Injection / Service Container.
 * Holds singletons and services so they don't have to tightly couple.
 */
export class ApplicationContext {
    constructor() {
        this.services = new Map();
    }

    /**
     * Register a service instance.
     * @param {string} name 
     * @param {any} instance 
     */
    register(name, instance) {
        if (this.services.has(name)) {
            console.warn(`Service '${name}' is already registered and will be overwritten.`);
        }
        this.services.set(name, instance);
    }

    /**
     * Resolve a service by name.
     * @param {string} name 
     * @returns {any}
     * @throws Error if service is not found
     */
    resolve(name) {
        if (!this.services.has(name)) {
            throw new Error(`Service '${name}' not found in ApplicationContext.`);
        }
        return this.services.get(name);
    }
}
