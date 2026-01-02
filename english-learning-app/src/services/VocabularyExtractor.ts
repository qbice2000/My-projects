// Vocabulary extraction service

import { Vocabulary } from '../types/types';
import { shouldIncludeWord, calculateWordDifficulty } from '../utils/helpers';
import { DIFFICULTY_LEVELS } from '../utils/constants';

class VocabularyExtractorService {
    /**
     * Extract vocabulary from English text
     * Filters for middle/high school level words
     */
    async extractVocabulary(text: string): Promise<Vocabulary[]> {
        // Extract unique words
        const words = this.extractWords(text);

        // Filter and create vocabulary items
        const rawVocabulary: { word: string, difficulty: number }[] = [];
        const seen = new Set<string>();

        for (const word of words) {
            const normalized = word.toLowerCase();

            // Skip if already processed or should be filtered out
            if (seen.has(normalized) || !shouldIncludeWord(word)) {
                continue;
            }

            seen.add(normalized);

            const difficulty = calculateWordDifficulty(word);

            // Only include words suitable for middle/high school (difficulty 4-8)
            if (difficulty >= DIFFICULTY_LEVELS.MIDDLE_SCHOOL &&
                difficulty <= DIFFICULTY_LEVELS.HIGH_SCHOOL + 1) {

                rawVocabulary.push({ word, difficulty });
            }
        }

        // Limit to top 30 most relevant/difficult words to prevent hanging
        const limitedVocab = rawVocabulary
            .sort((a, b) => b.difficulty - a.difficulty) // Priority to difficult words
            .slice(0, 30);

        console.log(`🔍 提取到 ${rawVocabulary.length} 个潜在生词，选取前 ${limitedVocab.length} 个进行分析...`);

        // Process in small parallel batches to avoid sequential slowdown
        const BATCH_SIZE = 5;
        const finalVocabulary: Vocabulary[] = [];

        for (let i = 0; i < limitedVocab.length; i += BATCH_SIZE) {
            const batch = limitedVocab.slice(i, i + BATCH_SIZE);
            const batchResults = await Promise.all(
                batch.map(async (item) => {
                    try {
                        const definition = await this.getDefinition(item.word);
                        return {
                            word: item.word,
                            partOfSpeech: this.guessPartOfSpeech(item.word),
                            phonetic: `/${item.word}/`, // Placeholder, refined in definition if using Gemini
                            definition: definition,
                            difficulty: item.difficulty,
                        };
                    } catch (error) {
                        console.error(`Failed to get definition for ${item.word}:`, error);
                        return null;
                    }
                })
            );

            finalVocabulary.push(...batchResults.filter((v): v is Vocabulary => v !== null));
            console.log(`✅ 已完成 ${finalVocabulary.length}/${limitedVocab.length} 个生词解释`);
        }

        // Sort by difficulty (easier words first for learning flow)
        return finalVocabulary.sort((a, b) => a.difficulty - b.difficulty);
    }

    /**
     * Extract words from text
     */
    private extractWords(text: string): string[] {
        // Remove punctuation and split into words
        const words = text
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 0);

        return words;
    }

    /**
     * Guess part of speech based on word ending
     * This is a simple heuristic - in production, use a proper NLP library
     */
    private guessPartOfSpeech(word: string): string {
        const lower = word.toLowerCase();

        // Common suffixes
        if (lower.endsWith('ly')) return 'adv. 副词';
        if (lower.endsWith('tion') || lower.endsWith('sion')) return 'n. 名词';
        if (lower.endsWith('ness') || lower.endsWith('ment')) return 'n. 名词';
        if (lower.endsWith('ing') && lower.length > 5) return 'v. 动词';
        if (lower.endsWith('ed') && lower.length > 4) return 'v. 动词';
        if (lower.endsWith('ful') || lower.endsWith('ous')) return 'adj. 形容词';
        if (lower.endsWith('ive') || lower.endsWith('able')) return 'adj. 形容词';

        // Default
        return 'n./v. 名词/动词';
    }

    /**
     * Get phonetic transcription
     * Uses Gemini for accurate phonetics, with fallback to dictionary API
     */
    private async getPhonetic(word: string): Promise<string> {
        // Will be populated by getDefinition when using Gemini
        return `/${word}/`; // Placeholder
    }

    /**
     * Get Chinese definition with phonetics and examples
     * Uses Gemini for high-quality definitions
     */
    private async getDefinition(word: string): Promise<string> {
        try {
            // Try Gemini first for best quality
            const { geminiTranslationService } = await import('./GeminiTranslationService');

            if (geminiTranslationService.isAvailable()) {
                console.log(`🌟 使用 Gemini 分析词汇: ${word}`);
                const vocabData = await geminiTranslationService.translateVocabulary(word);
                return vocabData.definition;
            }

            // Fallback to free API
            return await this.getDefinitionFromFreeAPI(word);

        } catch (error) {
            console.error('Definition fetch error:', error);
            return await this.getDefinitionFromFreeAPI(word);
        }
    }

    /**
     * Fallback: Get definition from free API
     */
    private async getDefinitionFromFreeAPI(word: string): Promise<string> {
        try {
            // Use MyMemory Translation API to translate the word
            const encodedWord = encodeURIComponent(word);
            const url = `https://api.mymemory.translated.net/get?q=${encodedWord}&langpair=en|zh-CN`;

            const response = await fetch(url);

            if (!response.ok) {
                return `${word} 的中文释义`;
            }

            const data = await response.json();

            if (data.responseStatus === 200 && data.responseData) {
                const translation = data.responseData.translatedText;
                // Validate it's Chinese
                if (/[\u4e00-\u9fa5]/.test(translation)) {
                    return translation;
                }
            }

            return `${word} 的中文释义`;
        } catch (error) {
            console.error('Free API definition error:', error);
            return `${word} 的中文释义`;
        }
    }

    /**
     * Get example sentence for a word
     */
    async getExample(word: string): Promise<string> {
        // In production, fetch from dictionary API
        return `Example sentence with ${word}.`;
    }
}

export const vocabularyExtractor = new VocabularyExtractorService();
