// YouTube service for fetching video information and subtitles

import { Video, Subtitle } from '../types/types';
import { extractYouTubeId } from '../utils/helpers';
import { API_CONFIG } from '../utils/constants';

class YouTubeService {
    /**
     * Fetch video information from YouTube
     */
    async getVideoInfo(url: string): Promise<Video | null> {
        const videoId = extractYouTubeId(url);
        if (!videoId) {
            throw new Error('Invalid YouTube URL');
        }

        try {
            // Note: This requires YouTube Data API key
            if (!API_CONFIG.youtubeApiKey) {
                // Return mock data if no API key is configured
                return {
                    id: videoId,
                    title: 'Video Title (API Key Required)',
                    url: url,
                    thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                };
            }

            const response = await fetch(
                `${API_CONFIG.youtubeApiUrl}/videos?id=${videoId}&key=${API_CONFIG.youtubeApiKey}&part=snippet`
            );

            if (!response.ok) {
                throw new Error('Failed to fetch video info');
            }

            const data = await response.json();

            if (!data.items || data.items.length === 0) {
                throw new Error('Video not found');
            }

            const video = data.items[0];

            return {
                id: videoId,
                title: video.snippet.title,
                url: url,
                thumbnail: video.snippet.thumbnails.high.url,
            };
        } catch (error) {
            console.error('Error fetching video info:', error);
            throw error;
        }
    }

    /**
     * Fetch subtitles/captions for a video
     * Note: YouTube API doesn't directly provide caption text without OAuth
     * This is a simplified version - in production, you'd need:
     * 1. OAuth authentication
     * 2. Caption download endpoint
     * 3. Or use a third-party service
     */
    async getSubtitles(url: string): Promise<Subtitle[]> {
        const videoId = extractYouTubeId(url);
        if (!videoId) {
            throw new Error('Invalid YouTube URL');
        }

        try {
            // This is a placeholder - actual implementation would require:
            // 1. YouTube Data API v3 with OAuth
            // 2. Captions.download endpoint
            // 3. Or integration with third-party subtitle services

            throw new Error(
                '字幕获取功能需要配置 API 密钥。\n' +
                '请使用"手动输入字幕"功能，或联系开发者配置 API。'
            );
        } catch (error) {
            console.error('Error fetching subtitles:', error);
            throw error;
        }
    }

    /**
     * Parse SRT subtitle format
     */
    parseSRT(srtContent: string): Subtitle[] {
        const subtitles: Subtitle[] = [];
        const blocks = srtContent.trim().split('\n\n');

        for (const block of blocks) {
            const lines = block.split('\n');
            if (lines.length >= 3) {
                // Skip the index (first line)
                // Parse timestamp (second line)
                const timeMatch = lines[1].match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);

                // Get text (remaining lines)
                const text = lines.slice(2).join(' ');

                if (timeMatch && text) {
                    subtitles.push({
                        text: text.trim(),
                        startTime: this.parseTimestamp(timeMatch[1]),
                        endTime: this.parseTimestamp(timeMatch[2]),
                    });
                }
            }
        }

        return subtitles;
    }

    /**
     * Parse VTT subtitle format
     */
    parseVTT(vttContent: string): Subtitle[] {
        // Remove WEBVTT header
        const content = vttContent.replace(/^WEBVTT\n\n/, '');

        // VTT format is similar to SRT, reuse the parser
        return this.parseSRT(content);
    }

    /**
     * Parse timestamp to milliseconds
     */
    private parseTimestamp(timestamp: string): number {
        const parts = timestamp.replace(',', '.').split(':');
        const hours = parseInt(parts[0]);
        const minutes = parseInt(parts[1]);
        const seconds = parseFloat(parts[2]);

        return (hours * 3600 + minutes * 60 + seconds) * 1000;
    }

    /**
     * Combine subtitles into plain text
     */
    subtitlesToText(subtitles: Subtitle[]): string {
        return subtitles.map(sub => sub.text).join(' ');
    }
}

export const youtubeService = new YouTubeService();
