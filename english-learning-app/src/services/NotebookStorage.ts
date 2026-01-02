// Notebook storage service for mistake/vocabulary notebook

import { NotebookWord, Vocabulary } from '../types/types';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/helpers';

class NotebookStorageService {
    /**
     * Get all notebook words
     */
    getAll(): NotebookWord[] {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.notebook);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading notebook:', error);
            return [];
        }
    }

    /**
     * Add a word to notebook
     */
    add(vocabulary: Vocabulary): NotebookWord {
        try {
            const notebook = this.getAll();

            // Check if word already exists
            const existing = notebook.find(w => w.word.toLowerCase() === vocabulary.word.toLowerCase());
            if (existing) {
                return existing;
            }

            const notebookWord: NotebookWord = {
                ...vocabulary,
                id: generateId(),
                addedAt: Date.now(),
                reviewCount: 0,
            };

            notebook.unshift(notebookWord);
            localStorage.setItem(STORAGE_KEYS.notebook, JSON.stringify(notebook));

            return notebookWord;
        } catch (error) {
            console.error('Error adding to notebook:', error);
            throw error;
        }
    }

    /**
     * Remove a word from notebook
     */
    remove(id: string): void {
        try {
            const notebook = this.getAll();
            const filtered = notebook.filter(word => word.id !== id);
            localStorage.setItem(STORAGE_KEYS.notebook, JSON.stringify(filtered));
        } catch (error) {
            console.error('Error removing from notebook:', error);
        }
    }

    /**
     * Update review count for a word
     */
    markReviewed(id: string): void {
        try {
            const notebook = this.getAll();
            const word = notebook.find(w => w.id === id);

            if (word) {
                word.reviewCount += 1;
                word.lastReviewed = Date.now();
                localStorage.setItem(STORAGE_KEYS.notebook, JSON.stringify(notebook));
            }
        } catch (error) {
            console.error('Error updating review count:', error);
        }
    }

    /**
     * Check if a word is in the notebook
     */
    contains(word: string): boolean {
        const notebook = this.getAll();
        return notebook.some(w => w.word.toLowerCase() === word.toLowerCase());
    }

    /**
     * Get words that need review (not reviewed recently)
     */
    getWordsForReview(limit: number = 10): NotebookWord[] {
        const notebook = this.getAll();
        const now = Date.now();
        const oneDayMs = 24 * 60 * 60 * 1000;

        // Sort by: never reviewed first, then by last reviewed (oldest first)
        const sorted = notebook.sort((a, b) => {
            if (!a.lastReviewed && !b.lastReviewed) return 0;
            if (!a.lastReviewed) return -1;
            if (!b.lastReviewed) return 1;
            return a.lastReviewed - b.lastReviewed;
        });

        // Filter words not reviewed in the last day
        const needReview = sorted.filter(word =>
            !word.lastReviewed || (now - word.lastReviewed) > oneDayMs
        );

        return needReview.slice(0, limit);
    }

    /**
     * Clear all notebook words
     */
    clearAll(): void {
        try {
            localStorage.removeItem(STORAGE_KEYS.notebook);
        } catch (error) {
            console.error('Error clearing notebook:', error);
        }
    }

    /**
     * Search notebook by keyword
     */
    search(keyword: string): NotebookWord[] {
        const notebook = this.getAll();
        const lowerKeyword = keyword.toLowerCase();

        return notebook.filter(word =>
            word.word.toLowerCase().includes(lowerKeyword) ||
            word.definition.toLowerCase().includes(lowerKeyword)
        );
    }
}

export const notebookStorage = new NotebookStorageService();
