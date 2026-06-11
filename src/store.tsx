import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { VOCAB_SEEDS } from './data';
import {
  storage,
  todayKey,
  type ActivityMap,
  type Meta,
  type ProgressMap,
} from './storage';
import type { Rating, SessionMode, Word, WordStatus } from './types';

// WordStore：词条状态 + 每日活动记录，所有变更写穿到本地存储。
// 词条状态机（见设计稿「Action → status transitions」）：
//   review:  master→mastered；know/fuzzy/forget→memorized（原地不动）
//   learn:   master→mastered；know/unsure→memorized；nope→unmemorized

interface StoreValue {
  ready: boolean;
  words: Word[];
  counts: { memorized: number; unmemorized: number; mastered: number };
  dayNumber: number; // 使用 App 的第几天（自首次启动）
  activity: ActivityMap;
  recordRating: (id: number, mode: SessionMode, rating: Rating) => void;
  setStatus: (id: number, status: WordStatus) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<ProgressMap>({});
  const [activity, setActivity] = useState<ActivityMap>({});
  const [meta, setMeta] = useState<Meta>({ firstUseDate: todayKey() });

  useEffect(() => {
    let alive = true;
    (async () => {
      const [p, a, m] = await Promise.all([
        storage.loadProgress(),
        storage.loadActivity(),
        storage.loadMeta(),
      ]);
      if (!alive) return;
      if (p) setProgress(p);
      if (a) setActivity(a);
      if (m) {
        setMeta(m);
      } else {
        const fresh = { firstUseDate: todayKey() };
        setMeta(fresh);
        void storage.saveMeta(fresh);
      }
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 写穿：状态在内存中先行，存储异步落盘
  const persistProgress = useRef(progress);
  persistProgress.current = progress;
  const persistActivity = useRef(activity);
  persistActivity.current = activity;

  const mutateProgress = useCallback((fn: (p: ProgressMap) => ProgressMap) => {
    setProgress((prev) => {
      const next = fn(prev);
      void storage.saveProgress(next);
      return next;
    });
  }, []);

  const bumpActivity = useCallback(
    (field: 'new' | 'rev' | 'mast', by = 1) => {
      setActivity((prev) => {
        const key = todayKey();
        const day = prev[key] ?? { new: 0, rev: 0, mast: 0 };
        const next = { ...prev, [key]: { ...day, [field]: day[field] + by } };
        void storage.saveActivity(next);
        return next;
      });
    },
    [],
  );

  const recordRating = useCallback(
    (id: number, mode: SessionMode, rating: Rating) => {
      const prevStatus =
        persistProgress.current[id]?.s ??
        ('unmemorized' as WordStatus);
      let nextStatus: WordStatus;
      if (rating === 'master') nextStatus = 'mastered';
      else if (mode === 'learn' && rating === 'nope') nextStatus = 'unmemorized';
      else nextStatus = 'memorized';

      mutateProgress((p) => ({
        ...p,
        [id]: { s: nextStatus, r: rating, t: Date.now() },
      }));

      // 活动统计：学/复按卡片计；斩单独计
      if (rating === 'master') bumpActivity('mast');
      if (mode === 'learn') bumpActivity('new');
      else bumpActivity('rev');
      void prevStatus;
    },
    [mutateProgress, bumpActivity],
  );

  const setStatus = useCallback(
    (id: number, status: WordStatus) => {
      mutateProgress((p) => ({
        ...p,
        [id]: { ...p[id], s: status, t: Date.now() },
      }));
    },
    [mutateProgress],
  );

  const words = useMemo<Word[]>(
    () =>
      VOCAB_SEEDS.map((seed) => {
        const prog = progress[seed.id];
        return {
          ...seed,
          status: prog?.s ?? 'unmemorized',
          lastRating: prog?.r,
          lastReviewedAt: prog?.t,
        };
      }),
    [progress],
  );

  const counts = useMemo(
    () => ({
      memorized: words.filter((w) => w.status === 'memorized').length,
      unmemorized: words.filter((w) => w.status === 'unmemorized').length,
      mastered: words.filter((w) => w.status === 'mastered').length,
    }),
    [words],
  );

  const dayNumber = useMemo(() => {
    const diff = Math.max(
      0,
      Math.round(
        (new Date(`${todayKey()}T00:00:00`).getTime() -
          new Date(`${meta.firstUseDate}T00:00:00`).getTime()) /
          86400000,
      ),
    );
    return diff + 1;
  }, [meta]);

  const value = useMemo(
    () => ({
      ready,
      words,
      counts,
      dayNumber,
      activity,
      recordRating,
      setStatus,
    }),
    [ready, words, counts, dayNumber, activity, recordRating, setStatus],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used within StoreProvider');
  return v;
}
