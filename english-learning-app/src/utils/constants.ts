// Application constants

// Color scheme - Hearthstone inspired
export const COLORS = {
    primary: '#D4AF37', // Gold
    secondary: '#8B4513', // Saddle Brown
    accent: '#FFD700', // Bright Gold
    warning: '#CD5C5C', // Indian Red
    background: '#2C1810', // Dark Brown
    surface: '#3E2723', // Dark Wood
    cardBg: '#5D4037', // Wood Brown
    text: {
        primary: '#FFF8DC', // Cornsilk
        secondary: '#D4A574', // Tan
        light: '#FFFFFF',
        gold: '#FFD700',
    },
    gradient: {
        primary: 'linear-gradient(135deg, #D4AF37 0%, #8B6914 100%)', // Gold gradient
        secondary: 'linear-gradient(135deg, #8B4513 0%, #5D4037 100%)', // Brown gradient
        success: 'linear-gradient(135deg, #228B22 0%, #006400 100%)', // Green gradient
        card: 'linear-gradient(135deg, #6B4423 0%, #3E2723 100%)', // Card gradient
        legendary: 'linear-gradient(135deg, #FF8C00 0%, #FF4500 100%)', // Legendary orange
    },
    border: {
        gold: '#D4AF37',
        bronze: '#CD7F32',
        silver: '#C0C0C0',
    },
};

// Font sizes - readable and game-like
export const FONT_SIZES = {
    small: '16px',
    medium: '20px',
    large: '24px',
    xlarge: '32px',
    xxlarge: '40px',
    title: '48px',
};

// Spacing
export const SPACING = {
    xs: '8px',
    sm: '12px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
};

// Animation durations
export const ANIMATIONS = {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
};

// LocalStorage keys
export const STORAGE_KEYS = {
    history: 'english_learning_history',
    notebook: 'english_learning_notebook',
    settings: 'english_learning_settings',
};

// API endpoints (to be configured by user)
export const API_CONFIG = {
    youtubeApiKey: '', // User needs to provide
    translationApiKey: '', // User needs to provide
    youtubeApiUrl: 'https://www.googleapis.com/youtube/v3',
};

// Minimum button size for easy clicking
export const MIN_TOUCH_TARGET = '44px';

// Word difficulty levels
export const DIFFICULTY_LEVELS = {
    ELEMENTARY: 1,
    MIDDLE_SCHOOL: 5,
    HIGH_SCHOOL: 7,
    ADVANCED: 9,
};
