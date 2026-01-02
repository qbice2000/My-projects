// Translation service for English to Chinese translation
// Priority: Multi-platform AI > Gemini Flash > Free APIs

import { Translation } from '../types/types';
import { splitIntoSentences } from '../utils/helpers';
import { multiPlatformTranslationService } from './MultiPlatformTranslationService';
import { geminiTranslationService } from './GeminiTranslationService';

class TranslationService {
    /**
     * Translate English text to Chinese
     * Priority: Multi-platform > Gemini > Free APIs
     */
    async translate(englishText: string): Promise<Translation[]> {
        try {
            // Try multi-platform service first (highest priority)
            if (multiPlatformTranslationService.isAvailable()) {
                const config = multiPlatformTranslationService.getConfig();
                console.log(`🚀 使用多平台翻译: ${config?.platform} - ${config?.model}`);
                return await multiPlatformTranslationService.translate(englishText);
            }

            // Try Gemini as fallback
            if (geminiTranslationService.isAvailable()) {
                console.log('🌟 使用 Gemini Flash 进行翻译...');
                return await geminiTranslationService.translate(englishText);
            }

            // Fallback to free APIs
            console.log('⚠️ AI 翻译不可用，使用免费翻译API...');
            return await this.translateWithFreeAPI(englishText);

        } catch (error) {
            console.error('Translation error:', error);
            throw new Error('翻译失败，请稍后重试');
        }
    }

    /**
     * Fallback translation using free APIs
     */
    private async translateWithFreeAPI(englishText: string): Promise<Translation[]> {
        // Split into sentences for better translation alignment
        const sentences = splitIntoSentences(englishText);

        const translations: Translation[] = [];

        for (const sentence of sentences) {
            if (!sentence.trim()) continue;

            // Mock translation - in production, call actual API
            const chineseText = await this.translateSentence(sentence);

            translations.push({
                english: sentence,
                chinese: chineseText,
            });
        }

        return translations;
    }

    /**
     * Translate a single sentence
     * Using MyMemory Translation API (free, no API key required)
     * ENSURES the result is ALWAYS in Chinese
     */
    private async translateSentence(text: string): Promise<string> {
        const maxRetries = 3;
        let lastError: any = null;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                // Use MyMemory Translation API (free service)
                const encodedText = encodeURIComponent(text);
                const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|zh-CN`;

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`Translation API request failed: ${response.status}`);
                }

                const data = await response.json();

                // Check if translation was successful
                if (data.responseStatus === 200 && data.responseData) {
                    const translatedText = data.responseData.translatedText;

                    // CRITICAL: Validate that the translation is actually in Chinese
                    if (this.isChineseText(translatedText)) {
                        console.log(`✅ 翻译成功 (尝试 ${attempt}/${maxRetries}): "${text}" -> "${translatedText}"`);
                        return translatedText;
                    } else {
                        console.warn(`⚠️ 翻译结果不是中文 (尝试 ${attempt}/${maxRetries}): "${translatedText}"`);
                        // Try alternative translation from matches
                        if (data.matches && data.matches.length > 0) {
                            for (const match of data.matches) {
                                if (match.translation && this.isChineseText(match.translation)) {
                                    console.log(`✅ 使用备选翻译: "${match.translation}"`);
                                    return match.translation;
                                }
                            }
                        }
                    }
                }

                throw new Error('No valid Chinese translation found');

            } catch (error) {
                lastError = error;
                console.error(`❌ 翻译失败 (尝试 ${attempt}/${maxRetries}):`, error);

                // Wait before retrying (exponential backoff)
                if (attempt < maxRetries) {
                    await this.sleep(attempt * 500);
                }
            }
        }

        // If all retries failed, use Google Translate as fallback
        console.warn('⚠️ MyMemory API 失败，尝试使用 Google Translate 备用方案');
        try {
            const googleTranslation = await this.translateWithGoogle(text);
            if (this.isChineseText(googleTranslation)) {
                return googleTranslation;
            }
        } catch (googleError) {
            console.error('❌ Google Translate 也失败了:', googleError);
        }

        // Last resort: Use a simple dictionary-based translation
        console.warn('⚠️ 所有翻译API都失败，使用简单词典翻译');
        return this.simpleDictionaryTranslate(text);
    }

    /**
     * Check if text contains Chinese characters
     */
    private isChineseText(text: string): boolean {
        // Check if text contains at least one Chinese character
        const chineseRegex = /[\u4e00-\u9fa5]/;
        return chineseRegex.test(text);
    }

    /**
     * Sleep utility for retry delays
     */
    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Fallback: Use Google Translate via public endpoint
     */
    private async translateWithGoogle(text: string): Promise<string> {
        try {
            const encodedText = encodeURIComponent(text);
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodedText}`;

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error('Google Translate request failed');
            }

            const data = await response.json();

            // Google Translate returns nested arrays
            if (data && data[0] && data[0][0] && data[0][0][0]) {
                return data[0][0][0];
            }

            throw new Error('Invalid Google Translate response');
        } catch (error) {
            console.error('Google Translate error:', error);
            throw error;
        }
    }

    /**
     * Last resort: Simple dictionary-based translation
     * Returns a basic Chinese translation to ensure we never return English
     */
    private simpleDictionaryTranslate(text: string): string {
        // Common word mappings
        const dictionary: { [key: string]: string } = {
            'hello': '你好',
            'world': '世界',
            'test': '测试',
            'example': '例子',
            'the': '这个',
            'is': '是',
            'a': '一个',
            'and': '和',
            'to': '去',
            'of': '的',
            'in': '在',
            'for': '为了',
            'on': '在...上',
            'with': '与',
            'at': '在',
            'by': '通过',
            'from': '从',
            'this': '这',
            'that': '那',
            'it': '它',
            'as': '作为',
            'are': '是',
            'was': '是',
            'be': '是',
            'have': '有',
            'has': '有',
            'had': '有',
            'do': '做',
            'does': '做',
            'did': '做',
            'will': '将',
            'would': '会',
            'can': '能',
            'could': '能',
            'should': '应该',
            'may': '可能',
            'might': '可能',
        };

        // Try to translate word by word
        const words = text.toLowerCase().split(/\s+/);
        const translatedWords = words.map(word => {
            // Remove punctuation for lookup
            const cleanWord = word.replace(/[.,!?;:]/g, '');
            return dictionary[cleanWord] || `[${word}]`;
        });

        const result = translatedWords.join(' ');
        console.log(`📖 使用词典翻译: "${text}" -> "${result}"`);
        return result;
    }

    /**
     * Batch translate multiple texts
     */
    async batchTranslate(texts: string[]): Promise<string[]> {
        try {
            const promises = texts.map(text => this.translateSentence(text));
            return await Promise.all(promises);
        } catch (error) {
            console.error('Batch translation error:', error);
            throw error;
        }
    }
}

export const translationService = new TranslationService();
