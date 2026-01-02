import React, { useState } from 'react';
import { ViewMode, HistoryItem, Translation, Vocabulary, Analysis } from './types/types';
import { InputPanel } from './components/InputPanel';
import { TranslationView } from './components/TranslationView';
import { MistakeNotebook } from './components/MistakeNotebook';
import { HistoryManager } from './components/HistoryManager';
import { Settings } from './components/Settings';
import { youtubeService } from './services/YouTubeService';
import { translationService } from './services/TranslationService';
import { vocabularyExtractor } from './services/VocabularyExtractor';
import { contentAnalyzer } from './services/ContentAnalyzer';
import { historyStorage } from './services/HistoryStorage';
import { notebookStorage } from './services/NotebookStorage';
import { generateId } from './utils/helpers';
import './App.css';

function App() {
  const [view, setView] = useState<ViewMode>('home');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTranslations, setCurrentTranslations] = useState<Translation[]>([]);
  const [currentVocabulary, setCurrentVocabulary] = useState<Vocabulary[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (text: string, source: 'file' | 'manual', fileName?: string) => {
    setIsLoading(true);
    setError('');

    try {
      let originalText = text;

      // Check if it's SRT or VTT format
      if (text.includes('-->')) {
        console.log('📄 解析字幕文件...');
        const subtitles = text.includes('WEBVTT')
          ? youtubeService.parseVTT(text)
          : youtubeService.parseSRT(text);
        originalText = youtubeService.subtitlesToText(subtitles);
      }

      // Check text length and warn if too long
      const wordCount = originalText.split(/\s+/).length;
      console.log(`📊 文本长度: ${wordCount} 个单词`);

      if (wordCount > 1000) {
        console.warn('⚠️ 文本较长，处理可能需要一些时间...');
      }

      // Parallel processing for better performance
      console.log('🚀 开始并行处理...');

      const startTime = Date.now();

      // Execute all three operations in parallel
      const [translations, vocabulary, analysis] = await Promise.all([
        translationService.translate(originalText)
          .then(result => {
            console.log('✅ 翻译完成');
            return result;
          })
          .catch(err => {
            console.error('❌ 翻译失败:', err);
            throw new Error('翻译失败: ' + err.message);
          }),

        vocabularyExtractor.extractVocabulary(originalText)
          .then(result => {
            console.log('✅ 词汇提取完成');
            return result;
          })
          .catch(err => {
            console.error('❌ 词汇提取失败:', err);
            // Don't fail the whole process, just return empty array
            return [];
          }),

        contentAnalyzer.analyze(originalText)
          .then(result => {
            console.log('✅ 内容分析完成');
            return result;
          })
          .catch(err => {
            console.error('❌ 内容分析失败:', err);
            // Don't fail the whole process, return default analysis
            return {
              background: '内容分析暂时不可用',
              thinkingPoints: []
            };
          })
      ]);

      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      console.log(`⏱️ 总处理时间: ${duration} 秒`);

      // Update state with results
      setCurrentTranslations(translations);
      setCurrentVocabulary(vocabulary);
      setCurrentAnalysis(analysis);

      // Save to history
      const historyItem: HistoryItem = {
        id: generateId(),
        timestamp: Date.now(),
        source,
        videoInfo: fileName ? { id: '', title: fileName, url: '' } : undefined,
        originalText,
        translations,
        vocabulary,
        analysis,
      };
      historyStorage.add(historyItem);

      // Switch to translation view
      setView('translation');

      console.log('🎉 处理完成！');

    } catch (err) {
      console.error('Processing error:', err);
      setError(err instanceof Error ? err.message : '处理失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToNotebook = (vocab: Vocabulary) => {
    try {
      notebookStorage.add(vocab);
      alert(`✓ "${vocab.word}" 已加入错题本！`);
    } catch (err) {
      console.error('Error adding to notebook:', err);
      alert('添加失败，请重试');
    }
  };

  const handleViewHistory = (item: HistoryItem) => {
    setCurrentTranslations(item.translations);
    setCurrentVocabulary(item.vocabulary);
    setCurrentAnalysis(item.analysis);
    setView('translation');
  };

  const handleBackToHome = () => {
    setView('home');
    setError('');
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-logo">
          <img src="/logo.png" alt="英语学习冒险" className="logo-image" />
        </div>
        <div className="header-text">
          <h1>⚔️ 英语学习冒险 ⚔️</h1>
          <p className="app-subtitle">踏上英语学习的史诗之旅！</p>
        </div>
      </header>

      {/* Navigation */}
      {view === 'home' && (
        <nav className="app-nav">
          <button className="nav-button primary" onClick={() => setView('home')}>
            🏠 首页
          </button>
          <button className="nav-button secondary" onClick={() => setView('notebook')}>
            📝 词汇宝库
          </button>
          <button className="nav-button secondary" onClick={() => setView('history')}>
            📜 冒险日志
          </button>
          <button className="nav-button secondary" onClick={() => setView('settings')}>
            ⚙️ 设置
          </button>
        </nav>
      )}

      {/* Main content */}
      <main className="app-main container">
        {error && (
          <div className="app-error card">
            <h3>⚠️ 提示</h3>
            <p>{error}</p>
            <button className="primary" onClick={() => setError('')}>
              知道了
            </button>
          </div>
        )}

        {view === 'home' && (
          <InputPanel onSubmit={handleSubmit} isLoading={isLoading} />
        )}

        {view === 'translation' && currentAnalysis && (
          <TranslationView
            translations={currentTranslations}
            vocabulary={currentVocabulary}
            analysis={currentAnalysis}
            onAddToNotebook={handleAddToNotebook}
            onBack={handleBackToHome}
          />
        )}

        {view === 'notebook' && (
          <MistakeNotebook onBack={handleBackToHome} />
        )}

        {view === 'history' && (
          <HistoryManager
            onBack={handleBackToHome}
            onViewHistory={handleViewHistory}
          />
        )}

        {view === 'settings' && (
          <Settings onBack={handleBackToHome} />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>⚔️ 勇士提示：定期复习词汇宝库，提升你的英语实力！</p>
      </footer>
    </div>
  );
}

export default App;
