// Translation Configuration Storage Manager
import { TranslationConfig } from '../types/translationConfig';

const STORAGE_KEY = 'translationConfigs';
const ACTIVE_CONFIG_KEY = 'activeTranslationConfigId';

class TranslationConfigStorage {
    /**
     * Get all saved configurations
     */
    getAll(): TranslationConfig[] {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading translation configs:', error);
            return [];
        }
    }

    /**
     * Save a configuration
     */
    save(config: TranslationConfig): void {
        const configs = this.getAll();
        const existingIndex = configs.findIndex(c => c.id === config.id);

        if (existingIndex >= 0) {
            configs[existingIndex] = config;
        } else {
            configs.push(config);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    }

    /**
     * Delete a configuration
     */
    delete(id: string): void {
        const configs = this.getAll().filter(c => c.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));

        // If deleted config was active, clear active config
        if (this.getActiveConfigId() === id) {
            this.setActiveConfigId(null);
        }
    }

    /**
     * Get active configuration ID
     */
    getActiveConfigId(): string | null {
        return localStorage.getItem(ACTIVE_CONFIG_KEY);
    }

    /**
     * Set active configuration ID
     */
    setActiveConfigId(id: string | null): void {
        if (id) {
            localStorage.setItem(ACTIVE_CONFIG_KEY, id);
        } else {
            localStorage.removeItem(ACTIVE_CONFIG_KEY);
        }
    }

    /**
     * Get active configuration
     */
    getActiveConfig(): TranslationConfig | null {
        const activeId = this.getActiveConfigId();
        if (!activeId) return null;

        const configs = this.getAll();
        return configs.find(c => c.id === activeId) || null;
    }

    /**
     * Get configuration by ID
     */
    getById(id: string): TranslationConfig | null {
        const configs = this.getAll();
        return configs.find(c => c.id === id) || null;
    }

    /**
     * Clear all configurations
     */
    clearAll(): void {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(ACTIVE_CONFIG_KEY);
    }
}

export const translationConfigStorage = new TranslationConfigStorage();
