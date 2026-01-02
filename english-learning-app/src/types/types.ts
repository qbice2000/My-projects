// Core type definitions for the English Learning App

export interface Video {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
}

export interface Subtitle {
  text: string;
  startTime?: number;
  endTime?: number;
}

export interface Translation {
  english: string;
  chinese: string;
}

export interface Vocabulary {
  word: string;
  partOfSpeech: string; // 词性: noun, verb, adjective, etc.
  phonetic: string; // 音标
  definition: string; // 中文释义
  difficulty: number; // 1-10 difficulty level
  example?: string; // 例句
}

export interface Analysis {
  background: string; // 背景介绍
  thinkingPoints: string[]; // 思考启发
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  source: 'youtube' | 'manual';
  videoInfo?: Video;
  originalText: string;
  translations: Translation[];
  vocabulary: Vocabulary[];
  analysis: Analysis;
}

export interface NotebookWord extends Vocabulary {
  id: string;
  addedAt: number;
  reviewCount: number;
  lastReviewed?: number;
}

export type ViewMode = 'home' | 'translation' | 'notebook' | 'history' | 'settings';
