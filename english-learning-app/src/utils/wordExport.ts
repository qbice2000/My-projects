// Word document export utilities
// Using HTML-based approach for Word document generation

export interface WordExportData {
  title: string;
  content: string;
  metadata?: {
    author?: string;
    date?: string;
  };
}

/**
 * Export data as a Word document (.doc format)
 * Uses File System Access API when available to let users choose save location
 */
export async function exportToWord(data: WordExportData, filename: string): Promise<void> {
  try {
    // Show format selection dialog
    const format = prompt(
      '📥 请选择下载格式：\n\n' +
      '1 - Word 文档 (.doc)\n' +
      '2 - Word 文档 (.docx)\n' +
      '3 - PDF 文档 (.pdf)\n' +
      '4 - 纯文本 (.txt)\n\n' +
      '请输入数字 (1-4):',
      '1'
    );

    if (!format) {
      console.log('❌ 用户取消下载');
      return;
    }

    const formatNum = parseInt(format);
    if (formatNum < 1 || formatNum > 4) {
      alert('❌ 无效的格式选择！请输入 1-4 之间的数字。');
      return;
    }

    const { title, content, metadata } = data;

    // Determine file extension and MIME type
    let extension: string;
    let mimeType: string;
    let finalContent: string;

    switch (formatNum) {
      case 1: // .doc
        extension = '.doc';
        mimeType = 'application/msword';
        finalContent = createWordHTML(title, content, metadata);
        break;
      case 2: // .docx
        extension = '.docx';
        mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        finalContent = createWordHTML(title, content, metadata);
        break;
      case 3: // .pdf
        extension = '.pdf';
        mimeType = 'application/pdf';
        finalContent = createWordHTML(title, content, metadata);
        alert('⚠️ PDF 格式需要在浏览器打印对话框中选择"另存为PDF"');
        break;
      case 4: // .txt
        extension = '.txt';
        mimeType = 'text/plain;charset=utf-8';
        finalContent = createPlainText(title, content, metadata);
        break;
      default:
        extension = '.doc';
        mimeType = 'application/msword';
        finalContent = createWordHTML(title, content, metadata);
    }

    // Remove original extension from filename and add new one
    const baseFilename = filename.replace(/\.(doc|docx|pdf|txt)$/i, '');
    const finalFilename = baseFilename + extension;

    if (formatNum === 3) {
      // For PDF, open in new window for printing
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(finalContent);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
      return;
    }

    // Create blob
    const blob = new Blob(['\ufeff', finalContent], {
      type: mimeType
    });

    // Try to use File System Access API (Chrome, Edge)
    // This allows users to choose where to save the file
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: finalFilename,
          types: [{
            description: getFileDescription(formatNum),
            accept: { [mimeType]: [extension] }
          }]
        });

        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();

        console.log(`✅ 文件已保存: ${finalFilename}`);
        alert(`✅ 文件已成功保存！`);
        return;
      } catch (err: any) {
        // User cancelled or error occurred
        if (err.name === 'AbortError') {
          console.log('❌ 用户取消保存');
          return;
        }
        console.warn('File System Access API 失败，使用传统下载方式:', err);
        // Fall through to traditional download
      }
    }

    // Fallback: Traditional download (will use browser's default download location)
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = finalFilename;
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);

    console.log(`✅ 开始下载: ${finalFilename}`);
    alert(`📥 文件将保存到浏览器默认下载文件夹\n\n如需选择保存位置，请使用 Chrome 或 Edge 浏览器`);

  } catch (error) {
    console.error('❌ 下载失败:', error);
    alert('下载失败，请重试！');
  }
}

/**
 * Get file description for save dialog
 */
function getFileDescription(formatNum: number): string {
  switch (formatNum) {
    case 1: return 'Word 文档 (.doc)';
    case 2: return 'Word 文档 (.docx)';
    case 3: return 'PDF 文档 (.pdf)';
    case 4: return '纯文本 (.txt)';
    default: return 'Word 文档';
  }
}

/**
 * Create Word-compatible HTML
 */
