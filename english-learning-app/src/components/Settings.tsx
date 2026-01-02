import React, { useState, useEffect } from 'react';
import { geminiTranslationService } from '../services/GeminiTranslationService';
import { TranslationConfigPanel } from './TranslationConfigPanel';
import './Settings.css';

interface SettingsProps {
    onBack: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onBack }) => {
    const [apiKey, setApiKey] = useState('');
    const [isGeminiActive, setIsGeminiActive] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        // Load current API key from env
        const currentKey = import.meta.env.VITE_GEMINI_API_KEY || '';
        setApiKey(currentKey);
        setIsGeminiActive(geminiTranslationService.isAvailable());
    }, []);

    const handleSave = () => {
        if (!apiKey.trim()) {
            alert('❌ 请输入有效的 API Key');
            return;
        }

        setIsSaving(true);

        // Save to localStorage (since we can't modify .env at runtime)
        localStorage.setItem('GEMINI_API_KEY', apiKey);

        // Show instructions to user
        setTimeout(() => {
            setIsSaving(false);
            alert(
                '✅ API Key 已保存到本地存储！\n\n' +
                '⚠️ 重要提示：\n' +
                '为了使 API Key 生效，请按照以下步骤操作：\n\n' +
                '1. 打开项目根目录下的 .env 文件\n' +
                '2. 将以下内容粘贴进去：\n' +
                `   VITE_GEMINI_API_KEY=${apiKey}\n\n` +
                '3. 保存文件\n' +
                '4. 重启开发服务器（Ctrl+C 然后 npm run dev）\n\n' +
                '重启后，Gemini 翻译将自动启用！'
            );
        }, 500);
    };

    const handleTest = async () => {
        if (!apiKey.trim()) {
            alert('❌ 请先输入 API Key');
            return;
        }

        try {
            alert('🧪 正在测试 API Key...\n\n请稍候...');

            // This won't work until server restart, but we can show instructions
            alert(
                '⚠️ 测试功能说明：\n\n' +
                '由于浏览器限制，API Key 需要在服务器重启后才能生效。\n\n' +
                '请按照保存后的提示，将 API Key 添加到 .env 文件并重启服务器。\n\n' +
                '重启后，翻译功能将自动使用 Gemini！'
            );
        } catch (error) {
            alert('❌ 测试失败，请检查 API Key 是否正确');
        }
    };

    const handleGetApiKey = () => {
        window.open('https://aistudio.google.com/app/apikey', '_blank');
    };

    return (
        <div className="settings-page fade-in">
            <div className="settings-header">
                <button className="back-button outline" onClick={onBack}>
                    ← 返回
                </button>
                <h2>⚙️ 设置</h2>
                <div style={{ width: '80px' }}></div> {/* Spacer for centering */}
            </div>

            {/* Multi-Platform Translation Configuration */}
            <div className="card">
                <TranslationConfigPanel />
            </div>

            {/* Legacy Gemini Configuration (Optional) */}
            <div className="card" style={{ marginTop: 'var(--spacing-xl)' }}>
                <div className="settings-section">
                    <h3>🌟 Gemini AI 翻译 (传统配置)</h3>

                    <div style={{ marginBottom: 'var(--spacing-md)' }}>
                        <span className={`status-indicator ${isGeminiActive ? 'active' : 'inactive'}`}>
                            <span className="status-dot"></span>
                            {isGeminiActive ? '✅ Gemini 已启用' : '⚠️ Gemini 未启用'}
                        </span>
                    </div>

                    <p>
                        使用 Google Gemini Flash 模型进行高质量翻译，大幅提升翻译准确度和自然度。
                    </p>

                    <div className="help-text">
                        <strong>📝 如何获取 API Key：</strong>
                        <ol style={{ marginLeft: '20px', marginTop: '8px' }}>
                            <li>点击下方"获取 API Key"按钮</li>
                            <li>登录 Google 账号</li>
                            <li>点击"Create API Key"</li>
                            <li>复制生成的 API Key</li>
                            <li>粘贴到下方输入框</li>
                        </ol>
                    </div>

                    <div style={{ marginTop: 'var(--spacing-lg)' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: 'var(--spacing-sm)',
                            color: 'var(--color-text)',
                            fontWeight: 600
                        }}>
                            Gemini API Key:
                        </label>
                        <input
                            type="password"
                            className="api-key-input"
                            placeholder="输入你的 Gemini API Key (例如: AIzaSy...)"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                        />
                    </div>

                    <div className="settings-actions">
                        <button
                            className="secondary"
                            onClick={handleGetApiKey}
                        >
                            🔑 获取 API Key
                        </button>
                        <button
                            className="outline"
                            onClick={handleTest}
                            disabled={!apiKey.trim()}
                        >
                            🧪 测试连接
                        </button>
                        <button
                            className="primary"
                            onClick={handleSave}
                            disabled={!apiKey.trim() || isSaving}
                        >
                            {isSaving ? '保存中...' : '💾 保存设置'}
                        </button>
                    </div>

                    <div className="help-text" style={{ marginTop: 'var(--spacing-lg)' }}>
                        <strong>💡 提示：</strong>
                        <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
                            <li>Gemini Flash 模型速度快、成本低</li>
                            <li>免费额度：每分钟 15 次请求</li>
                            <li>翻译质量远超免费翻译 API</li>
                            <li>支持上下文理解，翻译更自然</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: 'var(--spacing-xl)' }}>
                <div className="settings-section">
                    <h3>📊 使用统计</h3>
                    <p style={{ color: 'var(--color-text-secondary)' }}>
                        当前翻译引擎：{isGeminiActive ? '🌟 Gemini Flash (高质量)' : '🆓 免费 API (基础质量)'}
                    </p>
                </div>
            </div>
        </div>
    );
};
