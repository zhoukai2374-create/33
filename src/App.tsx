import { useState } from 'react';
import { NavIcon } from './components/icons';
import { DashboardScreen } from './screens/Dashboard';
import { DetailScreen } from './screens/Detail';
import { SessionScreen } from './screens/Session';
import { StatsScreen } from './screens/Stats';
import { WordbookScreen } from './screens/Wordbook';
import { useStore } from './store';
import { theme } from './theme';
import type { SessionMode, WordStatus } from './types';

// 顶层路由：3 个 Tab（首页 · 单词书 · 统计）+ 全屏推入的卡片流 / 详情。
// 卡片流与详情期间隐藏底部导航（沉浸式）。

type Tab = 'dashboard' | 'wordbook' | 'stats';

interface SessionState {
  mode: SessionMode;
  queue: number[];
}

export default function App() {
  const { ready, words } = useStore();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [session, setSession] = useState<SessionState | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  // 从卡片流进详情后返回卡片流，从单词书进详情后返回单词书
  const [detailFrom, setDetailFrom] = useState<'book' | 'session'>('book');
  const [bookTab, setBookTab] = useState<WordStatus>('memorized');

  if (!ready) {
    // 本地进度加载（毫秒级），保持纸面底色避免闪白
    return <div style={{ height: '100%', background: theme.bg }} />;
  }

  const startReview = () => {
    const ids = words.filter((w) => w.status === 'memorized').map((w) => w.id);
    if (ids.length) setSession({ mode: 'review', queue: ids });
  };
  const startLearn = () => {
    const ids = words
      .filter((w) => w.status === 'unmemorized')
      .map((w) => w.id)
      .slice(0, 10);
    if (ids.length) setSession({ mode: 'learn', queue: ids });
  };

  const screen = (() => {
    if (detailId != null) {
      return (
        <DetailScreen
          wordId={detailId}
          onBack={() => setDetailId(null)}
        />
      );
    }
    if (session) {
      return (
        <SessionScreen
          mode={session.mode}
          queue={session.queue}
          onExit={() => setSession(null)}
          onOpenDetail={(id) => {
            setDetailFrom('session');
            setDetailId(id);
          }}
        />
      );
    }
    if (tab === 'wordbook') {
      return (
        <WordbookScreen
          tab={bookTab}
          setTab={setBookTab}
          onOpen={(id) => {
            setDetailFrom('book');
            setDetailId(id);
          }}
        />
      );
    }
    if (tab === 'stats') return <StatsScreen />;
    return (
      <DashboardScreen
        onReview={startReview}
        onLearn={startLearn}
        onGoBook={() => setTab('wordbook')}
      />
    );
  })();
  void detailFrom; // 返回行为由 detailId=null 自然回落到来源界面

  const showNav = !session && detailId == null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: theme.bg,
        color: theme.text,
        fontFamily: theme.fontMain,
        overflow: 'hidden',
        paddingTop: 'env(safe-area-inset-top)',
      }}
    >
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>{screen}</div>
      {showNav && <BottomNav active={tab} onChange={setTab} />}
    </div>
  );
}

function BottomNav({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  const tabs: { key: Tab; label: string; icon: 'home' | 'book' | 'chart' }[] = [
    { key: 'dashboard', label: '首页', icon: 'home' },
    { key: 'wordbook', label: '单词书', icon: 'book' },
    { key: 'stats', label: '统计', icon: 'chart' },
  ];
  return (
    <div
      style={{
        display: 'flex',
        borderTop: `1px solid ${theme.border}`,
        background: theme.bg,
        padding: '6px 0 calc(4px + env(safe-area-inset-bottom))',
      }}
    >
      {tabs.map((t) => {
        const on = active === t.key;
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '10px 0 8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              color: on ? theme.text : theme.textFaint,
              fontFamily: theme.fontMain,
            }}
          >
            <NavIcon kind={t.icon} on={on} stroke={on ? theme.text : theme.textFaint} />
            <div style={{ fontSize: 11, fontWeight: on ? 600 : 400, letterSpacing: 0.5 }}>
              {t.label}
            </div>
          </button>
        );
      })}
    </div>
  );
}
