// Multi-platform AI Translation Service
// Supports OpenAI, Claude, Gemini, and other platforms

import { TranslationConfig } from '../types/translationConfig';
import { Translation } from '../types/types';
import { splitIntoSentences } from '../utils/helpers';
import { TRANSLATION_SYSTEM_PROMPT, VOCABULARY_ANALYSIS_PROMPT } from '../config/platformPresets';

class MultiPlatformTranslationService {
    private config: TranslationConfig | null = null;

    /**
     * Set active translation configuration
     */
    setConfig(config: TranslationConfig | null) {
        this.config = config;
        if (config) {
            console.log(`🔄 切换翻译引擎: ${config.platform} - ${config.model}`);
        }
    }

    /**
     * Get current configuration
     */
    getConfig(): TranslationConfig | null {
        return this.config;
    }

    /**
     * Check if service is available
     */
    isAvailable(): boolean {
        return this.config !== null && this.config.apiKey.trim() !== '';
    }

    /**
     * Translate English text to Chinese
     */
    async translate(englishText: string): Promise<Translation[]> {
        if (!this.isAvailable() || !this.config) {
            throw new Error('Translation service not configured');
        }

        try {
            const sentences = splitIntoSentences(englishText);
            const validSentences = sentences.filter(s => s.trim());

            if (validSentences.length === 0) {
                return [];
            }

            console.log(`🌟 使用 ${this.config.platform} (${this.config.model}) 翻译 ${validSentences.length} 个句子...`);

            // Batch translate for efficiency
            const translations = await this.batchTranslate(validSentences);

            return validSentences.map((sentence, index) => ({
                english: sentence,
                chinese: translations[index] || sentence,
            }));

        } catch (error) {
            console.error('❌ Multi-platform translation error:', error);
            throw new Error(`翻译失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
    }

    /**
     * Batch translate multiple sentences with chunking for long texts
     */
    private async batchTranslate(sentences: string[]): Promise<string[]> {
        if (!this.config) throw new Error('No configuration');

        // Split into smaller chunks to avoid token limits and hanging
        const CHUNK_SIZE = 20;
        const chunks: string[][] = [];
        for (let i = 0; i < sentences.length; i += CHUNK_SIZE) {
            chunks.push(sentences.slice(i, i + CHUNK_SIZE));
        }

        console.log(`📦 将 ${sentences.length} 个句子切分为 ${chunks.length} 个区块处理...`);

        const allTranslations: string[] = [];

        // Process chunks sequentially to maintain order and respect rate limits
        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];
            console.log(`⏳ 正在翻译区块 ${i + 1}/${chunks.length}... (${chunk.length} 句)`);

            try {
                const numberedSentences = chunk
                    .map((s, idx) => `${idx + 1}. ${s}`)
                    .join('\n');

                const prompt = `${TRANSLATION_SYSTEM_PROMPT}\n\n英文原文：\n${numberedSentences}\n\n请开始翻译：`;

                const response = await this.callAPI(prompt);
                const chunkTranslations = this.parseBatchTranslationResponse(response, chunk.length);
                allTranslations.push(...chunkTranslations);

                console.log(`✅ 区块 ${i + 1} 翻译完成`);
            } catch (error) {
                console.error(`❌ 区块 ${i + 1} 翻译失败:`, error);
                // Fallback for this specific chunk: one by one translation
                try {
                    const fallbackTranslations = await this.translateOneByOne(chunk);
                    allTranslations.push(...fallbackTranslations);
                } catch (fallbackError) {
                    // Critical failure: use original English for this chunk
                    allTranslations.push(...chunk);
                }
            }

            // Small delay between chunks to avoid rate limiting
            if (i < chunks.length - 1) {
                await this.sleep(300);
            }
        }

        return allTranslations;
    }

    /**
     * Translate sentences one by one (fallback)
     */
    private async translateOneByOne(sentences: string[]): Promise<string[]> {
        console.log('⚠️ 使用逐句翻译模式...');
        const translations: string[] = [];

        for (let i = 0; i < sentences.length; i++) {
            try {
                const prompt = `请将以下英文翻译成自然、流畅的中文。只输出翻译结果，不要添加任何解释。\n\n英文：${sentences[i]}\n\n中文：`;
                const translation = await this.callAPI(prompt);
                translations.push(translation.trim());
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
     * Parse batch translation response
     */
    private parseBatchTranslationResponse(text: string, expectedCount: number): string[] {
        const lines = text.split('\n').filter(line => line.trim());
        const translations: string[] = [];

        for (const line of lines) {
            // Match pattern: "1. 翻译内容" or just "翻译内容"
            const match = line.match(/^\d+\.\s*(.+)$/);
            if (match) {
                translations.push(match[1].trim());
            } else if (line.trim() && !line.match(/^(请|翻译|英文|中文|原文)/)) {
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
     * Translate vocabulary word with detailed explanation
     */
    async translateVocabulary(word: string, context?: string): Promise<{
        word: string;
        phonetic: string;
        partOfSpeech: string;
        definition: string;
        example: string;
    }> {
        if (!this.isAvailable() || !this.config) {
            throw new Error('Translation service not configured');
        }

        try {
            const prompt = VOCABULARY_ANALYSIS_PROMPT(word, context);
            const response = await this.callAPI(prompt);

            // Extract JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                return data;
            }

            throw new Error('Invalid response format');

        } catch (error) {
            console.error('❌ Vocabulary translation error:', error);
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
     * Call AI API based on platform
     */
    private async callAPI(prompt: string): Promise<string> {
        if (!this.config) throw new Error('No configuration');

        const { platform, apiKey, apiUrl, model, extraFields } = this.config;

        // Build request based on platform
        switch (platform) {
            case 'Google Gemini':
                return await this.callGeminiAPI(prompt, apiKey, model);

            case 'Claude':
                return await this.callClaudeAPI(prompt, apiKey, apiUrl, model, extraFields);

            case 'OpenAI':
            case 'SiliconFlow':
            case 'OpenRouter':
            case 'Grok':
            case 'DeepSeek':
            case 'Custom':
                return await this.callOpenAICompatibleAPI(prompt, apiKey, apiUrl, model, extraFields);

            case 'Volcengine':
                return await this.callVolcengineAPI(prompt, apiKey, model, extraFields);

            default:
                throw new Error(`Unsupported platform: ${platform}`);
        }
    }

    /**
     * Call Google Gemini API
     */
    private async callGeminiAPI(prompt: string, apiKey: string, model: string): Promise<string> {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.3,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 8192,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }

    /**
     * Call Claude API
     */
    private async callClaudeAPI(
        prompt: string,
        apiKey: string,
        apiUrl: string,
        model: string,
        extraFields: Record<string, string>
    ): Promise<string> {
        const url = `${apiUrl}/messages`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': extraFields.anthropicVersion || '2023-06-01'
            },
            body: JSON.stringify({
                model: model,
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 4096
            })
        });

        if (!response.ok) {
            throw new Error(`Claude API error: ${response.status}`);
        }

        const data = await response.json();
        return data.content[0].text;
    }

    /**
     * Call OpenAI-compatible API
     */
    private async callOpenAICompatibleAPI(
        prompt: string,
        apiKey: string,
        apiUrl: string,
        model: string,
        extraFields: Record<string, string>
    ): Promise<string> {
        const url = `${apiUrl}/chat/completions`;

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };

        // Add platform-specific headers
        if (extraFields.siteUrl) {
            headers['HTTP-Referer'] = extraFields.siteUrl;
        }
        if (extraFields.siteName) {
            headers['X-Title'] = extraFields.siteName;
        }

        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                model: model,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.3
            })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    /**
     * Call Volcengine API
     */
    private async callVolcengineAPI(
        prompt: string,
        apiKey: string,
        model: string,
        extraFields: Record<string, string>
    ): Promise<string> {
        const endpointId = extraFields.endpointId || model;
        const region = extraFields.region || 'cn-beijing';
        const url = `https://ark.${region}.volces.com/api/v3/chat/completions`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: endpointId,
                messages: [{ role: 'user', content: prompt }]
            })
        });

        if (!response.ok) {
            throw new Error(`Volcengine API error: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    /**
     * Sleep utility
     */
    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

export const multiPlatformTranslationService = new MultiPlatformTranslationService();
