import React, { useState } from 'react';
import { HistoryItem } from '../types/types';
import { historyStorage } from '../services/HistoryStorage';
import { formatRelativeTime, truncate } from '../utils/helpers';
import { exportToWord, formatHistoryForWord } from '../utils/wordExport';
import './HistoryManager.css';

interface HistoryManagerProps {
    onBack: () => void;
    onViewHistory: (item: HistoryItem) => void;
}

export const HistoryManager: React.FC<HistoryManagerProps> = ({ onBack, onViewHistory }) => {
    const [history, setHistory] = useState<HistoryItem[]>(historyStorage.getAll());
    const [searchTerm, setSearchTerm] = useState('');

    const handleDelete = (id: string) => {
        if (confirm('确定要删除这条历史记录吗？')) {
            historyStorage.delete(id);
            setHistory(historyStorage.getAll());
        }
    };

    const handleClearAll = () => {
        if (confirm('确定要清空所有历史记录吗？此操作不可恢复！')) {
            historyStorage.clearAll();
            setHistory([]);
        }
    };

    const handleExportItem = async (item: HistoryItem) => {
        try {
            const content = formatHistoryForWord(item);
            const title = item.videoInfo?.title || '学习记录';
            const date = new Date(item.timestamp).toLocaleDateString('zh-CN');

            await exportToWord({
                title: title,
                content: content,
                metadata: {
                    author: '英语学习冒险',
                    date: date
                }
            }, `${title.substring(0, 20)}_${date}.doc`);
        } catch (error) {
            console.error('Export error:', error);
            alert('❌ 导出失败，请重试！');
        }
    };

    const filteredHistory = searchTerm
        ? historyStorage.search(searchTerm)
        : history;

    return (
        <div className="history-manager fade-in">
            <div className="history-header">
                <button className="back-button outline" onClick={onBack}>
                    ← 返回
                </button>
                <h2>📜 学习历史</h2>
                {history.length > 0 && (
                    <button className="clear-button warning" onClick={handleClearAll}>
                        🗑️ 清空历史
                    </button>
                )}
            </div>

            {history.length > 0 && (
                <div className="search-bar card">
                    <input
                        type="text"
                        placeholder="🔍 搜索历史记录..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            )}

            <div className="history-list">
                {filteredHistory.length === 0 ? (
                    <div className="empty-history card">
                        {searchTerm ? (
                            <p>😕 没有找到匹配的历史记录</p>
                        ) : (
                            <>
                                <p>📚 还没有学习历史哦！</p>
                                <p>开始学习后，这里会自动保存你的学习记录！</p>
                            </>
                        )}
                    </div>
                ) : (
                    filteredHistory.map((item) => (
                        <div key={item.id} className="history-item card">
                            <div className="history-content" onClick={() => onViewHistory(item)}>
                                {item.videoInfo && (
                                    <div className="history-thumbnail">
                                        <img src={item.videoInfo.thumbnail} alt={item.videoInfo.title} />
                                        <div className="source-badge youtube">📺 YouTube</div>
                                    </div>
                                )}
                                {!item.videoInfo && (
                                    <div className="history-thumbnail manual">
                                        <div className="manual-icon">✍️</div>
                                        <div className="source-badge manual">✍️ 手动输入</div>
                                    </div>
                                )}

                                <div className="history-details">
                                    <h3 className="history-title">
                                        {item.videoInfo?.title || truncate(item.originalText, 60)}
                                    </h3>

                                    <div className="history-meta">
                                        <span className="history-time">
                                            🕒 {formatRelativeTime(item.timestamp)}
                                        </span>
                                        <span className="history-stats">
                                            📚 {item.vocabulary.length} 个词汇
                                        </span>
                                    </div>

                                    <div className="history-preview">
                                        {truncate(item.originalText, 150)}
                                    </div>
                                </div>
                            </div>

                            <div className="history-actions">
                                <button
                                    className="download-button secondary"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleExportItem(item);
                                    }}
                                    title="下载为Word文档"
                                >
                                    📥
                                </button>
                                <button
                                    className="delete-button outline"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDelete(item.id);
                                    }}
                                    title="删除"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
