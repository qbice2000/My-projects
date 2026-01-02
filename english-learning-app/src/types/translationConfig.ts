// AI Translation Configuration Types

export interface TranslationConfig {
    id: string;
    name: string;
    platform: string;
    apiKey: string;
    apiUrl: string;
    model: string;
    extraFields: Record<string, string>;
}

export interface PlatformPreset {
    apiUrl: string;
    models: string[];
    authType: 'bearer' | 'api-key' | 'query-param' | 'custom';
    extraFields: ExtraField[];
}

export interface ExtraField {
    name: string;
    label: string;
    value: string;
}

export type TranslationPlatform =
    | 'OpenAI'
    | 'Claude'
    | 'Google Gemini'
    | 'SiliconFlow'
    | 'Volcengine'
    | 'OpenRouter'
    | 'Grok'
    | 'DeepSeek'
    | 'Custom';
