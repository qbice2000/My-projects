import React, { useState } from 'react';
import { Translation, Vocabulary, Analysis } from '../types/types';
import { VocabularyList } from './VocabularyList';
import { AnalysisPanel } from './AnalysisPanel';
import './TranslationView.css';

interface TranslationViewProps {
    translations: Translation[];
    vocabulary: Vocabulary[];
    analysis: Analysis;
    onAddToNotebook: (vocab: Vocabulary) => void;
    onBack: () => void;
}

export const TranslationView: React.FC<TranslationViewProps> = ({
    translations,
    vocabulary,
    analysis,
    onAddToNotebook,
    onBack,
}) => {
    const [selectedWord, setSelectedWord] = useState<string | null>(null);

    const handleWordClick = (word: string) => {
        setSelectedWord(word === selectedWord ? null : word);
    };

    return (
        <div className="translation-view fade-in">
            {/* Header */}
            <div className="translation-header">
                <button className="back-button outline" onClick={onBack}>
                    ← 返回
                </button>
                <h2>📖 学习内容</h2>
            </div>

            {/* Dual-column translation */}
            <div className="translation-content card">
                <div className="translation-rows">
                    {translations.map((trans, index) => (
                        <div key={index} className="translation-row">
                            <div className="translation-cell english-cell">
                                {trans.english.split(' ').map((word, wordIndex) => {
                                    const cleanWord = word.replace(/[^\w]/g, '');
                                    const isVocab = vocabulary.some(
                                        v => v.word.toLowerCase() === cleanWord.toLowerCase()
                                    );

                                    return (
                                        <span
                                            key={wordIndex}
                                            className={`word ${isVocab ? 'vocab-word' : ''} ${selectedWord === cleanWord ? 'selected' : ''
                                                }`}
                                            onClick={() => isVocab && handleWordClick(cleanWord)}
                                        >
                                            {word}{' '}
                                        </span>
                                    );
                                })}
                            </div>
                            <div className="translation-cell chinese-cell">
                                {trans.chinese}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Analysis section */}
            <AnalysisPanel analysis={analysis} />

            {/* Vocabulary section */}
            <VocabularyList
                vocabulary={vocabulary}
                onAddToNotebook={onAddToNotebook}
                selectedWord={selectedWord}
            />
        </div>
    );
};
