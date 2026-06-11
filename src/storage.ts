import { Preferences } from '@capacitor/preferences';
import type { DayActivity, Rating, WordStatus } from './types';

// 持久化层：Capacitor Preferences（安卓上是 SharedPreferences，
// Web 开发环境自动回退到 localStorage）。
// 只存进度增量，静态词库内容始终来自打包数据。

const KEY_PROGRESS = 'vocab.progress.v1';
const KEY_ACTIVITY = 'vocab.activity.v1';
const KEY_META = 'vocab.meta.v1';

export interface WordProgress {
  s: WordStatus;
  r?: Rating; // lastRating，供未来 SRS 调度使用
  t?: number; // lastReviewedAt (epoch ms)
}

export type ProgressMap = Record<number, WordProgress>;
export type ActivityMap = Record<string, DayActivity>; // key: YYYY-MM-DD

export interface Meta {
  firstUseDate: string; // YYYY-MM-DD
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const { value } = await Preferences.get({ key });
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
}

async function writeJson(key: string, data: unknown): Promise<void> {
  try {
    await Preferences.set({ key, value: JSON.stringify(data) });
  } catch {
    // 写入失败不应打断学习流程；下次状态变更会重试
  }
}

export const storage = {
  loadProgress: () => readJson<ProgressMap>(KEY_PROGRESS),
  saveProgress: (p: ProgressMap) => writeJson(KEY_PROGRESS, p),
  loadActivity: () => readJson<ActivityMap>(KEY_ACTIVITY),
  saveActivity: (a: ActivityMap) => writeJson(KEY_ACTIVITY, a),
  loadMeta: () => readJson<Meta>(KEY_META),
  saveMeta: (m: Meta) => writeJson(KEY_META, m),
};

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetween(fromKey: string, toKey: string): number {
  const from = new Date(`${fromKey}T00:00:00`);
  const to = new Date(`${toKey}T00:00:00`);
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}
