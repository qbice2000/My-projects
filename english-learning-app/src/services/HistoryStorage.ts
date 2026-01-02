// History storage service using LocalStorage

import { HistoryItem } from '../types/types';
import { STORAGE_KEYS } from '../utils/constants';

class HistoryStorageService {
    /**
     * Get all history items
     */
    getAll(): HistoryItem[] {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.history);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading history:', error);
            return [];
        }
    }

    /**
     * Add a new history item
     */
    add(item: HistoryItem): void {
        try {
            const history = this.getAll();
            history.unshift(item); // Add to beginning

            // Keep only last 50 items to prevent storage overflow
            const trimmed = history.slice(0, 50);

            localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(trimmed));
        } catch (error) {
            console.error('Error saving history:', error);
        }
    }

    /**
     * Get a specific history item by ID
     */
    getById(id: string): HistoryItem | null {
        const history = this.getAll();
        return history.find(item => item.id === id) || null;
    }

    /**
     * Delete a history item
     */
    delete(id: string): void {
        try {
            const history = this.getAll();
            const filtered = history.filter(item => item.id !== id);
            localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(filtered));
        } catch (error) {
            console.error('Error deleting history:', error);
        }
    }

    /**
     * Clear all history
     */
    clearAll(): void {
        try {
            localStorage.removeItem(STORAGE_KEYS.history);
        } catch (error) {
            console.error('Error clearing history:', error);
        }
    }

    /**
     * Search history by keyword
     */
    search(keyword: string): HistoryItem[] {
        const history = this.getAll();
        const lowerKeyword = keyword.toLowerCase();

        return history.filter(item =>
            item.originalText.toLowerCase().includes(lowerKeyword) ||
            item.videoInfo?.title.toLowerCase().includes(lowerKeyword)
        );
    }
}

export const historyStorage = new HistoryStorageService();
