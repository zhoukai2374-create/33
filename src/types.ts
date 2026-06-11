// 单词数据模型 — 见 docs/design/README.md「Core Domain Model」

export type WordStatus = 'unmemorized' | 'memorized' | 'mastered';

export type SessionMode = 'review' | 'learn';

export type ReviewRating = 'master' | 'know' | 'fuzzy' | 'forget';
export type LearnRating = 'master' | 'know' | 'unsure' | 'nope';
export type Rating = ReviewRating | LearnRating;

// 静态词库条目（不含学习状态，状态单独持久化）
export interface WordSeed {
  word: string; // 单词本身，如 "abandon"
  phonetic: string; // 英式 IPA，如 "/əˈbændən/"
  pos: string; // 词性，如 "v." / "adj." / "n. & v."
  meaning: string; // 简明中文释义
  sentence_en: string; // 考研例句
  sentence_zh: string; // 例句中文翻译
  mnemonic: string; // 助记 / 词根词缀
  dict: string; // 词典式详细释义
  freq: number; // 历年真题出现次数
}

export interface Word extends WordSeed {
  id: number;
  status: WordStatus;
  lastRating?: Rating; // 为将来的 SRS 调度保留
  lastReviewedAt?: number; // epoch ms
}

// 每日学习活动（驱动统计页热力图与近期列表）
export interface DayActivity {
  new: number; // 新学词数
  rev: number; // 复习词数
  mast: number; // 斩词数
}
