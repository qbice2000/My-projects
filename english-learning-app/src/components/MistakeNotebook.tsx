import React, { useState } from 'react';
import { NotebookWord } from '../types/types';
import { notebookStorage } from '../services/NotebookStorage';
import { exportToWord, formatVocabularyForWord } from '../utils/wordExport';
import './MistakeNotebook.css';

interface MistakeNotebookProps {
    onBack: () => void;
}

export const MistakeNotebook: React.FC<MistakeNotebookProps> = ({ onBack }) => {
    const [words, setWords] = useState<NotebookWord[]>(notebookStorage.getAll());
    const [reviewMode, setReviewMode] = useState(false);
    const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);
    const [reviewWords, setReviewWords] = useState<NotebookWord[]>([]);

    const handleRemove = (id: string) => {
        notebookStorage.remove(id);
        setWords(notebookStorage.getAll());
    };

    const startReview = () => {
        const wordsToReview = notebookStorage.getWordsForReview(10);
        if (wordsToReview.length === 0) {
            alert('🎉 太棒了！暂时没有需要复习的词汇！');
            return;
        }
        setReviewWords(wordsToReview);
        setCurrentReviewIndex(0);
        setShowAnswer(false);
        setReviewMode(true);
    };

    const handleNextReview = () => {
        if (currentReviewIndex < reviewWords.length - 1) {
            setCurrentReviewIndex(currentReviewIndex + 1);
            setShowAnswer(false);
        } else {
            // Review complete
            setReviewMode(false);
            alert('🎊 复习完成！做得很好！');
        }
    };

    const handleMarkReviewed = () => {
        const word = reviewWords[currentReviewIndex];
        notebookStorage.markReviewed(word.id);
        setShowAnswer(true);
    };

    if (reviewMode && reviewWords.length > 0) {
        const currentWord = reviewWords[currentReviewIndex];

        return (
            <div className="review-mode fade-in">
                <div className="review-header">
                    <button className="back-button outline" onClick={() => setReviewMode(false)}>
                        ← 退出复习
                    </button>
                    <div className="review-progress">
                        进度: {currentReviewIndex + 1} / {reviewWords.length}
                    </div>
                </div>

                <div className="review-card card">
                    <div className="review-word">{currentWord.word}</div>
                    <div className="review-phonetic">{currentWord.phonetic}</div>

                    {!showAnswer ? (
                        <div className="review-question">
                            <p>🤔 你还记得这个词的意思吗？</p>
                            <button className="primary" onClick={handleMarkReviewed}>
                                显示答案
                            </button>
                        </div>
                    ) : (
                        <div className="review-answer">
                            <div className="answer-section">
                                <strong>词性：</strong> {currentWord.partOfSpeech}
                            </div>
                            <div className="answer-section">
                                <strong>释义：</strong> {currentWord.definition}
                            </div>
                            {currentWord.example && (
                                <div className="answer-section">
                                    <strong>例句：</strong> {currentWord.example}
                                </div>
                            )}
                            <button className="success" onClick={handleNextReview}>
                                {currentReviewIndex < reviewWords.length - 1 ? '下一个 →' : '完成复习 ✓'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    const handleExportToWord = async () => {
        if (words.length === 0) {
            alert('❌ 词汇宝库为空，无法导出');
            return;
        }

        try {
            const content = formatVocabularyForWord(words);
            const date = new Date().toLocaleDateString('zh-CN');

            await exportToWord({
                title: '我的词汇宝库',
                content: content,
                metadata: {
                    author: '英语学习冒险',
                    date: date
                }
            }, `词汇宝库_${date}.doc`);
        } catch (error) {
            console.error('Export error:', error);
            alert('❌ 导出失败，请重试！');
        }
    };

    return (
        <div className="mistake-notebook fade-in">
            <div className="notebook-header">
                <button className="back-button outline" onClick={onBack}>
                    ← 返回
                </button>
                <h2>📝 我的错题本</h2>
                <div className="header-actions">
                    <button className="review-button primary" onClick={startReview}>
                        🎯 开始复习
                    </button>
                    <button className="download-button secondary" onClick={handleExportToWord}>
                        📥 下载Word
                    </button>
                </div>
            </div>

            <div className="notebook-stats card">
                <div className="stat-item">
                    <span className="stat-number">{words.length}</span>
                    <span className="stat-label">总词汇数</span>
                </div>
                <div className="stat-item">
                    <span className="stat-number">
                        {words.filter(w => !w.lastReviewed).length}
                    </span>
                    <span className="stat-label">未复习</span>
                </div>
                <div className="stat-item">
                    <span className="stat-number">
                        {words.filter(w => w.reviewCount > 0).length}
                    </span>
                    <span className="stat-label">已复习</span>
                </div>
            </div>

            <div className="notebook-words">
                {words.length === 0 ? (
                    <div className="empty-notebook card">
                        <p>📚 错题本还是空的哦！</p>
                        <p>在学习过程中，点击"加入错题本"来保存重点词汇吧！</p>
                    </div>
                ) : (
                    <div className="words-grid">
                        {words.map((word) => (
                            <div key={word.id} className="notebook-word-card card">
                                <div className="word-header">
                                    <div>
                                        <div className="word-title">{word.word}</div>
                                        <div className="word-phonetic">{word.phonetic}</div>
                                    </div>
                                    <button
                                        className="remove-button outline"
                                        onClick={() => handleRemove(word.id)}
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="word-pos">{word.partOfSpeech}</div>
                                <div className="word-definition">{word.definition}</div>

                                <div className="word-stats">
                                    <span>复习次数: {word.reviewCount}</span>
                                    {word.lastReviewed && (
                                        <span>
                                            上次复习: {new Date(word.lastReviewed).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
