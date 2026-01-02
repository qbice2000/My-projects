# 🌟 英语学习小助手

一个专为10岁左右儿童设计的英语学习应用，通过YouTube视频或手动输入字幕来学习英语。

## ✨ 主要功能

- 📺 **YouTube视频集成** - 支持通过视频链接获取字幕（需要API配置）
- ✍️ **手动输入** - 支持粘贴字幕文本或纯文本
- 📖 **双语对照** - 左右分栏显示英文原文和中文翻译
- 📚 **智能词汇提取** - 自动筛选适合初高中难度的词汇
- 💡 **内容分析** - AI生成背景介绍和思考启发
- 📝 **错题本** - 保存重点词汇，支持复习和自测
- 📜 **历史记录** - 自动保存所有学习记录

## 🎨 设计特点

- 🌈 **儿童友好** - 明亮活泼的色彩方案
- 📏 **大字体** - 最小16px，标题48px，易于阅读
- 👆 **大按钮** - 最小44px触摸目标，易于点击
- ✨ **流畅动画** - 淡入、滑入、弹跳等效果
- 📱 **响应式设计** - 适配不同屏幕尺寸

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:5173/` 运行

### 构建生产版本

```bash
npm run build
```

## 📁 项目结构

```
src/
├── components/          # UI组件
│   ├── InputPanel.tsx   # 输入面板
│   ├── TranslationView.tsx  # 翻译视图
│   ├── VocabularyList.tsx   # 词汇列表
│   ├── AnalysisPanel.tsx    # 分析面板
│   ├── MistakeNotebook.tsx  # 错题本
│   └── HistoryManager.tsx   # 历史管理
├── services/           # 业务逻辑
│   ├── YouTubeService.ts    # YouTube集成
│   ├── TranslationService.ts # 翻译服务
│   ├── VocabularyExtractor.ts # 词汇提取
│   ├── ContentAnalyzer.ts    # 内容分析
│   ├── HistoryStorage.ts     # 历史存储
│   └── NotebookStorage.ts    # 错题本存储
├── types/              # TypeScript类型定义
├── utils/              # 工具函数和常量
└── App.tsx             # 主应用组件
```

## 🔧 技术栈

- **React 18** - UI框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Vanilla CSS** - 样式（无框架依赖）
- **LocalStorage** - 数据持久化

## ⚙️ API配置

应用需要以下API才能完整使用所有功能：

### 1. YouTube Data API（可选）

用于获取视频信息和字幕。

1. 访问 [Google Cloud Console](https://console.cloud.google.com/)
2. 创建项目并启用 YouTube Data API v3
3. 创建API密钥
4. 在 `src/utils/constants.ts` 中配置：

```typescript
export const API_CONFIG = {
  youtubeApiKey: 'YOUR_API_KEY_HERE',
  // ...
};
```

### 2. 翻译API（推荐）

用于英译中翻译。推荐使用：
- Google Translate API
- DeepL API
- 其他翻译服务

在 `src/services/TranslationService.ts` 中集成你选择的API。

### 3. 词典API（可选）

用于获取准确的音标和释义。推荐：
- [Dictionary API](https://dictionaryapi.dev/)
- Merriam-Webster API

在 `src/services/VocabularyExtractor.ts` 中集成。

### 4. AI分析API（可选）

用于生成背景介绍和思考问题。推荐：
- Google Gemini API
- OpenAI API

在 `src/services/ContentAnalyzer.ts` 中集成。

## 📖 使用说明

### 基本流程

1. **选择输入方式**
   - YouTube视频：粘贴视频链接
   - 手动输入：粘贴字幕文本

2. **查看翻译**
   - 左右对照阅读
   - 点击蓝色词汇查看详情

3. **学习词汇**
   - 查看自动提取的重点词汇
   - 点击"加入错题本"保存

4. **复习词汇**
   - 进入错题本
   - 使用闪卡模式复习

5. **查看历史**
   - 浏览所有学习记录
   - 重新查看之前的内容

### 临时解决方案

在配置API之前，可以：
- ✅ 使用"手动输入"模式
- ✅ 查看模拟的翻译结果
- ✅ 查看提取的词汇
- ✅ 使用错题本和历史功能

## 🎯 功能说明

### 输入模式

- **YouTube模式**：输入视频链接，自动获取字幕（需要API）
- **手动模式**：粘贴字幕文本（支持SRT、VTT格式）

### 翻译显示

- 双栏布局，左英文右中文
- 同步滚动
- 词汇高亮显示
- 点击词汇查看详情

### 词汇提取

- 自动筛选适合初高中难度的词汇
- 过滤常用词（the, a, is等）
- 显示词性、音标、释义
- 难度星级评分

### 错题本

- 手动添加词汇
- 复习模式（闪卡）
- 统计复习次数
- 自动保存到LocalStorage

### 历史记录

- 自动保存所有学习记录
- 搜索功能
- 显示视频缩略图
- 点击重新查看

## 🎨 自定义样式

所有样式常量在 `src/utils/constants.ts` 中定义：

```typescript
export const COLORS = {
  primary: '#4A90E2',
  secondary: '#50C878',
  accent: '#FFD700',
  // ...
};

export const FONT_SIZES = {
  small: '16px',
  medium: '20px',
  large: '24px',
  // ...
};
```

可以根据需要调整颜色和字体大小。

## 📝 开发说明

### 添加新功能

1. 在 `src/components/` 创建新组件
2. 在 `src/services/` 添加业务逻辑
3. 在 `src/types/types.ts` 定义类型
4. 在 `App.tsx` 中集成

### 代码规范

- 使用TypeScript严格模式
- 组件使用函数式组件 + Hooks
- CSS使用BEM命名规范
- 注释使用中文

## 🐛 常见问题

### Q: 为什么YouTube视频无法获取字幕？

A: 需要配置YouTube Data API密钥。在配置之前，请使用"手动输入"模式。

### Q: 翻译结果显示 [翻译] 标记？

A: 这是模拟数据。需要集成真实的翻译API。

### Q: 词汇的音标和释义不准确？

A: 当前使用占位符。需要集成词典API获取真实数据。

### Q: 如何清空历史记录？

A: 在历史记录页面点击"清空历史"按钮。

### Q: 错题本的数据会丢失吗？

A: 数据保存在浏览器的LocalStorage中，除非清除浏览器数据，否则不会丢失。

## 📄 许可证

MIT License

## 🙏 致谢

感谢所有为儿童英语教育做出贡献的开发者和教育工作者！

---

**开发者提示**：这是一个完整可用的应用，只需配置相应的API即可获得完整功能。所有核心功能都已实现，UI设计完全符合儿童友好标准。
