// Content analyzer service for generating background and thinking points

import { Analysis } from '../types/types';

class ContentAnalyzerService {
    /**
     * Analyze content and generate child-friendly background and thinking points
     * In production, integrate with AI service (Gemini API, OpenAI, etc.)
     */
    async analyze(text: string): Promise<Analysis> {
        try {
            // Mock implementation - in production, call AI API
            // Example with Gemini API:
            // const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent', {
            //   method: 'POST',
            //   headers: {
            //     'Content-Type': 'application/json',
            //     'x-goog-api-key': API_KEY,
            //   },
            //   body: JSON.stringify({
            //     contents: [{
            //       parts: [{
            //         text: this.buildPrompt(text)
            //       }]
            //     }]
            //   })
            // });

            // For now, return mock data
            return {
                background: this.generateMockBackground(text),
                thinkingPoints: this.generateMockThinkingPoints(text),
            };
        } catch (error) {
            console.error('Content analysis error:', error);
            throw new Error('内容分析失败');
        }
    }

    /**
     * Build prompt for AI analysis
     */
    private buildPrompt(text: string): string {
        return `
请分析以下英文内容，为10岁左右的儿童提供：

1. 背景介绍：用简单易懂的中文解释这段内容的背景、主题和重要概念。语言要通俗，避免使用复杂的专业术语。

2. 思考启发：提出3-5个启发性问题，帮助孩子思考和理解内容。问题要有趣、贴近生活，能够激发好奇心。

英文内容：
${text}

请用JSON格式返回：
{
  "background": "背景介绍文字",
  "thinkingPoints": ["问题1", "问题2", "问题3"]
}
    `.trim();
    }

    /**
     * Generate mock background (placeholder)
     */
    private generateMockBackground(text: string): string {
        const preview = text.substring(0, 100);

        return `这段内容讲述了一个有趣的话题。让我们一起来了解一下吧！

📚 **内容简介**
这段英文主要讨论了"${preview}..."等内容。这个话题在我们的日常生活中很常见，了解它可以帮助我们更好地理解周围的世界。

🌟 **为什么重要**
学习这个话题可以帮助你：
- 增加英语词汇量
- 了解不同的文化和观点
- 培养批判性思维能力

💡 **有趣的知识**
这类内容通常包含很多有趣的信息和观点，仔细阅读可以发现很多新知识！

*注意：这是示例内容。实际使用时需要配置 AI API 以获得真实的分析结果。*`;
    }

    /**
     * Generate mock thinking points (placeholder)
     */
    private generateMockThinkingPoints(text: string): string[] {
        return [
            '🤔 这段内容的主要观点是什么？你能用自己的话总结一下吗？',
            '💭 你对这个话题有什么看法？同意还是不同意文中的观点？',
            '🔍 文中提到的概念在生活中有哪些例子？',
            '🌈 如果是你，你会怎么做？有没有更好的方法？',
            '📖 这个话题让你想到了什么？有没有类似的经历？',
        ];
    }

    /**
     * Simplify complex vocabulary with analogies
     */
    async simplifyVocabulary(word: string, context: string): Promise<string> {
        // In production, use AI to generate child-friendly explanations with analogies
        return `"${word}" 就像是...（这里会用简单的比喻来解释这个词）`;
    }
}

export const contentAnalyzer = new ContentAnalyzerService();
