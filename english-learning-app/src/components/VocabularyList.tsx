import React from 'react';
import { Vocabulary } from '../types/types';
import { notebookStorage } from '../services/NotebookStorage';
import './VocabularyList.css';

interface VocabularyListProps {
    vocabulary: Vocabulary[];
    onAddToNotebook: (vocab: Vocabulary) => void;
    selectedWord?: string | null;
}

export const VocabularyList: React.FC<VocabularyListProps> = ({
    vocabulary,
    onAddToNotebook,
    selectedWord,
}) => {
    const handleAddToNotebook = (vocab: Vocabulary) => {
        onAddToNotebook(vocab);
    };

    const isInNotebook = (word: string): boolean => {
        return notebookStorage.contains(word);
    };

    return (
        <div className="vocabulary-list card">
            <h2>📚 重点词汇</h2>
            <p className="vocab-intro">
                这些是从文本中提取的重点词汇，适合你现在的学习水平。点击"加入错题本"可以保存到错题本中复习！
            </p>

            <div className="vocab-grid">
                {vocabulary.map((vocab, index) => (
                    <div
                        key={index}
                        className={`vocab-card ${selectedWord === vocab.word ? 'highlighted' : ''
                            }`}
                    >
                        <div className="vocab-header">
                            <div className="vocab-word-section">
                                <span className="vocab-word">{vocab.word}</span>
                                <span className="vocab-phonetic">{vocab.phonetic}</span>
                            </div>
                            <span className="vocab-pos">{vocab.partOfSpeech}</span>
                        </div>

                        <div className="vocab-definition">{vocab.definition}</div>

                        {vocab.example && (
                            <div className="vocab-example">
                                <strong>例句：</strong>
                                {vocab.example}
                            </div>
                        )}

                        <div className="vocab-footer">
                            <span className="difficulty-badge">
                                难度: {'⭐'.repeat(Math.min(vocab.difficulty, 5))}
                            </span>
                            <button
                                className={isInNotebook(vocab.word) ? 'outline' : 'primary'}
                                onClick={() => handleAddToNotebook(vocab)}
                                disabled={isInNotebook(vocab.word)}
                            >
                                {isInNotebook(vocab.word) ? '✓ 已在错题本' : '+ 加入错题本'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {vocabulary.length === 0 && (
                <div className="no-vocab">
                    <p>😊 这段文本比较简单，没有找到需要特别学习的词汇！</p>
                </div>
            )}
        </div>
    );
};
