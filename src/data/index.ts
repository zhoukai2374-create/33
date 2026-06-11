import type { WordSeed } from '../types';
import { WORDS_A } from './vocab-a';
import { WORDS_B } from './vocab-b';
import { WORDS_C } from './vocab-c';
import { WORDS_D } from './vocab-d';

// 合并各字母段词库，按数组顺序分配稳定 id（1 起）。
// 注意：id 与持久化的学习进度绑定，新增词条只能追加在各段末尾，
// 不要在中间插入或删除，否则会错位用户进度。
export const VOCAB_SEEDS: ReadonlyArray<WordSeed & { id: number }> = [
  ...WORDS_A,
  ...WORDS_B,
  ...WORDS_C,
  ...WORDS_D,
].map((w, i) => ({ ...w, id: i + 1 }));
