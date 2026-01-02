// Platform presets for translation services
import { PlatformPreset, TranslationPlatform } from '../types/translationConfig';

export const PLATFORM_PRESETS: Record<TranslationPlatform, PlatformPreset> = {
    'OpenAI': {
        apiUrl: 'https://api.openai.com/v1',
        models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
        authType: 'bearer',
        extraFields: []
    },
    'Claude': {
        apiUrl: 'https://api.anthropic.com/v1',
        models: ['claude-sonnet-4-20250514', 'claude-opus-4-20250514', 'claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022'],
        authType: 'api-key',
        extraFields: [
            { name: 'anthropicVersion', label: 'API Version', value: '2023-06-01' }
        ]
    },
    'Google Gemini': {
        apiUrl: 'https://generativelanguage.googleapis.com/v1beta',
        models: ['gemini-2.0-flash-exp', 'gemini-1.5-pro', 'gemini-1.5-flash'],
        authType: 'query-param',
        extraFields: []
    },
    'SiliconFlow': {
        apiUrl: 'https://api.siliconflow.cn/v1',
        models: ['deepseek-ai/DeepSeek-V3', 'Qwen/Qwen2.5-72B-Instruct', 'THUDM/glm-4-9b-chat', '01-ai/Yi-Lightning'],
        authType: 'bearer',
        extraFields: []
    },
    'Volcengine': {
        apiUrl: 'https://ark.cn-beijing.volces.com/api/v3',
        models: [],
        authType: 'custom',
        extraFields: [
            { name: 'endpointId', label: 'Endpoint ID', value: '' },
            { name: 'region', label: 'Region', value: 'cn-beijing' }
        ]
    },
    'OpenRouter': {
        apiUrl: 'https://openrouter.ai/api/v1',
        models: [
            'anthropic/claude-sonnet-4',
            'openai/gpt-4o',
            'google/gemini-2.0-flash-exp',
            'meta-llama/llama-3.3-70b-instruct',
            'deepseek/deepseek-chat'
        ],
        authType: 'bearer',
        extraFields: [
            { name: 'siteUrl', label: 'Site URL (Optional)', value: '' },
            { name: 'siteName', label: 'Site Name (Optional)', value: '' }
        ]
    },
    'Grok': {
        apiUrl: 'https://api.x.ai/v1',
        models: ['grok-beta', 'grok-vision-beta'],
        authType: 'bearer',
        extraFields: []
    },
    'DeepSeek': {
        apiUrl: 'https://api.deepseek.com/v1',
        models: ['deepseek-chat', 'deepseek-reasoner'],
        authType: 'bearer',
        extraFields: []
    },
    'Custom': {
        apiUrl: '',
        models: [],
        authType: 'bearer',
        extraFields: []
    }
};

// Translation-specific system prompts for different platforms
export const TRANSLATION_SYSTEM_PROMPT = `你是一个专业的英译中翻译专家。请将用户提供的英文翻译成自然、流畅的中文。

要求：
1. 翻译要准确、自然、符合中文表达习惯
2. 保持原文的语气和风格
3. 只输出翻译结果，不要添加任何解释或注释
4. 如果输入包含多个句子，请按顺序逐句翻译，每句翻译占一行`;

export const VOCABULARY_ANALYSIS_PROMPT = (word: string, context?: string) => {
    const basePrompt = `请分析以下英文单词，并提供详细的中文解释。`;
    const contextPart = context ? `\n\n单词：${word}\n上下文：${context}` : `\n\n单词：${word}`;

    return `${basePrompt}${contextPart}\n\n请按以下JSON格式输出（只输出JSON，不要其他内容）：
{
  "word": "${word}",
  "phonetic": "音标（使用国际音标）",
  "partOfSpeech": "词性（如：n. / v. / adj. 等）",
  "definition": "中文释义（简洁准确）",
  "example": "英文例句（使用该单词）"
}`;
};
