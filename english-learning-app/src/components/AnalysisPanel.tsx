import React from 'react';
import { Analysis } from '../types/types';
import './AnalysisPanel.css';

interface AnalysisPanelProps {
    analysis: Analysis;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis }) => {
    return (
        <div className="analysis-panel card">
            <h2>💡 内容分析</h2>

            {/* Background section */}
            <div className="analysis-section background-section">
                <h3>📖 背景介绍</h3>
                <div className="analysis-content">
                    {analysis.background.split('\n').map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}
                </div>
            </div>

            {/* Thinking points section */}
            <div className="analysis-section thinking-section">
                <h3>🤔 思考启发</h3>
                <div className="thinking-points">
                    {analysis.thinkingPoints.map((point, index) => (
                        <div key={index} className="thinking-point">
                            <span className="point-number">{index + 1}</span>
                            <span className="point-text">{point}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
