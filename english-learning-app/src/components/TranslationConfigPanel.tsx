import React, { useState, useEffect } from 'react';
import { TranslationConfig } from '../types/translationConfig';
import { PLATFORM_PRESETS } from '../config/platformPresets';
import { translationConfigStorage } from '../services/TranslationConfigStorage';
import { multiPlatformTranslationService } from '../services/MultiPlatformTranslationService';
import './TranslationConfigPanel.css';

export const TranslationConfigPanel: React.FC = () => {
    const [configs, setConfigs] = useState<TranslationConfig[]>([]);
    const [activeConfigId, setActiveConfigId] = useState<string | null>(null);
    const [editingConfig, setEditingConfig] = useState<TranslationConfig | null>(null);

    // Load configs on mount
    useEffect(() => {
        loadConfigs();
    }, []);

    // Update service when active config changes
    useEffect(() => {
        const activeConfig = configs.find(c => c.id === activeConfigId);
        multiPlatformTranslationService.setConfig(activeConfig || null);
    }, [activeConfigId, configs]);

    const loadConfigs = () => {
        const savedConfigs = translationConfigStorage.getAll();
        const savedActiveId = translationConfigStorage.getActiveConfigId();

        setConfigs(savedConfigs);
        setActiveConfigId(savedActiveId);
    };

    const createNewConfig = () => {
        const newConfig: TranslationConfig = {
            id: Date.now().toString(),
            name: '新配置',
            platform: 'Google Gemini',
            apiKey: '',
            apiUrl: PLATFORM_PRESETS['Google Gemini'].apiUrl,
            model: PLATFORM_PRESETS['Google Gemini'].models[0],
            extraFields: {}
        };
        setEditingConfig(newConfig);
    };

    const saveConfig = () => {
        if (!editingConfig) return;

        if (!editingConfig.name.trim()) {
            alert('❌ 请输入配置名称');
            return;
        }

        if (!editingConfig.apiKey.trim()) {
            alert('❌ 请输入 API Key');
            return;
        }

        translationConfigStorage.save(editingConfig);

        // If this is the first config or no active config, set it as active
        if (!activeConfigId || configs.length === 0) {
            translationConfigStorage.setActiveConfigId(editingConfig.id);
            setActiveConfigId(editingConfig.id);
        }

        loadConfigs();
        setEditingConfig(null);

        alert('✅ 配置已保存！');
    };

    const deleteConfig = (id: string) => {
        if (!confirm('确定要删除这个配置吗？')) return;

        translationConfigStorage.delete(id);
        loadConfigs();
    };

    const selectConfig = (id: string) => {
        translationConfigStorage.setActiveConfigId(id);
        setActiveConfigId(id);

        const config = configs.find(c => c.id === id);
        if (config) {
            alert(`✅ 已切换到: ${config.name}\n平台: ${config.platform}\n模型: ${config.model}`);
        }
    };

    const handlePlatformChange = (platform: string) => {
        if (!editingConfig) return;

        const preset = PLATFORM_PRESETS[platform as keyof typeof PLATFORM_PRESETS];
        setEditingConfig({
            ...editingConfig,
            platform,
            apiUrl: preset.apiUrl,
            model: preset.models[0] || '',
            extraFields: preset.extraFields.reduce((acc, field) => {
                acc[field.name] = field.value;
                return acc;
            }, {} as Record<string, string>)
        });
    };

    const activeConfig = configs.find(c => c.id === activeConfigId);

    return (
        <div className="translation-config-section">
            <h3>🤖 AI 翻译模型配置</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
                配置多个AI平台，随时切换翻译引擎。支持 OpenAI、Claude、Gemini 等主流平台。
            </p>

            {/* Editing Form */}
            {editingConfig ? (
                <div className="config-form">
                    <div className="form-group">
                        <label className="form-label">配置名称</label>
                        <input
                            type="text"
                            className="form-input"
                            value={editingConfig.name}
                            onChange={(e) => setEditingConfig({ ...editingConfig, name: e.target.value })}
                            placeholder="例如: GPT-4 翻译"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">平台</label>
                        <select
                            className="form-select"
                            value={editingConfig.platform}
                            onChange={(e) => handlePlatformChange(e.target.value)}
                        >
                            {Object.keys(PLATFORM_PRESETS).map(platform => (
                                <option key={platform} value={platform}>{platform}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">API Key</label>
                        <input
                            type="password"
                            className="form-input"
                            value={editingConfig.apiKey}
                            onChange={(e) => setEditingConfig({ ...editingConfig, apiKey: e.target.value })}
                            placeholder="输入你的 API Key"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">API URL</label>
                        <input
                            type="text"
                            className="form-input"
                            value={editingConfig.apiUrl}
                            onChange={(e) => setEditingConfig({ ...editingConfig, apiUrl: e.target.value })}
                            placeholder="API 端点地址"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">模型</label>
                        <input
                            type="text"
                            className="form-input"
                            value={editingConfig.model}
                            onChange={(e) => setEditingConfig({ ...editingConfig, model: e.target.value })}
                            placeholder={
                                PLATFORM_PRESETS[editingConfig.platform as keyof typeof PLATFORM_PRESETS].models.length > 0
                                    ? `例如: ${PLATFORM_PRESETS[editingConfig.platform as keyof typeof PLATFORM_PRESETS].models.slice(0, 2).join(', ')}`
                                    : '输入模型名称'
                            }
                        />
                        {PLATFORM_PRESETS[editingConfig.platform as keyof typeof PLATFORM_PRESETS].models.length > 0 && (
                            <div style={{
                                marginTop: 'var(--spacing-xs)',
                                fontSize: 'var(--font-size-small)',
                                color: 'var(--color-text-secondary)'
                            }}>
                                💡 常用模型: {PLATFORM_PRESETS[editingConfig.platform as keyof typeof PLATFORM_PRESETS].models.join(', ')}
                            </div>
                        )}
                    </div>

                    {/* Platform-specific extra fields */}
                    {PLATFORM_PRESETS[editingConfig.platform as keyof typeof PLATFORM_PRESETS].extraFields.map(field => (
                        <div key={field.name} className="form-group">
                            <label className="form-label">{field.label}</label>
                            <input
                                type="text"
                                className="form-input"
                                value={editingConfig.extraFields[field.name] || ''}
                                onChange={(e) => setEditingConfig({
                                    ...editingConfig,
                                    extraFields: { ...editingConfig.extraFields, [field.name]: e.target.value }
                                })}
                                placeholder={field.value || field.label}
                            />
                        </div>
                    ))}

                    <div className="form-actions">
                        <button className="primary" onClick={saveConfig}>
                            💾 保存配置
                        </button>
                        <button className="outline" onClick={() => setEditingConfig(null)}>
                            取消
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    {/* Configurations List */}
                    {configs.length > 0 ? (
                        <div className="config-list">
                            {configs.map(config => (
                                <div
                                    key={config.id}
                                    className={`config-item ${activeConfigId === config.id ? 'active' : ''}`}
                                    onClick={() => selectConfig(config.id)}
                                >
                                    <div className="config-item-header">
                                        <div className="config-item-title">
                                            {activeConfigId === config.id && (
                                                <span className="check-icon">✓</span>
                                            )}
                                            <span>{config.name}</span>
                                        </div>
                                        <div className="config-item-actions" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                className="icon-button"
                                                onClick={() => setEditingConfig(config)}
                                                title="编辑"
                                            >
                                                ⚙️
                                            </button>
                                            <button
                                                className="icon-button delete"
                                                onClick={() => deleteConfig(config.id)}
                                                title="删除"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                    <div className="config-item-details">
                                        <span className="platform-badge">{config.platform}</span>
                                        {' • '}
                                        <span className="model-badge">{config.model}</span>
                                    </div>
                                    <div className="config-item-details" style={{ marginTop: '4px', fontSize: '0.75rem' }}>
                                        {config.apiUrl}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-configs">
                            <div className="empty-configs-icon">🤖</div>
                            <p>还没有配置任何翻译引擎</p>
                            <p style={{ fontSize: 'var(--font-size-small)', marginTop: 'var(--spacing-sm)' }}>
                                点击下方按钮添加你的第一个配置
                            </p>
                        </div>
                    )}

                    {/* Add New Button */}
                    <button className="add-config-button" onClick={createNewConfig}>
                        <span>➕</span>
                        <span>添加新配置</span>
                    </button>
                </>
            )}

            {/* Active Config Indicator */}
            {activeConfig && !editingConfig && (
                <div className="help-text" style={{ marginTop: 'var(--spacing-lg)' }}>
                    <strong>🌟 当前使用:</strong> {activeConfig.name} ({activeConfig.platform} • {activeConfig.model})
                </div>
            )}

            {/* Help Text */}
            {!editingConfig && (
                <div className="help-text" style={{ marginTop: 'var(--spacing-md)' }}>
                    <strong>💡 提示：</strong>
                    <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
                        <li>可以配置多个平台，随时切换</li>
                        <li>点击配置卡片即可切换翻译引擎</li>
                        <li>推荐使用 Gemini Flash（速度快、免费额度高）</li>
                        <li>Claude 和 GPT-4 翻译质量最佳</li>
                    </ul>
                </div>
            )}
        </div>
    );
};
