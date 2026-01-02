// Gemini-powered translation service for high-quality translations
// Uses Google's Gemini Flash model for fast, accurate translations

import { GoogleGenerativeAI } from '@google/generative-ai';
import { Translation } from '../types/types';
import { splitIntoSentences } from '../utils/helpers';

class GeminiTranslationService {
    private genAI: GoogleGenerativeAI | null = null;
    private model: any = null;
    private isInitialized = false;

    constructor() {
        this.initialize();
    }

    /**
     * Initialize Gemini API
     */
    private initialize() {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

        if (!apiKey || apiKey === 'your_api_key_here' || apiKey.trim() === '') {
            console.warn('⚠️ Gemini API key not configured. Translation quality will be limited.');
            this.isInitialized = false;
            return;
        }

        try {
            this.genAI = new GoogleGenerativeAI(apiKey);
            this.model = this.genAI.getGenerativeModel({
                model: 'gemini-2.0-flash-exp',
                generationConfig: {
                    temperature: 0.3, // Lower temperature for more consistent translations
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 8192,
                }
            });
            this.isInitialized = true;
            console.log('✅ Gemini Translation Service initialized successfully!');
        } catch (error) {
            console.error('❌ Failed to initialize Gemini:', error);
            this.isInitialized = false;
        }
    }

    /**
     * Check if Gemini is available
     */
    isAvailable(): boolean {
        return this.isInitialized && this.model !== null;
    }

    /**
     * Translate English text to Chinese using Gemini
     */
    async translate(englishText: string): Promise<Translation[]> {
        if (!this.isAvailable()) {
            throw new Error('Gemini API is not available. Please configure your API key in .env file.');
        }

        try {
            // Split into sentences for better translation alignment
            const sentences = splitIntoSentences(englishText);
            const validSentences = sentences.filter(s => s.trim());

            if (validSentences.length === 0) {
                return [];
            }

            console.log(`🌟 使用 Gemini Flash 翻译 ${validSentences.length} 个句子...`);

            // Batch translate for efficiency
            const translations = await this.batchTranslate(validSentences);

            return validSentences.map((sentence, index) => ({
                english: sentence,
                chinese: translations[index] || sentence,
            }));

        } catch (error) {
            console.error('❌ Gemini translation error:', error);
            throw new Error('翻译失败，请检查API配置或稍后重试');
        }
    }

    /**
     * Batch translate multiple sentences
     * More efficient than translating one by one
     */
    private async batchTranslate(sentences: string[]): Promise<string[]> {
        try {
            // Create a structured prompt for batch translation
            const prompt = this.createBatchTranslationPrompt(sentences);

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Parse the response
            return this.parseBatchTranslationResponse(text, sentences.length);

        } catch (error) {
            console.error('❌ Batch translation error:', error);
            // Fallback: translate one by one
            return await this.translateOneByOne(sentences);
        }
    }

    /**
     * Create a prompt for batch translation
     */
    private createBatchTranslationPrompt(sentences: string[]): string {
        const numberedSentences = sentences
            .map((s, i) => `${i + 1}. ${s}`)
            .join('\n');

        return `你是一个专业的英译中翻译专家。请将以下英文句子翻译成自然、流畅的中文。

要求：
1. 翻译要准确、自然、符合中文表达习惯
2. 保持原文的语气和风格
3. 每个句子单独翻译，按序号输出
4. 只输出翻译结果，不要添加任何解释或注释
5. 输出格式：每行一个翻译，格式为 "序号. 中文翻译"

英文原文：
${numberedSentences}

请开始翻译：`;
    }

    /**
     * Parse batch translation response
     */
    private parseBatchTranslationResponse(text: string, expectedCount: number): string[] {
        const lines = text.split('\n').filter(line => line.trim());
        const translations: string[] = [];

        for (const line of lines) {
            // Match pattern: "1. 翻译内容" or "1. 翻译内容" or just "翻译内容"
            const match = line.match(/^\d+\.\s*(.+)$/);
            if (match) {
                translations.push(match[1].trim());
            } else if (line.trim() && !line.match(/^(请|翻译|英文|中文|原文)/)) {
                // If no number, but looks like a translation
                translations.push(line.trim());
            }
        }

        // Ensure we have the right number of translations
        while (translations.length < expectedCount) {
            translations.push('[翻译失败]');
        }

        return translations.slice(0, expectedCount);
    }

    /**
     * Fallback: Translate sentences one by one
     */
    private async translateOneByOne(sentences: string[]): Promise<string[]> {
        console.log('⚠️ 使用逐句翻译模式...');
        const translations: string[] = [];

        for (let i = 0; i < sentences.length; i++) {
            try {
                const translation = await this.translateSingle(sentences[i]);
                translations.push(translation);
                console.log(`✅ [${i + 1}/${sentences.length}] "${sentences[i]}" -> "${translation}"`);

                // Small delay to avoid rate limiting
                if (i < sentences.length - 1) {
                    await this.sleep(200);
                }
            } catch (error) {
                console.error(`❌ Failed to translate sentence ${i + 1}:`, error);
                translations.push(sentences[i]); // Fallback to original
            }
        }

        return translations;
    }

    /**
     * Translate a single sentence
     */
    private async translateSingle(sentence: string): Promise<string> {
        const prompt = `请将以下英文翻译成自然、流畅的中文。只输出翻译结果，不要添加任何解释。

英文：${sentence}

中文：`;

        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    }

    /**
     * Translate vocabulary word with detailed explanation
     * Used for vocabulary extraction
     */
    async translateVocabulary(word: string, context?: string): Promise<{
        word: string;
        phonetic: string;
        partOfSpeech: string;
        definition: string;
        example: string;
    }> {
        if (!this.isAvailable()) {
            throw new Error('Gemini API is not available');
        }

        try {
            const prompt = context
                ? `请分析以下英文单词，并提供详细的中文解释。

单词：${word}
上下文：${context}

请按以下JSON格式输出（只输出JSON，不要其他内容）：
{
  "word": "${word}",
  "phonetic": "音标",
  "partOfSpeech": "词性（如：n. / v. / adj. 等）",
  "definition": "中文释义（简洁准确）",
  "example": "英文例句（使用该单词）"
}`
                : `请分析以下英文单词，并提供详细的中文解释。

单词：${word}

请按以下JSON格式输出（只输出JSON，不要其他内容）：
{
  "word": "${word}",
  "phonetic": "音标",
  "partOfSpeech": "词性（如：n. / v. / adj. 等）",
  "definition": "中文释义（简洁准确）",
  "example": "英文例句（使用该单词）"
}`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text().trim();

            // Extract JSON from response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                return data;
            }

            throw new Error('Invalid response format');

        } catch (error) {
            console.error('❌ Vocabulary translation error:', error);
            // Return basic fallback
            return {
                word: word,
                phonetic: '',
                partOfSpeech: 'n.',
                definition: word,
                example: ''
            };
        }
    }

    /**
     * Sleep utility
     */
    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

export const geminiTranslationService = new GeminiTranslationService();
