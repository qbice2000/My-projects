// Utility helper functions

/**
 * Validate YouTube URL and extract video ID
 */
export const extractYouTubeId = (url: string): string | null => {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
        /youtube\.com\/embed\/([^&\n?#]+)/,
        /youtube\.com\/v\/([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            return match[1];
        }
    }

    return null;
};

/**
 * Validate if a string is a valid YouTube URL
 */
export const isValidYouTubeUrl = (url: string): boolean => {
    return extractYouTubeId(url) !== null;
};

/**
 * Format date for display
 */
export const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
};

/**
 * Format relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
};

/**
 * Generate unique ID
 */
export const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Calculate word difficulty based on length and complexity
 * This is a simple heuristic - can be enhanced with word frequency databases
 */
export const calculateWordDifficulty = (word: string): number => {
    const length = word.length;

    // Basic difficulty based on length
    if (length <= 4) return 2;
    if (length <= 6) return 4;
    if (length <= 8) return 6;
    if (length <= 10) return 7;
    return 8;
};

/**
 * Check if a word should be included in vocabulary list
 * Filters out common words and very simple words
 */
export const shouldIncludeWord = (word: string): boolean => {
    const commonWords = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be',
        'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
        'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that',
        'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me',
        'him', 'her', 'us', 'them', 'my', 'your', 'his', 'its', 'our', 'their',
    ]);

    const normalized = word.toLowerCase().replace(/[^a-z]/g, '');

    // Filter out common words and very short words
    if (commonWords.has(normalized) || normalized.length < 4) {
        return false;
    }

    return true;
};

/**
 * Split text into sentences
 */
export const splitIntoSentences = (text: string): string[] => {
    return text
        .split(/[.!?]+/)
        .map(s => s.trim())
        .filter(s => s.length > 0);
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
};
