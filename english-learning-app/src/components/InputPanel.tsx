import React, { useState, useRef } from 'react';
import './InputPanel.css';

interface InputPanelProps {
    onSubmit: (text: string, source: 'file' | 'manual', fileName?: string) => void;
    isLoading: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({ onSubmit, isLoading }) => {
    const [mode, setMode] = useState<'file' | 'manual'>('file');
    const [manualText, setManualText] = useState('');
    const [error, setError] = useState('');
    const [fileName, setFileName] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError('');
        setFileName(file.name);

        try {
            const text = await extractTextFromFile(file);
            if (!text.trim()) {
                setError('无法从文件中提取文本，请尝试其他文件');
                return;
            }
            onSubmit(text, 'file', file.name);
        } catch (err) {
            setError(err instanceof Error ? err.message : '文件处理失败');
        }
    };

    const extractTextFromFile = async (file: File): Promise<string> => {
        const fileType = file.type;
        const fileName = file.name.toLowerCase();

        // Handle images (OCR would be needed in production)
        if (fileType.startsWith('image/')) {
            throw new Error('图片文字识别功能需要配置 OCR API。请使用文本文件或手动输入。');
        }

        // Handle PDF
        if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
            throw new Error('PDF 文字提取功能需要额外的库。请使用文本文件或手动输入。');
        }

        // Handle Word documents
        if (fileType.includes('word') || fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
            throw new Error('Word 文档处理功能需要额外的库。请使用文本文件或手动输入。');
        }

        // Handle text files
        if (fileType.startsWith('text/') || fileName.endsWith('.txt') || fileName.endsWith('.srt') || fileName.endsWith('.vtt')) {
            return await file.text();
        }

        throw new Error('不支持的文件格式。请上传文本文件（.txt, .srt, .vtt）');
    };

    const handleSubmit = () => {
        setError('');

        if (mode === 'file') {
            if (!fileName) {
                setError('请先上传文件');
                return;
            }
            // File already processed in handleFileUpload
        } else {
            if (!manualText.trim()) {
                setError('请输入文本内容');
                return;
            }
            onSubmit(manualText, 'manual');
        }
    };

    return (
        <div className="input-panel hearthstone-card">
            <h2>📚 开始学习</h2>

            {/* Mode selector */}
            <div className="mode-selector">
                <button
                    className={`hs-button ${mode === 'file' ? 'active' : ''}`}
                    onClick={() => setMode('file')}
                >
                    📄 上传文件
                </button>
                <button
                    className={`hs-button ${mode === 'manual' ? 'active' : ''}`}
                    onClick={() => setMode('manual')}
                >
                    ✍️ 手动输入
                </button>
            </div>

            {/* Input area */}
            <div className="input-area">
                {mode === 'file' ? (
                    <div className="file-input">
                        <label htmlFor="file-upload" className="file-label">
                            选择文件
                        </label>
                        <input
                            id="file-upload"
                            ref={fileInputRef}
                            type="file"
                            accept=".txt,.srt,.vtt,text/*,image/*,.pdf,.doc,.docx"
                            onChange={handleFileUpload}
                            disabled={isLoading}
                            style={{ display: 'none' }}
                        />
                        <button
                            className="hs-button upload-button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                        >
                            {fileName ? `已选择: ${fileName}` : '📁 点击选择文件'}
                        </button>
                        <p className="hint">
                            💡 支持格式：文本文件 (.txt, .srt, .vtt)
                            <br />
                            图片、PDF、Word 文档需要额外配置
                        </p>
                    </div>
                ) : (
                    <div className="manual-input">
                        <label htmlFor="manual-text">输入文本</label>
                        <textarea
                            id="manual-text"
                            placeholder="粘贴英文文本到这里..."
                            value={manualText}
                            onChange={(e) => setManualText(e.target.value)}
                            disabled={isLoading}
                        />
                        <p className="hint">💡 可以粘贴任何英文文本</p>
                    </div>
                )}
            </div>

            {/* Error message */}
            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {/* Submit button */}
            <button
                className="hs-button submit-button"
                onClick={handleSubmit}
                disabled={isLoading || (mode === 'file' && !fileName)}
            >
                {isLoading ? (
                    <>
                        <span className="spinner"></span>
                        正在处理中...
                    </>
                ) : (
                    <>
                        ⚔️ 开始学习
                    </>
                )}
            </button>
        </div>
    );
};