function createWordHTML(title: string, content: string, metadata?: { author?: string; date?: string }): string {
  return `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${title}</title>
      <style>
        body {
          font-family: 'Calibri', 'Arial', sans-serif;
          font-size: 12pt;
          line-height: 1.6;
          color: #000000;
        }
        h1 {
          font-size: 24pt;
          font-weight: bold;
          color: #2C1810;
          margin-bottom: 20px;
          border-bottom: 3px solid #D4AF37;
          padding-bottom: 10px;
        }
        h2 {
          font-size: 18pt;
          font-weight: bold;
          color: #8B4513;
          margin-top: 20px;
          margin-bottom: 10px;
        }
        h3 {
          font-size: 14pt;
          font-weight: bold;
          color: #5D4037;
          margin-top: 15px;
          margin-bottom: 8px;
        }
        p {
          margin-bottom: 10px;
        }
        .metadata {
          font-size: 10pt;
          color: #666666;
          margin-bottom: 20px;
        }
        .vocab-card {
          border: 2px solid #D4AF37;
          padding: 15px;
          margin-bottom: 15px;
          background-color: #FFF8DC;
          page-break-inside: avoid;
        }
        .vocab-word {
          font-size: 16pt;
          font-weight: bold;
          color: #8B4513;
        }
        .vocab-phonetic {
          font-style: italic;
          color: #666666;
        }
        .vocab-definition {
          margin-top: 8px;
          color: #2C1810;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        th, td {
          border: 1px solid #D4AF37;
          padding: 10px;
          text-align: left;
        }
        th {
          background-color: #F5DEB3;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      ${metadata ? `
        <div class="metadata">
          ${metadata.author ? `<p>作者: ${metadata.author}</p>` : ''}
          ${metadata.date ? `<p>日期: ${metadata.date}</p>` : ''}
        </div>
      ` : ''}
      ${content}
    </body>
    </html>
  `;
}

/**
 * Create plain text version
 */
function createPlainText(title: string, content: string, metadata?: { author?: string; date?: string }): string {
  // Strip HTML tags and convert to plain text
  let text = `${title}\n${'='.repeat(title.length)}\n\n`;

  if (metadata) {
    if (metadata.author) text += `作者: ${metadata.author}\n`;
    if (metadata.date) text += `日期: ${metadata.date}\n`;
    text += '\n';
  }

  // Remove HTML tags
  text += content
    .replace(/<h2>/g, '\n\n')
    .replace(/<h3>/g, '\n')
    .replace(/<\/h[23]>/g, '\n')
    .replace(/<p>/g, '')
    .replace(/<\/p>/g, '\n')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<strong>/g, '')
    .replace(/<\/strong>/g, '')
    .replace(/<div[^>]*>/g, '')
    .replace(/<\/div>/g, '\n')
    .replace(/<table>/g, '\n')
    .replace(/<\/table>/g, '\n')
    .replace(/<tr>/g, '')
    .replace(/<\/tr>/g, '\n')
    .replace(/<th>/g, '')
    .replace(/<\/th>/g, ' | ')
    .replace(/<td>/g, '')
    .replace(/<\/td>/g, ' | ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n');

  return text;
}

/**
 * Format vocabulary list for Word export
 */
export function formatVocabularyForWord(vocabulary: any[]): string {
  if (vocabulary.length === 0) {
    return '<p>暂无词汇</p>';
  }

  let html = '<h2>📚 词汇列表</h2>';

  vocabulary.forEach((vocab, index) => {
    html += `
      <div class="vocab-card">
        <div class="vocab-word">${index + 1}. ${vocab.word}</div>
        <div class="vocab-phonetic">${vocab.phonetic || ''}</div>
        <p><strong>词性:</strong> ${vocab.partOfSpeech || ''}</p>
        <div class="vocab-definition"><strong>释义:</strong> ${vocab.definition || ''}</div>
        ${vocab.example ? `<p><strong>例句:</strong> ${vocab.example}</p>` : ''}
        ${vocab.difficulty ? `<p><strong>难度:</strong> ${'⭐'.repeat(Math.min(vocab.difficulty, 5))}</p>` : ''}
      </div>
    `;
  });

  return html;
}

/**
 * Format history item for Word export
 */
export function formatHistoryForWord(item: any): string {
  let html = '';

  // Add source info
  if (item.videoInfo) {
    html += `<h2>📹 来源信息</h2>`;
    html += `<p><strong>标题:</strong> ${item.videoInfo.title || '未知'}</p>`;
  }

  // Add translations
  if (item.translations && item.translations.length > 0) {
    html += `<h2>📖 双语对照</h2>`;
    html += `<table>`;
    html += `<tr><th>English</th><th>中文</th></tr>`;
    item.translations.forEach((trans: any) => {
      html += `<tr><td>${trans.english}</td><td>${trans.chinese}</td></tr>`;
    });
    html += `</table>`;
  }

  // Add analysis
  if (item.analysis) {
    html += `<h2>💡 内容分析</h2>`;

    if (item.analysis.background) {
      html += `<h3>📖 背景介绍</h3>`;
      html += `<p>${item.analysis.background.replace(/\n/g, '</p><p>')}</p>`;
    }

    if (item.analysis.thinkingPoints && item.analysis.thinkingPoints.length > 0) {
      html += `<h3>🤔 思考启发</h3>`;
      html += `<ol>`;
      item.analysis.thinkingPoints.forEach((point: string) => {
        html += `<li>${point}</li>`;
      });
      html += `</ol>`;
    }
  }

  // Add vocabulary
  if (item.vocabulary && item.vocabulary.length > 0) {
    html += formatVocabularyForWord(item.vocabulary);
  }

  return html;
}
